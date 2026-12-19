const storage = require('../../utils/storage');
const engine = require('../../utils/engine');

Page({
  data: {
    activeCertId: 'AWS_AIF_C01',
    ledgers: { growthG: 0, creditC: 0 },
    readinessM: 0,
    rank: {},
    cognitiveLogs: [],
    showAddLog: false,
    logConcept: '',
    logBefore: '',
    logAfter: '',
    // 数据导入与备份
    importJsonText: '',
    importedCount: 0
  },

  onShow() {
    this.refresh();
  },

  refresh() {
    const st = storage.getState();
    const certId = st.activeCert || 'AWS_AIF_C01';
    const metrics = engine.computeThreeDimensions(certId, st);
    const rank = engine.getPeerRank(st, metrics.examReadiness);
    const importedCount = ((st.userImportedQuestions && st.userImportedQuestions[certId]) || []).length;
    this.setData({
      activeCertId: certId,
      ledgers: st.ledgers,
      readinessM: Number.isFinite(metrics.examReadiness) ? metrics.examReadiness : '待评估',
      rank,
      cognitiveLogs: st.cognitiveLogs || [],
      importedCount
    });
  },

  onToggleAddLog() {
    this.setData({ showAddLog: !this.data.showAddLog });
  },

  onLogInput(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({ [field]: e.detail.value });
  },

  onSaveCognitiveLog() {
    if (!this.data.logConcept.trim() || !this.data.logAfter.trim()) {
      wx.showToast({ title: '请填写概念与现在的理解', icon: 'none' });
      return;
    }
    storage.addCognitiveLog({
      certId: this.data.activeCertId,
      concept: this.data.logConcept,
      beforeUnderstanding: this.data.logBefore || '之前概念模糊',
      afterUnderstanding: this.data.logAfter
    });
    this.setData({ showAddLog: false, logConcept: '', logBefore: '', logAfter: '' });
    wx.showToast({ title: '已存入认知档案 +4 成长值', icon: 'none' });
    this.refresh();
  },

  onImportInput(e) { this.setData({ importJsonText: e.detail.value }); },

  onImportQuestions() {
    try {
      const arr = JSON.parse(this.data.importJsonText);
      if (!Array.isArray(arr)) throw new Error('格式需为 JSON 数组');
      const count = storage.importUserQuestions(this.data.activeCertId, arr);
      if (count > 0) {
        this.setData({ importJsonText: '' });
        wx.showToast({ title: `成功导入 ${count} 题（标为待核验）`, icon: 'none' });
        this.refresh();
      } else {
        wx.showToast({ title: '未导入新题目，请检查字段与答案选项', icon: 'none' });
      }
    } catch (err) {
      wx.showToast({ title: 'JSON 格式有误，请检查', icon: 'none' });
    }
  },

  onExportBackup() {
    const data = storage.exportBackupJson();
    wx.setClipboardData({
      data,
      success: () => wx.showToast({ title: '完整备份 JSON 已复制到剪贴板', icon: 'none' }),
      fail: () => wx.showToast({ title: '复制失败，请检查剪贴板权限', icon: 'none' })
    });
  },

  onRestoreBackup() {
    wx.showModal({
      title: '确认恢复备份？',
      content: '恢复会覆盖当前设备上的学习进度。建议先导出当前备份，再继续操作。',
      success: (modalRes) => {
        if (!modalRes.confirm) return;
        wx.getClipboardData({
          success: (res) => {
            try {
              storage.restoreBackupJson(res.data);
              wx.showToast({ title: '备份已恢复', icon: 'none' });
              this.refresh();
            } catch (e) {
              wx.showToast({ title: '剪贴板不是有效的备份 JSON', icon: 'none' });
            }
          },
          fail: () => wx.showToast({ title: '读取剪贴板失败，请检查权限', icon: 'none' })
        });
      }
    });
  }
});
