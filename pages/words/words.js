// 可可英语 - 牛津3000词汇页面
const app = getApp()
const oxford3000 = require('../../data/oxford3000')
const { speakText } = require('../../utils/util.js')
const { translateText } = require('../../utils/translate.js')

Page({
  data: {
    searchKeyword: '',
    selectedLevel: 'all',
    words: oxford3000,
    filteredWords: [],
    showDetail: false,
    currentWord: null,
    // 学习进度
    learnedWords: [],
    studyHistory: []
  },

  onLoad() {
    this.setData({ 
      filteredWords: this.data.words,
      learnedWords: wx.getStorageSync('learnedWords') || [],
      studyHistory: wx.getStorageSync('studyHistory') || []
    })
  },

  // 搜索输入
  onSearchInput(e) {
    const keyword = e.detail.value
    this.setData({ searchKeyword: keyword })
    this.filterWords()
  },

  // 清除搜索
  clearSearch() {
    this.setData({ searchKeyword: '' })
    this.filterWords()
  },

  // 选择级别
  selectLevel(e) {
    const level = e.currentTarget.dataset.level
    this.setData({ selectedLevel: level })
    this.filterWords()
  },

  // 过滤词汇
  filterWords() {
    const { searchKeyword, selectedLevel, words } = this.data
    let filtered = words

    // 按级别过滤
    if (selectedLevel !== 'all') {
      filtered = filtered.filter(item => item.level === selectedLevel)
    }

    // 按关键词搜索
    if (searchKeyword.trim()) {
      const keyword = searchKeyword.trim().toLowerCase()
      filtered = filtered.filter(item => 
        item.word.toLowerCase().includes(keyword)
      )
    }

    this.setData({ filteredWords: filtered })
  },

  // 打开单词详情
  openWordDetail(e) {
    const index = e.currentTarget.dataset.index
    const word = this.data.filteredWords[index]
    if (word) {
      this.setData({
        currentWord: { ...word, meaning: word.meaning || '翻译加载中…' },
        showDetail: true
      })
      // 词表数据只有单词/词性/级别，释义按需翻译并缓存
      if (!word.meaning) {
        translateText(word.word, (err, result) => {
          if (this.data.currentWord && this.data.currentWord.word === word.word) {
            this.setData({ 'currentWord.meaning': (!err && result) ? result : '暂无释义，点朗读听发音' })
          }
        })
      }
      // 记录学习
      this.markAsLearned(word)
    }
  },

  // 关闭详情
  closeDetail() {
    this.setData({ showDetail: false })
  },

  // 朗读单词
  playWordAudio(e) {
    const index = e.currentTarget.dataset.index
    const word = this.data.filteredWords[index]
    if (word) {
      speakText(word.word)
    }
  },

  // 朗读详情中的单词
  playDetailAudio() {
    if (this.data.currentWord) {
      speakText(this.data.currentWord.word)
    }
  },

  // 标记为已学
  markAsLearned(word) {
    const learnedWords = this.data.learnedWords
    if (!learnedWords.includes(word.word)) {
      learnedWords.push(word.word)
      this.setData({ learnedWords })
      wx.setStorageSync('learnedWords', learnedWords)
    }
  },

  // 获取级别颜色
  getLevelColor(level) {
    const colors = {
      'A1': '#51CF66',
      'A2': '#339AF0',
      'B1': '#F59F00',
      'B2': '#FF6B6B'
    }
    return colors[level] || '#999999'
  },

  // 分享
  onShareAppMessage() {
    return {
      title: '可可英语 - 牛津3000核心词汇',
      path: '/pages/words/words'
    }
  },

  onShareTimeline() {
    return {
      title: '可可英语 - 牛津3000核心词汇'
    }
  }
})
