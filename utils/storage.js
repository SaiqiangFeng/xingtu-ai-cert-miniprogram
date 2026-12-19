const STORAGE_KEY = 'ai_cert_platform_v9_state';
const LEGACY_V8_KEYS = ['ai_cert_state_v8', 'ai_cert_state_v7', 'ai_cert_state'];
const SCHEMA_VERSION = 9;

// 6 阶艾宾浩斯复习间隔（天）
const SRS_INTERVALS = [1, 2, 4, 7, 15, 30];

function defaultState() {
  return {
    schemaVersion: SCHEMA_VERSION,
    activeCert: 'AWS_AIF_C01',
    preferences: {
      quizMode: 'clean', // 'clean' | 'deep'
      dailyMood: 'standard', // 'plenty' | 'standard' | 'short10' | 'mistakes' | 'new_only'
      dailyMinutes: 20,
      targetDates: {
        AWS_AIF_C01: '',
        NVIDIA_NCA_GENL: ''
      }
    },
    questionProgress: {}, // qid -> { attempts, correct, wrong, lastAt, lastCorrect, guessed, srsStage, nextReviewAt }
    cardProgress: {},     // cardId -> { status: 'seen'|'mastered', updatedAt }
    tutorialProgress: {}, // tutId -> { read: true, readAt }
    mockHistory: [],      // [{ certId, score, total, correct, durationSec, finishedAt }]
    notes: {},            // qid -> string
    favorites: {},        // qid -> true
    userImportedQuestions: {
      AWS_AIF_C01: [],
      NVIDIA_NCA_GENL: []
    },
    ledgers: {
      growthG: 0,
      creditC: 0,
      events: [] // 最近 50 条审计日志
    },
    cognitiveLogs: [
      {
        id: 'cog-seed-1',
        certId: 'AWS_AIF_C01',
        domain: 'D2',
        concept: 'RAG 与 Fine-tuning 的核心边界',
        beforeUnderstanding: '以前以为只要让大模型懂企业私有文档，就必须做模型微调。',
        afterUnderstanding: '现在明白知识实时更新和溯源优先选 RAG（成本低、免重训）；需要改变输出格式或专业语域才考虑微调。',
        createdAt: '2026-12-18'
      }
    ],
    localSignposts: [],
    cohortIntents: {}, // certId -> { examCenter, targetMonth, precision }
    studyDays: []      // ['2026-12-18', ...]
  };
}

function todayStr() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function migrateState(raw) {
  const base = defaultState();
  if (!raw || typeof raw !== 'object') return base;

  const merged = {
    ...base,
    ...raw,
    schemaVersion: SCHEMA_VERSION,
    preferences: { ...base.preferences, ...(raw.preferences || {}), targetDates: { ...base.preferences.targetDates, ...((raw.preferences && raw.preferences.targetDates) || {}) } },
    ledgers: { ...base.ledgers, ...(raw.ledgers || {}), events: Array.isArray(raw.ledgers && raw.ledgers.events) ? raw.ledgers.events : [] },
    userImportedQuestions: { ...base.userImportedQuestions, ...(raw.userImportedQuestions || {}) },
    questionProgress: raw.questionProgress && typeof raw.questionProgress === 'object' ? raw.questionProgress : {},
    cardProgress: raw.cardProgress && typeof raw.cardProgress === 'object' ? raw.cardProgress : {},
    tutorialProgress: raw.tutorialProgress && typeof raw.tutorialProgress === 'object' ? raw.tutorialProgress : {},
    notes: raw.notes && typeof raw.notes === 'object' ? raw.notes : {},
    favorites: raw.favorites && typeof raw.favorites === 'object' ? raw.favorites : {},
    cohortIntents: raw.cohortIntents && typeof raw.cohortIntents === 'object' ? raw.cohortIntents : {}
  };

  // 兼容 v8 字段迁移
  if (raw.activeExam && !raw.activeCert) {
    merged.activeCert = raw.activeExam;
  }
  if (raw.stats && !raw.questionProgress) {
    merged.questionProgress = raw.stats;
  }
  if (!Array.isArray(merged.cognitiveLogs) || !merged.cognitiveLogs.length) {
    merged.cognitiveLogs = base.cognitiveLogs;
  }
  if (!Array.isArray(merged.studyDays)) merged.studyDays = [];
  if (!Array.isArray(merged.mockHistory)) merged.mockHistory = [];
  if (!Array.isArray(merged.localSignposts)) merged.localSignposts = [];
  return merged;
}

function getState() {
  try {
    let raw = wx.getStorageSync(STORAGE_KEY);
    if (!raw) {
      for (const k of LEGACY_V8_KEYS) {
        const legacy = wx.getStorageSync(k);
        if (legacy) {
          raw = legacy;
          break;
        }
      }
    }
    return migrateState(raw);
  } catch (e) {
    return defaultState();
  }
}

function saveState(state) {
  state.schemaVersion = SCHEMA_VERSION;
  try {
    wx.setStorageSync(STORAGE_KEY, state);
  } catch (e) {
    console.error('saveState error', e);
  }
  return state;
}

function ensureMigrated() {
  const st = getState();
  return saveState(st);
}

function touchStudyDay(st) {
  const t = todayStr();
  if (!st.studyDays.includes(t)) {
    st.studyDays.push(t);
    if (st.studyDays.length > 90) st.studyDays = st.studyDays.slice(-90);
  }
}

function addLedgerEvent(st, ledgerType, delta, reason) {
  if (ledgerType === 'G') st.ledgers.growthG = (st.ledgers.growthG || 0) + delta;
  if (ledgerType === 'C') st.ledgers.creditC = (st.ledgers.creditC || 0) + delta;
  st.ledgers.events = [
    { type: ledgerType, delta, reason, at: new Date().toISOString() },
    ...(st.ledgers.events || [])
  ].slice(0, 50);
}

/** 记录单次作答（含防重复刷分与 6 阶艾宾浩斯调度） */
function recordAnswer(qid, isCorrect) {
  const st = getState();
  const now = Date.now();
  const prev = st.questionProgress[qid] || {
    attempts: 0, correct: 0, wrong: 0, srsStage: 0, guessed: false
  };
  const shouldRewardMastery = isCorrect && !prev.rewardedForMastery;

  prev.attempts += 1;
  if (isCorrect) {
    prev.correct += 1;
    prev.srsStage = Math.min(SRS_INTERVALS.length - 1, (prev.srsStage || 0) + 1);
  } else {
    prev.wrong += 1;
    prev.srsStage = 0;
  }
  prev.lastCorrect = !!isCorrect;
  prev.guessed = false;
  prev.lastAt = now;
  const days = isCorrect ? SRS_INTERVALS[prev.srsStage] : 1;
  prev.nextReviewAt = now + days * 24 * 3600 * 1000;

  st.questionProgress[qid] = prev;
  touchStudyDay(st);

  // 防刷机制：首次有效作答或纠错成功才加成长值 G
  if (shouldRewardMastery) {
    prev.rewardedForMastery = true;
    st.questionProgress[qid] = prev;
    addLedgerEvent(st, 'G', 2, `首次独立答对题目 ${qid}`);
  }
  return saveState(st);
}

/** 修复 v8 缺陷 #3：答对后标记“蒙对”原地更新，不重复调用 recordAnswer 也不篡改本轮成绩 */
function markQuestionGuessed(qid) {
  const st = getState();
  const rec = st.questionProgress[qid];
  if (!rec) return st;
  if (rec.guessed) return st; // 幂等防重复
  rec.guessed = true;
  rec.srsStage = 0;
  // 提前纳入 1 天内复测队列，而不重复记一次错误作答
  rec.nextReviewAt = Date.now() + 12 * 3600 * 1000;
  st.questionProgress[qid] = rec;
  return saveState(st);
}

function setCardStatus(cardId, status) {
  const st = getState();
  const prev = st.cardProgress[cardId];
  st.cardProgress[cardId] = { status, updatedAt: Date.now() };
  touchStudyDay(st);
  if ((!prev || prev.status !== 'mastered') && status === 'mastered') {
    addLedgerEvent(st, 'G', 3, `点亮知识微卡 ${cardId}`);
  }
  return saveState(st);
}

function markTutorialRead(tutId) {
  const st = getState();
  const prev = st.tutorialProgress[tutId];
  st.tutorialProgress[tutId] = { read: true, readAt: Date.now() };
  touchStudyDay(st);
  if (!prev || !prev.read) {
    addLedgerEvent(st, 'G', 5, `完成教程章节 ${tutId}`);
  }
  return saveState(st);
}

function recordMockResult(certId, correct, total, durationSec) {
  const st = getState();
  const score = total > 0 ? Math.round((correct / total) * 100) : 0;
  st.mockHistory.unshift({
    certId, score, correct, total, durationSec, finishedAt: new Date().toISOString()
  });
  st.mockHistory = st.mockHistory.slice(0, 30);
  touchStudyDay(st);
  addLedgerEvent(st, 'G', 8, `完成 ${certId} 限时模考 (${score}%)`);
  return saveState(st);
}

function saveNote(qid, text) {
  const st = getState();
  if (text && text.trim()) st.notes[qid] = text.trim();
  else delete st.notes[qid];
  return saveState(st);
}

function toggleFavorite(qid) {
  const st = getState();
  if (st.favorites[qid]) delete st.favorites[qid];
  else st.favorites[qid] = true;
  return saveState(st);
}

function addCognitiveLog({ certId, domain, concept, beforeUnderstanding, afterUnderstanding }) {
  const st = getState();
  st.cognitiveLogs.unshift({
    id: `cog-${Date.now()}`,
    certId,
    domain: domain || '通用',
    concept: (concept || '').trim(),
    beforeUnderstanding: (beforeUnderstanding || '').trim(),
    afterUnderstanding: (afterUnderstanding || '').trim(),
    createdAt: todayStr()
  });
  addLedgerEvent(st, 'G', 4, `记录认知成长档案：${concept}`);
  return saveState(st);
}

function addLocalSignpost(item) {
  const st = getState();
  st.localSignposts.unshift(item);
  if (item.visibility === 'anonymous_public') {
    addLedgerEvent(st, 'C', 3, `贡献匿名知识路标 (${item.domain})`);
  }
  return saveState(st);
}

function saveCohortIntent(certId, intent) {
  const st = getState();
  st.cohortIntents[certId] = intent;
  return saveState(st);
}

function importUserQuestions(certId, list) {
  const st = getState();
  const existing = st.userImportedQuestions[certId] || [];
  const existingIds = new Set(existing.map(q => q.id));
  const added = [];
  for (const item of list) {
    if (!item || typeof item.stem !== 'string' || !item.stem.trim() || !Array.isArray(item.options) || item.options.length < 2 || !item.answer) continue;
    const validKeys = item.options.map(o => o && String(o.key || '')).filter(Boolean);
    const answers = Array.isArray(item.answer) ? item.answer.map(String) : [String(item.answer)];
    if (item.options.some(o => !o || !o.key || !o.text) || !answers.length || answers.some(a => !validKeys.includes(a))) continue;
    const id = item.id && String(item.id).startsWith('user-') ? item.id : `user-${Date.now()}-${added.length}`;
    if (existingIds.has(id)) continue;
    existingIds.add(id);
    added.push({
      id,
      exam: certId,
      domain: item.domain || (certId === 'AWS_AIF_C01' ? 'D1' : 'N1'),
      type: item.type === 'multi' || item.type === 'multiple' || (Array.isArray(item.answer) && item.answer.length > 1) ? 'multiple' : 'single',
      stem: item.stem,
      options: item.options,
      answer: answers,
      oneLineSummary: item.oneLineSummary || item.explanation || '用户自定义导入题目，请结合官方指南核验。',
      provenance: {
        origin: 'user_imported',
        originLabel: '用户自定义导入',
        nature: 'user_custom',
        natureLabel: '个人练习',
        verificationStatus: 'pending_review',
        verificationLabel: '待核验',
        syllabusVersion: '用户自备'
      }
    });
  }
  st.userImportedQuestions[certId] = [...existing, ...added];
  saveState(st);
  return added.length;
}

function exportBackupJson() {
  return JSON.stringify(getState(), null, 2);
}

function restoreBackupJson(jsonStr) {
  const parsed = JSON.parse(jsonStr);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('备份格式不正确');
  const migrated = migrateState(parsed);
  saveState(migrated);
  return migrated;
}

module.exports = {
  SCHEMA_VERSION,
  getState,
  saveState,
  ensureMigrated,
  migrateState,
  recordAnswer,
  markQuestionGuessed,
  setCardStatus,
  markTutorialRead,
  recordMockResult,
  saveNote,
  toggleFavorite,
  addCognitiveLog,
  addLocalSignpost,
  saveCohortIntent,
  importUserQuestions,
  exportBackupJson,
  restoreBackupJson
};
