// ============================================
// 可可英语 - 首页逻辑
// ============================================

const app = getApp();

Page({
  data: {
    // 问候
    greeting: '',
    encourageMsg: '',

    // 每日进度（从本地存储读取）
    dailyProgress: {
      completed: 0,
      total: 6,
      percent: 0,
    },
    streakDays: 0,
    totalStars: 0,

    // 小红点
    listenBadge: 0,
    speakBadge: 0,
    readBadge: 0,

    // 联想推荐列表
    recommendList: [
      {
        id: 1,
        image: '/images/recommend-1.png',
        tag: '语法',
        title: '6天搞定英语所有语法',
        brief: '系统语法框架，11个章节快速掌握',
      },
      {
        id: 2,
        image: '/images/recommend-2.png',
        tag: '词汇',
        title: '牛津3000核心词汇',
        brief: '掌握2987个核心词汇，英语学习事半功倍',
      },
      {
        id: 3,
        image: '/images/recommend-3.png',
        tag: '阅读',
        title: 'Collins Amazing 系列',
        brief: '13本分级读物，从入门到高级',
      },
      {
        id: 4,
        image: '/images/recommend-4.png',
        tag: '朗读',
        title: '50天英语朗读计划',
        brief: '每天一篇，50天提升英语语感',
      },
    ],

    // 学习统计（从本地存储读取）
    stats: {
      totalSessions: 0,
      thisWeek: 0,
      sentences: 0,
      words: 0,
    },
  },

  onLoad() {
    this.setGreeting();
    this.loadAllData();
  },

  onShow() {
    this.loadAllData();
  },

  // ---------- 加载所有本地数据 ----------
  loadAllData() {
    // 加载每日进度
    const dailyProgress = wx.getStorageSync('home_dailyProgress') || { completed: 0, total: 6 };
    const percent = dailyProgress.total > 0
      ? Math.round((dailyProgress.completed / dailyProgress.total) * 100)
      : 0;
    
    // 加载连续天数
    const streakDays = wx.getStorageSync('home_streakDays') || 0;
    const totalStars = wx.getStorageSync('home_totalStars') || 0;
    
    // 加载统计
    const stats = wx.getStorageSync('home_stats') || {
      totalSessions: 0,
      thisWeek: 0,
      sentences: 0,
      words: 0,
    };

    this.setData({
      'dailyProgress.completed': dailyProgress.completed,
      'dailyProgress.total': dailyProgress.total,
      'dailyProgress.percent': percent,
      streakDays,
      totalStars,
      stats,
    });
  },

  // ---------- 设置问候语 ----------
  setGreeting() {
    const now = new Date();
    const hour = now.getHours();
    let greeting = '';
    let encourageMsg = '';

    if (hour < 6) {
      greeting = '🌙 夜深了';
      encourageMsg = '早点休息，明天继续加油哦～';
    } else if (hour < 9) {
      greeting = '🌅 早上好';
      encourageMsg = '新的一天，和小可可一起学英语吧！';
    } else if (hour < 12) {
      greeting = '☀️ 上午好';
      encourageMsg = '今天的学习任务完成了吗？';
    } else if (hour < 14) {
      greeting = '🌤️ 中午好';
      encourageMsg = '午休时间，听一句英语放松一下吧～';
    } else if (hour < 18) {
      greeting = '🌇 下午好';
      encourageMsg = '坚持就是胜利，继续加油！';
    } else if (hour < 21) {
      greeting = '🌆 傍晚好';
      encourageMsg = '晚饭后学两句，效果更好哦～';
    } else {
      greeting = '🌃 晚上好';
      encourageMsg = '今天的努力，明天的进步！';
    }

    this.setData({ greeting, encourageMsg });
  },

  // ---------- 页面跳转 ----------
  onNavigate(e) {
    const page = e.currentTarget.dataset.page;
    const tabPages = ['listen', 'sentence', 'reading'];
    const urlMap = {
      listen: '/pages/listen/listen',
      sentence: '/pages/sentence/sentence',
      reading: '/pages/reading/reading',
      grammar: '/pages/grammar/grammar',
      words: '/pages/words/words',
    };
    const url = urlMap[page];
    if (url) {
      if (tabPages.includes(page)) {
        wx.switchTab({ url });
      } else {
        wx.navigateTo({ url });
      }
    }
  },

  // ---------- 查看全部任务 ----------
  onMoreTasks() {
    const { completed, total } = this.data.dailyProgress;
    wx.showModal({
      title: '今日任务',
      content: `听句练习、造句练习、阅读一篇、语法一个、单词一组、复习收藏\n\n已完成 ${completed} / ${total}，继续加油！`,
      showCancel: false,
    });
  },

  // ---------- 换一批推荐 ----------
  onMoreRecommend() {
    wx.showToast({
      title: '已刷新推荐',
      icon: 'none',
    });
  },

  // ---------- 点击推荐项 ----------
  onRecommendTap(e) {
    const item = e.currentTarget.dataset.item;
    const routes = {
      1: { url: '/pages/grammar/grammar', tab: false },
      2: { url: '/pages/words/words', tab: false },
      3: { url: '/pages/reading/reading', tab: true },
      4: { url: '/pages/listen/listen', tab: true },
    };
    const route = item && routes[item.id];
    if (!route) return;
    if (route.tab) wx.switchTab({ url: route.url });
    else wx.navigateTo({ url: route.url });
  },
});
