const { loadCertBundle } = require('../services/cert_loader');
const { getCert } = require('../config/certifications');

function getAllQuestions(certId, state) {
  const bundle = loadCertBundle(certId);
  const custom = (state && state.userImportedQuestions && state.userImportedQuestions[certId]) || [];
  return [...bundle.questions, ...custom];
}

/** 拆分为三个独立维度：学习进度、知识掌握、考试准备度 */
function computeThreeDimensions(certId, state) {
  const bundle = loadCertBundle(certId);
  const questions = getAllQuestions(certId, state);
  const qp = state.questionProgress || {};
  const cp = state.cardProgress || {};
  const tp = state.tutorialProgress || {};

  // 1. 学习进度 (0-100): 教程 40% + 微卡 30% + 题库接触覆盖 30%
  const tutRead = bundle.tutorials.filter(t => tp[t.id] && tp[t.id].read).length;
  const tutRatio = bundle.tutorials.length ? tutRead / bundle.tutorials.length : 0;

  const cardMastered = bundle.cards.filter(c => cp[c.id] && cp[c.id].status === 'mastered').length;
  const cardRatio = bundle.cards.length ? cardMastered / bundle.cards.length : 0;

  const attempted = questions.filter(q => qp[q.id] && qp[q.id].attempts > 0);
  const coverageRatio = questions.length ? Math.min(1, attempted.length / Math.min(questions.length, 150)) : 0;
  const learningProgress = Math.round((tutRatio * 0.4 + cardRatio * 0.3 + coverageRatio * 0.3) * 100);

  // 2. 知识掌握 (0-100): 独立答对且非“蒙对”的去重题比例 + 延迟稳定度
  const solidCorrect = attempted.filter(q => qp[q.id].lastCorrect && !qp[q.id].guessed).length;
  const stableCount = attempted.filter(q => (qp[q.id].srsStage || 0) >= 2 && !qp[q.id].guessed).length;
  const rawAcc = attempted.length ? solidCorrect / attempted.length : 0;
  const stability = attempted.length ? stableCount / attempted.length : 0;
  const knowledgeMastery = attempted.length === 0 ? 0 : Math.round((rawAcc * 0.7 + stability * 0.3) * 100);

  // 3. 考试准备度 (M 账本核心): 模考 40% + 考纲覆盖 25% + 知识稳定性 25% + 持续性 10%
  const certMocks = (state.mockHistory || []).filter(m => m.certId === certId).slice(0, 3);
  const mockAvg = certMocks.length ? certMocks.reduce((s, m) => s + m.score, 0) / certMocks.length : 0;

  const domains = bundle.cert.domains || [];
  const domainStats = domains.map(d => {
    const dq = questions.filter(q => q.domain === d.id);
    const dAtt = dq.filter(q => qp[q.id] && qp[q.id].attempts > 0);
    const dSolid = dAtt.filter(q => qp[q.id].lastCorrect && !qp[q.id].guessed).length;
    const mastery = dAtt.length ? Math.round((dSolid / dAtt.length) * 100) : 0;
    const starState = dAtt.length === 0 ? 'undiscovered' : (mastery >= 75 && dAtt.length >= 5 ? 'lit' : (dAtt.length >= 3 ? 'practicing' : 'approaching'));
    const starLabel = { undiscovered: '未探索', approaching: '已接近', practicing: '点亮中', lit: '已点亮' }[starState];
    return {
      ...d,
      total: dq.length,
      attempted: dAtt.length,
      mastery,
      starState,
      starLabel
    };
  });

  const coveredDomains = domainStats.filter(d => d.attempted >= 3).length;
  const domainCovScore = domains.length ? (coveredDomains / domains.length) * 100 : 0;
  const stabilityScore = Math.min(100, Math.round(rawAcc * 80 + stability * 20));
  const recentDays = (state.studyDays || []).length;
  const continuityScore = Math.min(100, recentDays * 15);

  const sampleSufficient = attempted.length >= 20 && certMocks.length >= 1;
  // 样本不足时不输出看似精确的准备度分数，避免把练习正确率伪装成通过概率。
  const examReadiness = sampleSufficient
    ? Math.round(mockAvg * 0.40 + domainCovScore * 0.25 + stabilityScore * 0.25 + continuityScore * 0.10)
    : null;
  const weakDomains = [...domainStats].sort((a, b) => a.mastery - b.mastery).slice(0, 2);

  return {
    learningProgress,
    knowledgeMastery,
    examReadiness,
    sampleSufficient,
    tutRead,
    tutTotal: bundle.tutorials.length,
    cardMastered,
    cardTotal: bundle.cards.length,
    attemptedCount: attempted.length,
    questionTotal: questions.length,
    domainStats,
    weakDomains
  };
}

/** 5 阶段学习位置判断 */
function getLearningStage(metrics) {
  if (metrics.tutRead < 2 && metrics.attemptedCount < 15) {
    return { index: 1, name: '阶段 1 · 建立知识框架', hint: '先通读核心中文教程与术语，再开始分域训练。' };
  }
  if (metrics.learningProgress < 50) {
    return { index: 2, name: '阶段 2 · 分领域突破', hint: '按考纲高权重域逐个击破，同步点亮知识微卡。' };
  }
  if (metrics.knowledgeMastery < 72) {
    return { index: 3, name: '阶段 3 · 检索与巩固', hint: '利用艾宾浩斯间隔复测与薄弱域专项，把“做过”变成“稳拿”。' };
  }
  if (!metrics.sampleSufficient || metrics.examReadiness < 78) {
    return { index: 4, name: '阶段 4 · 综合模拟测试', hint: '进行限时模考检验时间管理与跨领域综合判断力。' };
  }
  return { index: 5, name: '阶段 5 · 考前精准调整', hint: '减少已稳固内容，集中处理剩余薄弱点与待核验的拓展练习。' };
}

/** 动态每日学习计划（支持 4 种用户主动情境切换 + 可解释推荐理由） */
function buildDailyPlan(certId, state) {
  const bundle = loadCertBundle(certId);
  const questions = getAllQuestions(certId, state);
  const qp = state.questionProgress || {};
  const tp = state.tutorialProgress || {};
  const mood = (state.preferences && state.preferences.dailyMood) || 'standard';
  const metrics = computeThreeDimensions(certId, state);
  const now = Date.now();

  const dueReview = questions.filter(q => qp[q.id] && qp[q.id].nextReviewAt && qp[q.id].nextReviewAt <= now);
  const mistakes = questions.filter(q => qp[q.id] && (!qp[q.id].lastCorrect || qp[q.id].guessed));
  const unreadTut = bundle.tutorials.find(t => !tp[t.id] || !tp[t.id].read) || bundle.tutorials[0];
  const weakest = metrics.weakDomains[0] || bundle.cert.domains[0];

  let totalMinutes = 15;
  let tasks = [];
  let reason = '';

  if (mood === 'short10') {
    totalMinutes = 10;
    tasks = [
      {
        id: 't-short-review',
        badge: '间隔复习 · 5 分钟',
        title: dueReview.length ? `清空 ${Math.min(5, dueReview.length)} 道到期复测题` : `轻量巩固 ${weakest.name} 5 题`,
        actionType: 'train',
        mode: dueReview.length ? 'review' : 'domain',
        domain: weakest.id,
        count: 5
      },
      {
        id: 't-short-card',
        badge: '微卡速记 · 5 分钟',
        title: `翻阅 3 张 ${weakest.name} 知识微卡`,
        actionType: 'learn',
        subTab: 'cards',
        domain: weakest.id
      }
    ];
    reason = '已为你切换至「只有 10 分钟」轻量方案：保留最高优先级的记忆复习与 3 张微卡，延后新章节与模拟考，不断节奏也不制造负担。';
  } else if (mood === 'mistakes') {
    totalMinutes = 15;
    tasks = [
      {
        id: 't-err-drill',
        badge: '错题清零 · 10 分钟',
        title: mistakes.length ? `专攻 ${Math.min(10, mistakes.length)} 道错题与蒙对题` : '当前无待清错题，改为薄弱域 10 题训练',
        actionType: 'train',
        mode: mistakes.length ? 'mistakes' : 'domain',
        domain: weakest.id,
        count: 10
      },
      {
        id: 't-err-card',
        badge: '回炉辨析 · 5 分钟',
        title: `对照 ${weakest.name} 易混微卡查漏`,
        actionType: 'learn',
        subTab: 'cards',
        domain: weakest.id
      }
    ];
    reason = `已按你的选择优先处理错题与蒙对题（当前 ${mistakes.length} 道），暂时延后新知识推进，先把不稳定知识点打牢。`;
  } else if (mood === 'new_only') {
    totalMinutes = 18;
    tasks = [
      {
        id: 't-new-tut',
        badge: '中文教程 · 10 分钟',
        title: `阅读：${unreadTut ? unreadTut.title : '核心考纲导读'}`,
        actionType: 'learn',
        subTab: 'tutorials'
      },
      {
        id: 't-new-pred',
        badge: '2026 趋势 · 8 分钟',
        title: '体验 5 道拓展场景练习题',
        actionType: 'train',
        mode: 'predicted',
        count: 5
      }
    ];
    reason = '已切换为「今天只想学新知识」：跳过模考和旧错题队列，直接进入未读中文教程与拓展场景练习，保持探索兴趣。';
  } else if (mood === 'plenty') {
    totalMinutes = 35;
    tasks = [
      {
        id: 't-plenty-tut',
        badge: '知识框架 · 10 分钟',
        title: `精读：${unreadTut ? unreadTut.title : '考纲重点回顾'}`,
        actionType: 'learn',
        subTab: 'tutorials'
      },
      {
        id: 't-plenty-domain',
        badge: '薄弱域攻坚 · 10 分钟',
        title: `${weakest.name} 专项 10 题`,
        actionType: 'train',
        mode: 'domain',
        domain: weakest.id,
        count: 10
      },
      {
        id: 't-plenty-mock',
        badge: '综合检验 · 15 分钟',
        title: '20 题阶段限时小模考',
        actionType: 'train',
        mode: 'mock',
        count: 20
      }
    ];
    reason = `你今天时间充裕，系统为你排入了完整「学-练-测」闭环：先补齐 ${weakest.name}（当前掌握 ${weakest.mastery}%），再通过 20 题限时小模考刷新考试准备度。`;
  } else {
    // standard
    totalMinutes = 15;
    tasks = [
      {
        id: 't-std-tut',
        badge: '概念回顾 · 5 分钟',
        title: `回顾：${unreadTut ? unreadTut.title : weakest.name}`,
        actionType: 'learn',
        subTab: 'tutorials'
      },
      {
        id: 't-std-review',
        badge: '间隔巩固 · 5 分钟',
        title: dueReview.length ? `巩固 ${Math.min(5, dueReview.length)} 道到期复习题` : `巩固 ${weakest.name} 5 道核心题`,
        actionType: 'train',
        mode: dueReview.length ? 'review' : 'domain',
        domain: weakest.id,
        count: 5
      },
      {
        id: 't-std-drill',
        badge: '薄弱域训练 · 5 分钟',
        title: `${weakest.name} 场景训练 5 题`,
        actionType: 'train',
        mode: 'domain',
        domain: weakest.id,
        count: 5
      }
    ];
    reason = `当前「${weakest.name}」在考纲占分 ${weakest.weight}% 且掌握度为 ${weakest.mastery}%，同时有 ${dueReview.length} 道到期复习题。建议先花 5 分钟理清概念，再做针对性巩固。`;
  }

  return {
    mood,
    totalMinutes,
    tasks,
    reason,
    dueReviewCount: dueReview.length,
    mistakeCount: mistakes.length
  };
}

/** 修复 v8 缺陷 #2：选项打乱时同步映射英文选项 en.options，确保中英 100% 对应 */
function prepareQuestionForQuiz(q, shuffleOptions = true) {
  const keys = ['A', 'B', 'C', 'D', 'E', 'F'];
  const origOptions = (q.options || []).map(o => ({ ...o }));
  const origEnOpts = (q.en && q.en.options) ? q.en.options : null;

  let order = origOptions.map((_, idx) => idx);
  if (shuffleOptions && origOptions.length > 1) {
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = order[i];
      order[i] = order[j];
      order[j] = tmp;
    }
  }

  const keyMapOldToNew = {};
  const newOptions = [];
  const newEnOptions = origEnOpts ? {} : null;

  order.forEach((oldIdx, newIdx) => {
    const opt = origOptions[oldIdx];
    const oldKey = opt.key;
    const newKey = keys[newIdx] || oldKey;
    keyMapOldToNew[oldKey] = newKey;
    newOptions.push({
      ...opt,
      origKey: oldKey,
      key: newKey
    });
    if (newEnOptions && origEnOpts[oldKey] !== undefined) {
      newEnOptions[newKey] = origEnOpts[oldKey];
    }
  });

  const newAnswer = (Array.isArray(q.answer) ? q.answer : [q.answer]).map(a => keyMapOldToNew[a] || a).sort();

  return {
    ...q,
    type: q.type === 'multi' ? 'multiple' : (q.type || 'single'),
    options: newOptions,
    answer: newAnswer,
    en: q.en ? { ...q.en, options: newEnOptions } : null
  };
}

/** 抽取训练题队列 */
function selectQuizQuestions(certId, state, opts = {}) {
  const { mode = 'domain', domain = '', count = 10 } = opts;
  const all = getAllQuestions(certId, state);
  const qp = state.questionProgress || {};
  const now = Date.now();
  let pool = all;

  if (mode === 'mistakes') {
    pool = all.filter(q => qp[q.id] && (!qp[q.id].lastCorrect || qp[q.id].guessed));
  } else if (mode === 'review') {
    pool = all.filter(q => qp[q.id] && qp[q.id].nextReviewAt && qp[q.id].nextReviewAt <= now);
  } else if (mode === 'predicted') {
    pool = all.filter(q => (q.id || '').startsWith('pred-') || q.sourceTier === 'PREDICTED_2026');
  } else if (mode === 'domain' && domain) {
    pool = all.filter(q => q.domain === domain);
  }

  // 专项队列为空时明确返回空结果，不用随机新题冒充错题/到期复习/预测题。
  if (!pool.length && mode === 'all') pool = all;

  // 未做题优先，其次错题，随机打散
  const sorted = [...pool].sort((a, b) => {
    const pa = qp[a.id] ? qp[a.id].attempts : 0;
    const pb = qp[b.id] ? qp[b.id].attempts : 0;
    if (pa === 0 && pb > 0) return -1;
    if (pb === 0 && pa > 0) return 1;
    return Math.random() - 0.5;
  });

  return sorted.slice(0, Math.min(count, sorted.length)).map(q => prepareQuestionForQuiz(q, true));
}

/** 同行成长等级（由三账本综合推算，不因暂停清零） */
function getPeerRank(state, readinessScore) {
  const g = (state.ledgers && state.ledgers.growthG) || 0;
  const c = (state.ledgers && state.ledgers.creditC) || 0;
  if (Number.isFinite(readinessScore) && readinessScore >= 90 && c >= 15) return { title: '引路人候选', nextHint: '可申请特定知识领域引路人身份' };
  if (c >= 10) return { title: '共建者', nextHint: '持续贡献高质量路标与纠错' };
  if (Number.isFinite(readinessScore) && readinessScore >= 75) return { title: '备考者', nextHint: '已达同考同行集结准入条件' };
  if (g >= 20) return { title: '同行者', nextHint: Number.isFinite(readinessScore) ? `考试准备度达 75 可申请同考点集结（当前 ${readinessScore}）` : '继续积累有效学习记录，完成模考后再评估考试准备度' };
  return { title: '启程者', nextHint: `累积 20 成长值晋升同行者（当前 ${g}）` };
}

module.exports = {
  getAllQuestions,
  computeThreeDimensions,
  getLearningStage,
  buildDailyPlan,
  prepareQuestionForQuiz,
  selectQuizQuestions,
  getPeerRank
};
