const storage = require('../../utils/storage');
const engine = require('../../utils/engine');
const { getActiveCerts, getCertList, getCert } = require('../../config/certifications');

Page({
  data: {
    activeCertId: 'AWS_AIF_C01',
    activeCert: null,
    activeCerts: [],
    allCerts: [],
    showRoadmap: false,
    daysLeftText: '未设定目标日期',
    targetDate: '',
    stage: {},
    metrics: {},
    plan: {},
    moodOptions: [
      { key: 'standard', label: '标准 15m' },
      { key: 'short10', label: '只有 10 分钟' },
      { key: 'mistakes', label: '优先清错题' },
      { key: 'new_only', label: '只想学新知' },
      { key: 'plenty', label: '时间充裕 35m' }
    ]
  },

  onShow() {
    this.refresh();
  },

  refresh() {
    const st = storage.getState();
    const certId = st.activeCert || 'AWS_AIF_C01';
    const activeCert = getCert(certId);
    const metrics = engine.computeThreeDimensions(certId, st);
    const stage = engine.getLearningStage(metrics);
    const plan = engine.buildDailyPlan(certId, st);
    const targetDate = (st.preferences && st.preferences.targetDates && st.preferences.targetDates[certId]) || '';

    let daysLeftText = '点击设定目标考试日';
    if (targetDate) {
      const parts = targetDate.split('-').map(Number);
      const now = new Date();
      const todayMs = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
      const targetMs = parts.length === 3
        ? new Date(parts[0], parts[1] - 1, parts[2]).getTime()
        : new Date(targetDate).getTime();
      if (Number.isFinite(targetMs)) {
        const diff = Math.round((targetMs - todayMs) / (24 * 3600 * 1000));
        daysLeftText = diff >= 0 ? `距离目标考试 ${diff} 天` : `已过目标日 ${Math.abs(diff)} 天`;
      }
    }

    this.setData({
      activeCertId: certId,
      activeCert,
      activeCerts: getActiveCerts(),
      allCerts: getCertList(),
      targetDate,
      daysLeftText,
      stage,
      metrics,
      plan
    });
  },

  onSwitchCert(e) {
    const certId = e.currentTarget.dataset.id;
    const st = storage.getState();
    st.activeCert = certId;
    storage.saveState(st);
    this.refresh();
  },

  onToggleRoadmap() {
    this.setData({ showRoadmap: !this.data.showRoadmap });
  },

  onDateChange(e) {
    const val = e.detail.value;
    const st = storage.getState();
    st.preferences.targetDates[this.data.activeCertId] = val;
    storage.saveState(st);
    this.refresh();
  },

  onSelectMood(e) {
    const mood = e.currentTarget.dataset.mood;
    const st = storage.getState();
    st.preferences.dailyMood = mood;
    storage.saveState(st);
    this.refresh();
  },

  onRunTask(e) {
    const idx = e.currentTarget.dataset.idx;
    const task = this.data.plan.tasks[idx];
    if (!task) return;
    if (task.actionType === 'learn') {
      getApp().globalData.pendingLearnTab = task.subTab || 'tutorials';
      wx.switchTab({ url: '/pages/learn/learn' });
    } else {
      getApp().globalData.pendingTrainAction = {
        mode: task.mode || 'domain',
        domain: task.domain || '',
        count: task.count || 10
      };
      wx.switchTab({ url: '/pages/train/train' });
    }
  },

  onStartPrimary() {
    if (this.data.plan.tasks && this.data.plan.tasks.length) {
      this.onRunTask({ currentTarget: { dataset: { idx: 0 } } });
    }
  },

  onTapDomain(e) {
    const domainId = e.currentTarget.dataset.id;
    getApp().globalData.pendingTrainAction = { mode: 'domain', domain: domainId, count: 10 };
    wx.switchTab({ url: '/pages/train/train' });
  }
});
