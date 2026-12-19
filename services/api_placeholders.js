/**
 * v9.x 云端预留接口层（CloudBase / 独立后端平滑切换契约）
 * 当前为 local_mock 模式：不阻断小程序真机与评审演示，同时完整定义入参/出参结构。
 */
const storage = require('../utils/storage');

const SEED_SIGNPOSTS = [
  {
    id: 'sp-aws-d1-1',
    certId: 'AWS_AIF_C01',
    domain: 'D1',
    category: 'knowledge',
    categoryLabel: '概念辨析',
    content: '别把准确率 (Accuracy) 和召回率 (Recall) 混为一谈：类别不平衡时看 F1/召回率，看整体预测对的比例才用准确率。',
    authorAnon: '平台示例 · 非用户投稿',
    helpfulCount: 18
  },
  {
    id: 'sp-aws-d2-1',
    certId: 'AWS_AIF_C01',
    domain: 'D2',
    category: 'mindset',
    categoryLabel: '备考心态',
    content: '我第一次做 D2 只有 55%，后来发现不是不懂原理，而是把 RAG、微调和提示词工程的成本顺序搞反了。先分清“知识更新”还是“风格改变”。',
    authorAnon: '平台示例 · 非用户投稿',
    helpfulCount: 24
  },
  {
    id: 'sp-aws-d3-1',
    certId: 'AWS_AIF_C01',
    domain: 'D3',
    category: 'knowledge',
    categoryLabel: '易错提醒',
    content: '看到“框架中立的智能体生产运行时、身份与策略拦截”选 Bedrock AgentCore；看到“写智能体的开源 SDK”才选 Strands Agents。',
    authorAnon: '平台示例 · 非用户投稿',
    helpfulCount: 31
  },
  {
    id: 'sp-nv-n1-1',
    certId: 'NVIDIA_NCA_GENL',
    domain: 'N1',
    category: 'knowledge',
    categoryLabel: '概念辨析',
    content: 'Transformer 的自注意力复杂度随序列长度呈 O(n²) 增长，KV Cache 则是用显存换推理速度，避免重复计算历史 Token 的 K/V。',
    authorAnon: '平台示例 · 非用户投稿',
    helpfulCount: 15
  },
  {
    id: 'sp-nv-n2-1',
    certId: 'NVIDIA_NCA_GENL',
    domain: 'N2',
    category: 'knowledge',
    categoryLabel: '生态区分',
    content: 'NeMo 管训练与定制，TensorRT-LLM 管底层推理加速，NIM 是打包好的微服务容器，Triton 管推理服务调度——按这四层记就不会混。',
    authorAnon: '平台示例 · 非用户投稿',
    helpfulCount: 27
  }
];

const SignpostService = {
  /** 按知识点/考纲域获取匿名路标（限定在相关知识范围内） */
  listByNode({ certId, domain, questionId }) {
    const local = storage.getState().localSignposts || [];
    const merged = [...local, ...SEED_SIGNPOSTS].filter(
      s => s.certId === certId && (!domain || s.domain === domain || s.questionId === questionId)
    );
    return {
      ok: true,
      mode: 'local_mock',
      data: merged.length ? merged : SEED_SIGNPOSTS.filter(s => s.certId === certId),
      disclaimer: '以下为应用内置示例提示，并非真实用户投稿，也不代表官方考试资料；云端互助功能尚未开放。'
    };
  },

  /** 发布私人笔记或匿名路标（云端接入后走内容审核队列） */
  publish({ certId, domain, questionId, content, category = 'knowledge', visibility = 'private' }) {
    if (!content || !content.trim()) {
      return { ok: false, mode: 'local_mock', message: '路标内容不能为空' };
    }
    const item = {
      id: `sp-local-${Date.now()}`,
      certId,
      domain,
      questionId: questionId || '',
      category,
      categoryLabel: category === 'mindset' ? '备考心态' : '我的路标',
      content: content.trim(),
      visibility,
      authorAnon: visibility === 'anonymous_public' ? '我（已提交匿名预留）' : '仅自己可见',
      helpfulCount: 1,
      createdAt: new Date().toISOString()
    };
    storage.addLocalSignpost(item);
    return { ok: true, mode: 'local_mock', data: item };
  },

  /** 标记路标有帮助（预留云端贡献信用结算） */
  voteHelpful({ signpostId }) {
    return { ok: true, mode: 'local_mock', data: { signpostId, voted: true } };
  }
};

const CohortService = {
  /** 同考同行：获取可选考点城市与月份批次 */
  getCityCenterOptions({ certId }) {
    return {
      ok: true,
      mode: 'local_mock',
      data: {
        certId,
        centers: ['北京认证考点', '上海认证考点', '深圳认证考点', '杭州认证考点', '线上远程监考'],
        months: ['2027-01', '2027-02', '2027-03', '2027-04'],
        precisions: [
          { key: 'month', label: '同考点 · 同月份' },
          { key: 'near_date', label: '同考点 · 相近日期' },
          { key: 'same_session', label: '同考点 · 同一场次' }
        ]
      }
    };
  },

  /** 提交同考点意向并校验准入阶梯（75分准备度门槛） */
  saveIntent({ certId, examCenter, targetMonth, precision, readinessScore }) {
    const threshold = 75;
    const eligible = readinessScore >= threshold;
    storage.saveCohortIntent(certId, { examCenter, targetMonth, precision, updatedAt: new Date().toISOString() });
    return {
      ok: true,
      mode: 'local_mock',
      data: {
        eligible,
        threshold,
        gap: Math.max(0, threshold - readinessScore),
        statusText: eligible
          ? '已达到同考同行集结条件（云端开放后将自动匹配同批次席位）'
          : `距离同考点集结还差 ${threshold - readinessScore} 分，先专注薄弱域复测即可解锁`
      }
    };
  }
};

const GuidanceService = {
  /** 星际引路：三档授权困难求助预留接口 */
  getShareTiers() {
    return [
      { key: 'light', title: '轻量分享', desc: '仅展示薄弱知识点与文字困惑，不暴露任何成绩' },
      { key: 'diagnostic', title: '诊断分享', desc: '附加掌握度与易错类型摘要，便于引路人精准点评' },
      { key: 'deep', title: '深度分享', desc: '授权阶段变化与诊断报告，用于双方同意的短期陪跑' }
    ];
  },

  publishHelpSignal({ certId, domain, shareTier, questionText }) {
    return {
      ok: true,
      mode: 'local_mock',
      data: {
        signalId: `sig-${Date.now()}`,
        certId,
        domain,
        shareTier,
        questionText,
        status: 'queued_for_cloud',
        note: '已按「' + shareTier + '」授权层级生成求助航标草稿（待云端匹配池上线后启用）'
      }
    };
  },

  /** 再会约定：查看/演示约定契约 */
  getReunionPactPreview() {
    return {
      ok: true,
      mode: 'local_mock',
      data: {
        concept: '以成长为约，以进步再会',
        rules: [
          '单次求助解决后留言通道自然关闭，不制造人情负担',
          '引路人可自愿留下一项可验证的下一站学习目标',
          '学习者独立完成复测后触发「再会邀请」，可选原路再会或继续前行'
        ]
      }
    };
  }
};

const LedgerService = {
  syncLedgers({ ledgers }) {
    return { ok: true, mode: 'local_mock', data: { synced: false, pendingCloud: true, ledgers } };
  }
};

module.exports = { SignpostService, CohortService, GuidanceService, LedgerService };
