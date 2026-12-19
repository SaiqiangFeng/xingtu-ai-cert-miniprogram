const storage = require('./utils/storage');

App({
  globalData: {
    version: '9.0.2-launch',
    pendingTrainAction: null
  },
  onLaunch() {
    storage.ensureMigrated();
  }
});
