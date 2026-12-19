const storage = require('../../utils/storage');
const engine = require('../../utils/engine');
const { SignpostService } = require('../../services/api_placeholders');

Page({
  data: {
    activeCertId: 'AWS_AIF_C01',
    quizMode: 'clean', // 'clean' 清亮无干扰 | 'deep' 深度探索
    inSession: false,
    sessionMode: 'domain',
    isMock: false,
    mockEndAt: 0,
    remainText: '',
    queue: [],
    idx: 0,
    currentQ: null,
    selected: [],
    submitted: false,
    isCorrect: false,
    guessedMarked: false,
    showEn: false,
    sessionCorrect: 0,
    consecutiveWrong: 0,
    showSoftSignpostHint: false,
    // 深度溯源与知识路标抽屉（长按题目或点击触发）
    showDetailDrawer: false,
    signposts: [],
    signpostIdx: 0,
    currentSignpost: null,
    signpostDisclaimer: '',
    mySignpostInput: '',
  },

  _timer: null,
  _finishing: false,

  onShow() {
    const st = storage.getState();
    const nextCert = st.activeCert || 'AWS_AIF_C01';
    const app = getApp();
    const hasPending = !!app.globalData.pendingTrainAction;

    // 切换认证后清理上一认证未完成的旧训练队列，避免题库与记录串库
    if (this.data.inSession && !hasPending && nextCert !== this.data.activeCertId) {
      if (this._timer) clearInterval(this._timer);
      this._finishing = false;
      this.setData({ inSession: false, isMock: false, mockEndAt: 0, showDetailDrawer: false });
    }

    this.setData({
      activeCertId: nextCert,
      quizMode: (st.preferences && st.preferences.quizMode) || 'clean'
    });
    // 修复 v8 缺陷 #6：切后台回来按真实墙钟重新计算剩余时间
    if (this.data.inSession && this.data.isMock && this.data.mockEndAt > 0 && !this._finishing) {
      this.startMockClock();
    }
    if (hasPending) {
      const act = app.globalData.pendingTrainAction;
      app.globalData.pendingTrainAction = null;
      this.startSession(act);
    }
  },

  onHide() {
    if (this._timer) clearInterval(this._timer);
  },

  onUnload() {
    if (this._timer) clearInterval(this._timer);
  },

  onToggleQuizMode() {
    const next = this.data.quizMode === 'clean' ? 'deep' : 'clean';
    const st = storage.getState();
    st.preferences.quizMode = next;
    storage.saveState(st);
    this.setData({ quizMode: next });
    wx.showToast({
      title: next === 'deep' ? '已切至深度探索模式' : '已切至清亮无干扰模式',
      icon: 'none'
    });
  },

  onStartPreset(e) {
    const mode = e.currentTarget.dataset.mode;
    const count = Number(e.currentTarget.dataset.count || 10);
    this.startSession({ mode, count });
  },

  startSession({ mode = 'all', domain = '', count = 10 }) {
    const st = storage.getState();
    const certId = st.activeCert || 'AWS_AIF_C01';
    const queue = engine.selectQuizQuestions(certId, st, { mode, domain, count });
    if (!queue.length) {
      wx.showToast({ title: '暂无匹配题目', icon: 'none' });
      return;
    }
    const isMock = mode === 'mock';
    const mockEndAt = isMock ? Date.now() + queue.length * 60 * 1000 : 0;
    this._finishing = false;

    this.setData({
      activeCertId: certId,
      inSession: true,
      sessionMode: mode,
      isMock,
      mockEndAt,
      queue,
      idx: 0,
      sessionCorrect: 0,
      consecutiveWrong: 0,
      showSoftSignpostHint: false
    }, () => {
      this.loadQuestion(0);
      if (isMock) this.startMockClock();
    });
  },

  startMockClock() {
    if (this._timer) clearInterval(this._timer);
    const leftSec = Math.floor((this.data.mockEndAt - Date.now()) / 1000);
    if (leftSec <= 0) {
      this.syncMockClock();
      return;
    }
    this.syncMockClock();
    this._timer = setInterval(() => this.syncMockClock(), 1000);
  },

  syncMockClock() {
    const leftSec = Math.max(0, Math.floor((this.data.mockEndAt - Date.now()) / 1000));
    const m = String(Math.floor(leftSec / 60)).padStart(2, '0');
    const s = String(leftSec % 60).padStart(2, '0');
    this.setData({ remainText: `${m}:${s}` });
    if (leftSec === 0 && this.data.isMock) {
      clearInterval(this._timer);
      this.finishSession();
    }
  },

  loadQuestion(i) {
    const q = this.data.queue[i];
    const spRes = SignpostService.listByNode({
      certId: this.data.activeCertId,
      domain: q.domain,
      questionId: q.id
    });
    const list = spRes.data || [];
    this.setData({
      idx: i,
      currentQ: { ...q, options: (q.options || []).map(o => ({ ...o, selected: false, isAnswer: false })) },
      selected: [],
      submitted: false,
      isCorrect: false,
      guessedMarked: false,
      showEn: false,
      showDetailDrawer: false,
      signposts: list,
      signpostIdx: 0,
      currentSignpost: list[0] || null,
      signpostDisclaimer: spRes.disclaimer || '',
      mySignpostInput: ''
    });
  },

  onToggleOption(e) {
    if (this.data.submitted) return;
    const key = e.currentTarget.dataset.key;
    const isMulti = this.data.currentQ.type === 'multiple' || this.data.currentQ.type === 'multi';
    let sel = [...this.data.selected];
    if (isMulti) {
      if (sel.includes(key)) sel = sel.filter(k => k !== key);
      else sel.push(key);
    } else {
      sel = [key];
    }
    const selectedKeys = sel.sort();
    const options = this.data.currentQ.options.map(o => ({ ...o, selected: selectedKeys.includes(o.key) }));
    this.setData({ selected: selectedKeys, currentQ: { ...this.data.currentQ, options } });
  },

  onSubmitAnswer() {
    if (!this.data.selected.length || this.data.submitted) return;
    const q = this.data.currentQ;
    const expected = [...q.answer].sort().join(',');
    const actual = [...this.data.selected].sort().join(',');
    const isCorrect = expected === actual;
    const answerSet = new Set(q.answer);
    const options = q.options.map(o => ({ ...o, isAnswer: answerSet.has(o.key) }));

    storage.recordAnswer(q.id, isCorrect);
    const nextWrongStreak = isCorrect ? 0 : this.data.consecutiveWrong + 1;
    // 异步渗透：清亮模式下连续出错 2 次时，克制浮现一次路标轻提示
    const showSoftSignpostHint = !isCorrect && nextWrongStreak >= 2;

    this.setData({
      submitted: true,
      currentQ: { ...q, options },
      answerText: q.answer.join('、'),
      isCorrect,
      sessionCorrect: this.data.sessionCorrect + (isCorrect ? 1 : 0),
      consecutiveWrong: nextWrongStreak,
      showSoftSignpostHint
    });
  },

  /** 修复 v8 缺陷 #3：原地标记蒙对，不重复记错 */
  onMarkGuessed() {
    if (!this.data.submitted || !this.data.isCorrect || this.data.guessedMarked) return;
    storage.markQuestionGuessed(this.data.currentQ.id);
    this.setData({ guessedMarked: true });
    wx.showToast({ title: '已标记蒙对，将提前复测（不重复扣分）', icon: 'none' });
  },

  onToggleEn() {
    if (!this.data.currentQ || !this.data.currentQ.en) {
      wx.showToast({ title: '该题为中文原创题，无英文原题', icon: 'none' });
      return;
    }
    this.setData({ showEn: !this.data.showEn });
  },

  /** 长按题目或点击“溯源与路标”弹出深度信息抽屉 */
  onOpenDetailDrawer() {
    this.setData({ showDetailDrawer: true });
  },

  noop() {},

  onCloseDetailDrawer() {
    this.setData({ showDetailDrawer: false });
  },

  onNextSignpost() {
    const list = this.data.signposts;
    if (!list.length) return;
    const nextIdx = (this.data.signpostIdx + 1) % list.length;
    this.setData({ signpostIdx: nextIdx, currentSignpost: list[nextIdx] });
  },

  onSignpostInput(e) {
    this.setData({ mySignpostInput: e.detail.value });
  },

  onSaveSignpost() {
    const q = this.data.currentQ;
    const res = SignpostService.publish({
      certId: this.data.activeCertId,
      domain: q.domain,
      questionId: q.id,
      content: this.data.mySignpostInput,
      visibility: 'private'
    });
    if (!res.ok) {
      wx.showToast({ title: res.message, icon: 'none' });
      return;
    }
    const updated = [res.data, ...this.data.signposts];
    this.setData({
      signposts: updated,
      signpostIdx: 0,
      currentSignpost: res.data,
      mySignpostInput: ''
    });
    wx.showToast({ title: '已保存为本机私人笔记', icon: 'none' });
  },

  onNextQuestion() {
    if (this.data.idx + 1 < this.data.queue.length) {
      this.loadQuestion(this.data.idx + 1);
    } else {
      this.finishSession();
    }
  },

  finishSession() {
    if (this._finishing) return;
    this._finishing = true;
    if (this._timer) clearInterval(this._timer);
    const total = this.data.queue.length;
    const correct = this.data.sessionCorrect;
    if (this.data.isMock) {
      const durationSec = Math.max(1, Math.round((total * 60) - Math.max(0, (this.data.mockEndAt - Date.now()) / 1000)));
      storage.recordMockResult(this.data.activeCertId, correct, total, durationSec);
    }
    wx.showModal({
      title: this.data.isMock ? '模拟考完成' : '本轮训练完成',
      content: `共作答 ${total} 题，独立答对 ${correct} 题（正确率 ${total ? Math.round((correct / total) * 100) : 0}%）。学习状态与三账本已更新。`,
      showCancel: false,
      success: () => {
        this._finishing = false;
        this.setData({ inSession: false, isMock: false, mockEndAt: 0 });
      },
      fail: () => {
        this._finishing = false;
        this.setData({ inSession: false, isMock: false, mockEndAt: 0 });
      }
    });
  },

  onExitSession() {
    if (this._timer) clearInterval(this._timer);
    this._finishing = false;
    this.setData({ inSession: false, isMock: false, mockEndAt: 0 });
  }
});
