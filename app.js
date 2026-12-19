/**
 * 可可英语 - Keke English Learning App
 * App Entry
 */
App({
  globalData: {
    userInfo: null,
    learningStats: {
      totalDays: 0,
      streakDays: 0,
      totalSentences: 0,
      totalGrammarPoints: 0,
      totalBooksRead: 0,
      todayLearned: 0,
      lastStudyDate: ''
    },
    settings: {
      dailyGoal: 5,
      remindTime: '20:00',
      soundEnabled: true,
      darkMode: false
    },
    appName: '可可英语',
    appSlogan: '和可可一起，快乐学英语 🐴',
    version: '1.0.0'
  },

  onLaunch() {
    this.initLearningStats();
    this.checkTodayStudy();
    this.getSystemInfo();
  },

  onShow() {
    this.updateStreakDays();
  },

  initLearningStats() {
    const stats = wx.getStorageSync('learningStats');
    if (stats) {
      this.globalData.learningStats = { ...this.globalData.learningStats, ...stats };
    }
  },

  checkTodayStudy() {
    const today = this.formatDate(new Date());
    const lastDate = this.globalData.learningStats.lastStudyDate;
    if (lastDate !== today) {
      this.globalData.learningStats.todayLearned = 0;
    }
  },

  updateStreakDays() {
    const stats = this.globalData.learningStats;
    const today = this.formatDate(new Date());
    const yesterday = this.formatDate(new Date(Date.now() - 86400000));
    if (stats.lastStudyDate === today || stats.lastStudyDate === yesterday) {
      // 连续学习
    } else if (stats.lastStudyDate && stats.lastStudyDate !== yesterday) {
      stats.streakDays = 0;
    }
    this.saveLearningStats();
  },

  recordLearning(type = 'sentence') {
    const stats = this.globalData.learningStats;
    const today = this.formatDate(new Date());
    if (stats.lastStudyDate !== today) {
      stats.lastStudyDate = today;
      stats.totalDays += 1;
      stats.streakDays += 1;
    }
    stats.todayLearned += 1;
    if (type === 'sentence') {
      stats.totalSentences += 1;
    } else if (type === 'grammar') {
      stats.totalGrammarPoints += 1;
    } else if (type === 'book') {
      stats.totalBooksRead += 1;
    }
    this.saveLearningStats();
  },

  saveLearningStats() {
    wx.setStorageSync('learningStats', this.globalData.learningStats);
  },

  getSystemInfo() {
    try {
      const res = wx.getSystemInfoSync();
      this.globalData.systemInfo = res;
    } catch (e) {
      console.error('获取系统信息失败', e);
    }
  },

  formatDate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  },

  showToast(title, icon = 'none') {
    wx.showToast({ title, icon, duration: 2000 });
  },

  showLoading(title = '加载中...') {
    wx.showLoading({ title });
  },

  hideLoading() {
    wx.hideLoading();
  }
});
