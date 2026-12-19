const storage = require('../../utils/storage');
const engine = require('../../utils/engine');
const { loadCertBundle, getGlossary } = require('../../services/cert_loader');

Page({
  data: {
    subTab: 'starmap', // starmap | tutorials | cards | glossary
    certName: '',
    domainStats: [],
    tutorials: [],
    expandedTutId: '',
    cards: [],
    cardFilter: 'ALL',
    cardProgress: {},
    tutorialProgress: {},
    glossary: [],
    searchKey: ''
  },

  onShow() {
    const app = getApp();
    if (app.globalData.pendingLearnTab) {
      this.setData({ subTab: app.globalData.pendingLearnTab });
      app.globalData.pendingLearnTab = null;
    }
    this.refresh();
  },

  refresh() {
    const st = storage.getState();
    const certId = st.activeCert || 'AWS_AIF_C01';
    const bundle = loadCertBundle(certId);
    const metrics = engine.computeThreeDimensions(certId, st);
    const gloss = getGlossary();
    const key = (this.data.searchKey || '').trim().toLowerCase();
    const filteredGloss = key
      ? gloss.filter(g => (g.term + g.zh + g.brief + (g.trigger || '')).toLowerCase().includes(key))
      : gloss;

    this.setData({
      certName: bundle.cert.shortName,
      domainStats: metrics.domainStats,
      tutorials: bundle.tutorials.map(t => ({ ...t, isRead: !!(st.tutorialProgress && st.tutorialProgress[t.id] && st.tutorialProgress[t.id].read) })),
      cards: bundle.cards.map(c => ({
        ...c,
        examKeywordsText: Array.isArray(c.examKeywords) ? c.examKeywords.join(' · ') : (c.examKeywords || ''),
        isMastered: !!(st.cardProgress && st.cardProgress[c.id] && st.cardProgress[c.id].status === 'mastered')
      })),
      cardProgress: st.cardProgress || {},
      tutorialProgress: st.tutorialProgress || {},
      glossary: filteredGloss
    });
  },

  onSwitchSub(e) {
    this.setData({ subTab: e.currentTarget.dataset.tab });
  },

  onToggleTut(e) {
    const id = e.currentTarget.dataset.id;
    this.setData({ expandedTutId: this.data.expandedTutId === id ? '' : id });
  },

  onMarkTutRead(e) {
    const id = e.currentTarget.dataset.id;
    storage.markTutorialRead(id);
    wx.showToast({ title: '已标记学完 +5 成长值', icon: 'none' });
    this.refresh();
  },

  onToggleCardMaster(e) {
    const id = e.currentTarget.dataset.id;
    const cur = this.data.cardProgress[id] && this.data.cardProgress[id].status === 'mastered';
    storage.setCardStatus(id, cur ? 'seen' : 'mastered');
    wx.showToast({ title: cur ? '已取消点亮' : '微卡已点亮 +3 成长值', icon: 'none' });
    this.refresh();
  },

  onDrillDomain(e) {
    const domain = e.currentTarget.dataset.domain;
    getApp().globalData.pendingTrainAction = { mode: 'domain', domain, count: 10 };
    wx.switchTab({ url: '/pages/train/train' });
  },

  onSearchGlossary(e) {
    this.setData({ searchKey: e.detail.value }, () => this.refresh());
  }
});
