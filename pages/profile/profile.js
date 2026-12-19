// 可可英语 - 个人中心页面逻辑
const app = getApp()

Page({
  data: {
    isLoggedIn: true,
    userInfo: {
      nickName: '可可',
      avatarUrl: '/images/pony.png',
      bio: '和可可一起快乐学英语 🐴'
    },
    userLevel: 'Lv.1 英语新手',
    stats: {
      sentencesLearned: 0,
      masteryRate: 0,
      studyDays: 0,
      streakDays: 0
    },
    // 日历数据
    calendarYear: 2024,
    calendarMonth: 1,
    calendarView: 'month',
    weekdays: ['日', '一', '二', '三', '四', '五', '六'],
    calendarDays: [],
    // 成就
    achievements: [
      { id: 1, icon: '🌟', name: '初次学习', unlocked: false, progress: 0 },
      { id: 2, icon: '🔥', name: '连续7天', unlocked: false, progress: 0 },
      { id: 3, icon: '💪', name: '连续30天', unlocked: false, progress: 0 },
      { id: 4, icon: '📚', name: '100个句子', unlocked: false, progress: 0 },
      { id: 5, icon: '🎯', name: '500个句子', unlocked: false, progress: 0 },
      { id: 6, icon: '🏆', name: '语法大师', unlocked: false, progress: 0 },
      { id: 7, icon: '📖', name: '读完一本书', unlocked: false, progress: 0 },
      { id: 8, icon: '✍️', name: '仿写达人', unlocked: false, progress: 0 }
    ],
    // 设置
    vocabCount: 0,
    reminderEnabled: true,
    themeName: '默认粉嫩',
    voiceName: '标准美音',
    appVersion: '1.0.0'
  },

  onLoad() {
    this.loadLocalUserInfo()
    this.initCalendar()
    this.loadUserData()
  },

  onShow() {
    this.loadUserData()
  },

  // 加载本地用户信息（固定为可可）
  loadLocalUserInfo() {
    // 始终显示可可的信息，不依赖登录
    this.setData({
      isLoggedIn: true,
      userInfo: {
        nickName: '可可',
        avatarUrl: '/images/pony.png',
        bio: '和可可一起快乐学英语 🐴'
      }
    })
  },

  // 加载用户数据（从本地存储）
  loadUserData() {
    const savedStats = wx.getStorageSync('profile_stats')
    if (savedStats) {
      this.setData({ stats: savedStats })
    }

    const savedAchievements = wx.getStorageSync('profile_achievements')
    if (savedAchievements) {
      this.setData({ achievements: savedAchievements })
    }

    const settings = wx.getStorageSync('appSettings')
    if (settings) {
      this.setData({
        reminderEnabled: settings.reminderEnabled !== false,
        themeName: settings.themeName || '默认粉嫩',
        voiceName: settings.voiceName || '标准美音'
      })
    }
  },

  // 查看头像（大图预览）
  editAvatar() {
    wx.previewImage({
      urls: [this.data.userInfo.avatarUrl],
      current: this.data.userInfo.avatarUrl
    })
  },

  // ===== 日历逻辑 =====
  initCalendar() {
    const now = new Date()
    this.setData({
      calendarYear: now.getFullYear(),
      calendarMonth: now.getMonth() + 1
    })
    this.generateCalendarDays()
  },

  generateCalendarDays() {
    const { calendarYear, calendarMonth } = this.data
    const firstDay = new Date(calendarYear, calendarMonth - 1, 1)
    const lastDay = new Date(calendarYear, calendarMonth, 0)
    const startDayOfWeek = firstDay.getDay()
    const daysInMonth = lastDay.getDate()
    
    const prevLastDay = new Date(calendarYear, calendarMonth - 1, 0)
    const daysInPrevMonth = prevLastDay.getDate()
    
    const today = new Date()
    const todayDate = today.getDate()
    const todayMonth = today.getMonth() + 1
    const todayYear = today.getFullYear()

    const studyRecords = wx.getStorageSync('studyRecords') || {}

    const days = []
    
    // 上个月补齐
    for (let i = startDayOfWeek - 1; i >= 0; i--) {
      const day = daysInPrevMonth - i
      const dateStr = `${calendarYear}-${String(calendarMonth - 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
      days.push({
        day,
        isCurrentMonth: false,
        isToday: false,
        hasActivity: studyRecords[dateStr] || false
      })
    }

    // 当前月
    for (let i = 1; i <= daysInMonth; i++) {
      const dateStr = `${calendarYear}-${String(calendarMonth).padStart(2, '0')}-${String(i).padStart(2, '0')}`
      days.push({
        day: i,
        isCurrentMonth: true,
        isToday: todayYear === calendarYear && todayMonth === calendarMonth && todayDate === i,
        hasActivity: studyRecords[dateStr] || false
      })
    }

    // 下个月补齐
    const remaining = 42 - days.length
    for (let i = 1; i <= remaining; i++) {
      days.push({
        day: i,
        isCurrentMonth: false,
        isToday: false,
        hasActivity: false
      })
    }

    this.setData({ calendarDays: days })
  },

  prevMonth() {
    let { calendarYear, calendarMonth } = this.data
    if (calendarMonth === 1) {
      calendarYear--
      calendarMonth = 12
    } else {
      calendarMonth--
    }
    this.setData({ calendarYear, calendarMonth })
    this.generateCalendarDays()
  },

  nextMonth() {
    let { calendarYear, calendarMonth } = this.data
    if (calendarMonth === 12) {
      calendarYear++
      calendarMonth = 1
    } else {
      calendarMonth++
    }
    this.setData({ calendarYear, calendarMonth })
    this.generateCalendarDays()
  },

  toggleCalendarView() {
    wx.showToast({ title: '视图切换', icon: 'none' })
  },

  // ===== 成就 =====
  viewAllAchievements() {
    wx.showActionSheet({
      itemList: this.data.achievements.map(a => 
        `${a.unlocked ? '✅' : '🔒'} ${a.name}${a.unlocked ? '' : ` (${a.progress}%)`}`
      ),
      success: (res) => {
        const achievement = this.data.achievements[res.tapIndex]
        wx.showModal({
          title: achievement.name,
          content: achievement.unlocked 
            ? '🎉 恭喜你获得此成就！' 
            : `进度：${achievement.progress}%\n继续加油！`,
          showCancel: false
        })
      }
    })
  },

  // ===== 菜单功能 =====
  goToLearningPlan() {
    const settings = wx.getStorageSync('appSettings') || {}
    const dailyGoal = settings.dailyGoal || 5
    const stats = this.data.stats || {}
    wx.showModal({
      title: '学习计划',
      content: `每日目标：${dailyGoal} 个句子\n已学句子：${stats.sentencesLearned || 0}\n学习天数：${stats.studyDays || 0} 天\n连续学习：${stats.streakDays || 0} 天\n\n坚持每天完成目标，连续 7 天可解锁「连续7天」成就。`,
      showCancel: false
    })
  },

  goToVocabulary() {
    wx.showToast({ title: `词库：${this.data.vocabCount}词`, icon: 'none' })
  },

  goToFavorites() {
    const favorites = wx.getStorageSync('listen_favorites') || []
    if (!favorites.length) {
      wx.showModal({
        title: '收藏夹',
        content: '还没有收藏的句子。去「听句」页面点 ❤️，把想复习的句子收藏起来吧。',
        showCancel: false
      })
      return
    }
    const preview = favorites.slice(0, 5).map((f, i) => `${i + 1}. ${f.english || ''}`).join('\n')
    wx.showModal({
      title: `收藏夹（${favorites.length} 句）`,
      content: preview + (favorites.length > 5 ? `\n…等共 ${favorites.length} 句` : ''),
      showCancel: false
    })
  },

  goToReminder() {
    const settings = wx.getStorageSync('appSettings') || {}
    const remindTime = settings.remindTime || '20:00'
    wx.showModal({
      title: '学习提醒',
      content: `当前状态：${this.data.reminderEnabled ? '已开启' : '已关闭'}\n提醒时间：每天 ${remindTime}\n\n在下方开关可开启或关闭提醒。订阅消息需在小程序后台配置模板 ID 后才会真正下发。`,
      showCancel: false
    })
  },

  toggleReminder(e) {
    const enabled = e.detail.value
    this.setData({ reminderEnabled: enabled })
    
    const settings = wx.getStorageSync('appSettings') || {}
    settings.reminderEnabled = enabled
    wx.setStorageSync('appSettings', settings)

    if (enabled) {
      const tmplIds = settings.subscribeTmplIds || []
      if (!tmplIds.length) {
        // 未配置订阅消息模板时不假报成功
        wx.showToast({ title: '提醒已记录，待配置订阅模板', icon: 'none' })
        return
      }
      wx.requestSubscribeMessage({
        tmplIds,
        success: () => {
          wx.showToast({ title: '提醒已开启', icon: 'success' })
        },
        fail: () => {
          wx.showToast({ title: '订阅授权未完成', icon: 'none' })
        }
      })
    }
  },

  goToTheme() {
    wx.showActionSheet({
      itemList: ['默认粉嫩 🌸', '清新薄荷 🌿', '星空暗夜 🌙', '暖阳米色 ☀️'],
      success: (res) => {
        const themes = ['默认粉嫩', '清新薄荷', '星空暗夜', '暖阳米色']
        this.setData({ themeName: themes[res.tapIndex] })
        
        const settings = wx.getStorageSync('appSettings') || {}
        settings.themeName = themes[res.tapIndex]
        wx.setStorageSync('appSettings', settings)
        
        wx.showToast({ title: `已切换为${themes[res.tapIndex]}`, icon: 'none' })
      }
    })
  },

  goToVoice() {
    wx.showActionSheet({
      itemList: ['标准美音 🇺🇸', '标准英音 🇬🇧', '可爱童声 🧒', '温柔女声 👩'],
      success: (res) => {
        const voices = ['标准美音', '标准英音', '可爱童声', '温柔女声']
        this.setData({ voiceName: voices[res.tapIndex] })
        
        const settings = wx.getStorageSync('appSettings') || {}
        settings.voiceName = voices[res.tapIndex]
        wx.setStorageSync('appSettings', settings)
        
        wx.showToast({ title: `已切换为${voices[res.tapIndex]}`, icon: 'none' })
      }
    })
  },

  goToAbout() {
    wx.showModal({
      title: '关于可可英语',
      content: `版本：${this.data.appVersion}\n\n可可英语是一款以可爱小马为吉祥物的英语学习应用，帮助你轻松愉快地学习英语。\n\n📧 联系我们：keke@example.com\n🌐 官网：www.kekeenglish.com`,
      showCancel: false
    })
  },

  shareApp() {
    wx.shareAppMessage({
      title: '可可英语 - 和小马一起学英语！',
      desc: '可爱的英语学习小伙伴，快来一起学习吧！'
    })
  },

  contactUs() {
    wx.showModal({
      title: '联系我们',
      content: '📧 邮箱：keke@example.com\n💬 公众号：可可英语\n🌐 官网：www.kekeenglish.com',
      showCancel: false
    })
  },

  // ===== 重置所有学习数据 =====
  resetAllData() {
    wx.showModal({
      title: '重置学习数据',
      content: '确定要重置所有学习数据吗？这将清除你的学习天数、掌握度、进度等所有记录，此操作不可恢复！',
      success: (res) => {
        if (res.confirm) {
          // 清除首页数据
          wx.removeStorageSync('home_dailyProgress')
          wx.removeStorageSync('home_streakDays')
          wx.removeStorageSync('home_totalStars')
          wx.removeStorageSync('home_stats')
          
          // 清除个人中心数据
          wx.removeStorageSync('profile_stats')
          wx.removeStorageSync('profile_achievements')
          
          // 清除听句数据
          wx.removeStorageSync('listen_favorites')
          wx.removeStorageSync('listen_stats')
          
          // 清除学习记录
          wx.removeStorageSync('studyRecords')
          
          // 清除造句数据
          wx.removeStorageSync('mySentences')
          
          // 重新加载
          this.loadUserData()
          
          wx.showToast({ 
            title: '✅ 已重置所有数据', 
            icon: 'none',
            duration: 2000
          })
        }
      }
    })
  },

  // 分享
  onShareAppMessage() {
    return {
      title: '可可英语 - 和小马一起学英语！',
      path: '/pages/profile/profile'
    }
  },

  onShareTimeline() {
    return {
      title: '可可英语 - 和小马一起学英语！'
    }
  }
})
