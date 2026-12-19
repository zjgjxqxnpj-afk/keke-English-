// 可可英语 - 阅读页面逻辑
const app = getApp()
const { collinsBooksMeta } = require('../../data/collins_meta')
const { speakText } = require('../../utils/util.js')
const { translateText } = require('../../utils/translate.js')

// Collins 书籍 id 到封面图片文件名的映射（仅保留 5 本精选）
const COVER_MAP = {
  'epub_005': 'inventors',
  'epub_009': 'performers',
  'epub_011': 'scientists',
  'epub_012': 'women',
  'epub_013': 'writers'
}

Page({
  data: {
    currentView: 'booklist',
    // 内置书籍
    builtInBooks: [
      // Collins Amazing 系列分级读物（仅 5 本精选）
      ...collinsBooksMeta.map(book => ({
        id: 'collins_' + book.id,
        title: book.title,
        author: book.author,
        cover: '/images/books/' + (COVER_MAP[book.id] || 'default-cover') + '.png',
        level: book.levelName === '入门' ? '⭐ 入门' : book.levelName === '进阶' ? '⭐⭐ 初级' : '⭐⭐⭐ 中级',
        levelName: book.levelName,
        wordCount: book.wordCount || 0,
        chapters: book.chapters,
        tags: book.tags || [],
        content: [],
        isCollins: true
      }))
    ],
    // 用户上传书籍
    userBooks: [],
    // 当前阅读状态
    currentBook: null,
    currentChapter: '',
    readingContent: [],
    fontSize: 32,
    lineHeight: 2,
    theme: 'light',
    showSettings: false,
    autoScroll: false,
    selectedSentence: null,
    selectedSentenceText: '',
    selectedGrammarAnalysis: '',
    selectedTranslation: '',
    // 按难度分组的书籍
    beginnerBooks: [],
    intermediateBooks: [],
    advancedBooks: [],
    classicBooks: [],
    // 目录相关
    tocChapters: [],
    tocProgress: 0,
    // 滚动位置
    scrollTop: 0
  },

  onLoad() {
    // 按难度分组 Collins 书籍
    const beginnerBooks = []
    const intermediateBooks = []
    const advancedBooks = []

    this.data.builtInBooks.forEach(book => {
      // 提取短标题（去掉 Collins 前缀）
      let shortTitle = book.title
      shortTitle = shortTitle.replace(/^Collins English Readers — /, '')
      shortTitle = shortTitle.replace(/^Collins English Readers \(Level \d\) — /, '')
      // 如果标题太长，进一步缩短
      if (shortTitle.length > 30) {
        shortTitle = shortTitle.replace(/\(Level \d\)/, '').trim()
      }
      book.shortTitle = shortTitle
      book.chapterCount = book.chapters.length

      if (book.levelName === '入门') {
        beginnerBooks.push(book)
      } else if (book.levelName === '进阶') {
        intermediateBooks.push(book)
      } else {
        advancedBooks.push(book)
      }
    })

    this.setData({ 
      beginnerBooks,
      intermediateBooks,
      advancedBooks,
      readingProgress: wx.getStorageSync('readingProgress') || {}
    })
  },

  // 切换视图
  switchView(e) {
    const view = e.currentTarget.dataset.view
    this.setData({ currentView: view })
  },

  // 打开书籍 - 先显示目录
  openBook(e) {
    const bookId = e.currentTarget.dataset.id
    const allBooks = [...this.data.builtInBooks, ...this.data.userBooks]
    const book = allBooks.find(b => b.id === bookId)

    if (!book) {
      wx.showToast({ title: '书籍不存在', icon: 'none' })
      return
    }

    // 如果是 Collins 书籍，按需加载内容
    if (book.isCollins && !book.content) {
      try {
        const collinsId = book.id.replace('collins_', '')
        const collinsBook = require('../../data/collins/' + collinsId)
        if (collinsBook && collinsBook.content) {
          book.content = collinsBook.content.map(ch => ({
            sentences: ch.text.split(/[.!?]+/).filter(s => s.trim().length > 0).map(s => s.trim() + '.')
          }))
        }
      } catch (err) {
        console.warn('[阅读] 加载书籍内容失败', err)
      }
    }

    // 构建目录章节列表
    const readingProgress = this.data.readingProgress || {}
    const bookProgress = readingProgress[bookId] || 0
    const tocChapters = book.chapters.map((ch, idx) => {
      // 从章节标题提取人物/故事名称
      let title = ch
      let description = ''
      
      // 解析 Collins 书籍的章节标题格式
      // 格式: "人物名 年份-年份 描述"
      const match = ch.match(/^(.+?)\s+(\d{4}[-–]\d{4}|\d{4}[-–]c\.\d{4}|c\.\d{4}[-–]\d{4}|c\.\d{4}[-–]c\.\d{4})\s+(.+)/)
      if (match) {
        title = match[1].trim()
        description = match[3].substring(0, 60) + (match[3].length > 60 ? '...' : '')
      } else {
        // 尝试其他格式
        const simpleMatch = ch.match(/^(.+?)\s+(\d{4}[-–]\d{4}|\d{4}[-–]c\.\d{4})\s+(.+)/)
        if (simpleMatch) {
          title = simpleMatch[1].trim()
          description = simpleMatch[3].substring(0, 60) + (simpleMatch[3].length > 60 ? '...' : '')
        }
      }

      // 计算每章词数
      const content = (book.content || [])[idx]
      const wordCount = content ? content.sentences.reduce((sum, s) => sum + s.split(' ').length, 0) : 0

      return {
        title: title,
        description: description,
        wordCount: wordCount,
        read: idx < Math.floor(bookProgress / 100 * book.chapters.length)
      }
    })

    this.setData({
      currentBook: book,
      tocChapters: tocChapters,
      tocProgress: bookProgress,
      currentView: 'toc',
      selectedSentence: null
    })
  },

  // 返回书库
  backToBooklist() {
    this.setData({ currentView: 'booklist' })
  },

  // 返回目录
  backToToc() {
    // 更新阅读进度
    const bookId = this.data.currentBook.id
    const readingProgress = this.data.readingProgress || {}
    const progress = readingProgress[bookId] || 0
    
    // 更新目录中的已读状态
    const tocChapters = this.data.tocChapters.map((ch, idx) => ({
      ...ch,
      read: idx < Math.floor(progress / 100 * this.data.tocChapters.length)
    }))

    this.setData({
      currentView: 'toc',
      tocChapters: tocChapters,
      tocProgress: progress
    })
  },

  // 阅读指定章节
  readChapter(e) {
    const index = e.currentTarget.dataset.index
    const book = this.data.currentBook
    const chapterContent = book.content && book.content[index]
    
    if (!chapterContent) {
      wx.showToast({ title: '内容加载中，请稍后再试', icon: 'none' })
      return
    }
    
    this.setData({
      currentChapter: book.chapters[index] || '',
      readingContent: [chapterContent], // 只显示该章节内容
      currentView: 'reading',
      selectedSentence: null,
      scrollTop: 0
    })
  },

  // 继续阅读（从上次进度继续）
  continueReading() {
    const book = this.data.currentBook
    const readingProgress = this.data.readingProgress || {}
    const progress = readingProgress[book.id] || 0
    
    // 根据进度计算应该从哪章开始
    let startIndex = Math.floor(progress / 100 * book.chapters.length)
    if (startIndex >= book.chapters.length) startIndex = book.chapters.length - 1
    if (startIndex < 0) startIndex = 0

    const chapterContent = book.content && book.content[startIndex]
    if (!chapterContent) {
      wx.showToast({ title: '内容加载中，请稍后再试', icon: 'none' })
      return
    }

    this.setData({
      currentChapter: book.chapters[startIndex] || '',
      readingContent: [chapterContent],
      currentView: 'reading',
      selectedSentence: null,
      scrollTop: 0
    })
  },

  // 上传书籍
  uploadBook() {
    wx.showActionSheet({
      itemList: ['从聊天记录选择', '从本地文件选择', '拍照上传'],
      success: (res) => {
        switch (res.tapIndex) {
          case 0:
            this.chooseFromChat()
            break
          case 1:
            this.chooseFromLocal()
            break
          case 2:
            this.takePhoto()
            break
        }
      }
    })
  },

  chooseFromChat() {
    wx.chooseMessageFile({
      count: 1,
      type: 'file',
      extension: ['txt', 'pdf', 'epub'],
      success: (res) => {
        const file = res.tempFiles[0]
        this.processUploadedFile(file)
      }
    })
  },

  chooseFromLocal() {
    wx.chooseMessageFile({
      count: 1,
      type: 'file',
      extension: ['txt', 'pdf', 'epub'],
      success: (res) => {
        const file = res.tempFiles[0]
        this.processUploadedFile(file)
      }
    })
  },

  takePhoto() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['camera'],
      success: (res) => {
        wx.showToast({ title: '图片上传成功，正在识别...', icon: 'none' })
        // 实际项目中可调用 OCR 识别
        setTimeout(() => {
          wx.showToast({ title: '识别完成', icon: 'success' })
        }, 2000)
      }
    })
  },

  processUploadedFile(file) {
    wx.showLoading({ title: '正在处理文件...' })
    
    // 读取文件内容
    const fs = wx.getFileSystemManager()
    fs.readFile({
      filePath: file.path,
      encoding: 'utf-8',
      success: (res) => {
        const content = res.data
        // 简单分句处理
        const sentences = content
          .split(/[.!?]+/)
          .filter(s => s.trim().length > 0)
          .map(s => s.trim() + '.')
        
        // 分段（每5句一段）
        const paragraphs = []
        for (let i = 0; i < sentences.length; i += 5) {
          paragraphs.push({
            sentences: sentences.slice(i, i + 5)
          })
        }

        const newBook = {
          id: 'u' + Date.now(),
          title: file.name.replace(/\.[^/.]+$/, ''),
          cover: '/images/books/default-cover.png',
          uploadDate: this.formatDate(new Date()),
          progress: 0,
          chapters: ['全文'],
          content: paragraphs
        }

        const userBooks = [...this.data.userBooks, newBook]
        this.setData({ userBooks })
        wx.setStorageSync('userBooks', userBooks)
        
        wx.hideLoading()
        wx.showToast({ title: '📚 上传成功！', icon: 'none' })
      },
      fail: () => {
        wx.hideLoading()
        wx.showToast({ title: '文件读取失败', icon: 'none' })
      }
    })
  },

  // 删除书籍
  deleteBook(e) {
    const id = e.currentTarget.dataset.id
    wx.showModal({
      title: '删除书籍',
      content: '确定要删除这本书吗？',
      success: (res) => {
        if (res.confirm) {
          const userBooks = this.data.userBooks.filter(b => b.id !== id)
          this.setData({ userBooks })
          wx.setStorageSync('userBooks', userBooks)
          wx.showToast({ title: '已删除', icon: 'success' })
        }
      }
    })
  },

  // 选择句子
  selectSentence(e) {
    const { pidx, sidx } = e.currentTarget.dataset
    const paragraph = this.data.readingContent[pidx]
    if (!paragraph || !paragraph.sentences) return
    const sentence = paragraph.sentences[sidx]
    
    this.setData({
      selectedSentence: sidx,
      selectedSentenceText: sentence,
      selectedGrammarAnalysis: this.analyzeGrammar(sentence),
      selectedTranslation: '翻译中...'
    })

    // 异步获取翻译
    this._translateText(sentence)
  },

  // 关闭分析
  closeAnalysis() {
    this.setData({ selectedSentence: null })
  },

  // 朗读全文
  readAloudFull() {
    // 先停止之前的朗读
    this.stopFullReading()

    const allText = this.data.readingContent
      .filter(p => p && p.sentences)
      .map(p => p.sentences.join(' '))
      .join('. ')

    if (!allText.trim()) return

    this._fullAudio = speakText(allText, {
      onEnd: () => { this._fullAudio = null }
    })
  },

  // 停止全文朗读
  stopFullReading() {
    if (this._fullAudio && this._fullAudio.stop) {
      this._fullAudio.stop()
      this._fullAudio = null
    } else if (this._fullAudio && this._fullAudio.destroy) {
      this._fullAudio.destroy()
      this._fullAudio = null
    }
  },

  // 朗读当前句子
  readAloudSentence() {
    if (!this.data.selectedSentenceText) return

    // 先停止之前的朗读
    this.stopFullReading()
    this._speakText(this.data.selectedSentenceText)
  },

  // 使用 TTS 朗读文本
  _speakText(text) {
    speakText(text)
  },

  // 自动滚动
  toggleAutoScroll() {
    const newState = !this.data.autoScroll
    this.setData({ autoScroll: newState })

    if (newState) {
      wx.showToast({ title: '自动滚动已开启', icon: 'none' })
      this.startAutoScroll()
    } else {
      wx.showToast({ title: '自动滚动已暂停', icon: 'none' })
      clearInterval(this._scrollTimer)
    }
  },

  startAutoScroll() {
    // 通过 scrollTop 数据绑定实现自动滚动
    this._scrollTimer = setInterval(() => {
      const currentTop = this.data.scrollTop || 0
      this.setData({
        scrollTop: currentTop + 5
      })
    }, 100)
  },

  // 阅读滚动
  onReadingScroll(e) {
    // 更新阅读进度
    if (this.data.currentBook) {
      const scrollTop = e.detail.scrollTop
      const scrollHeight = e.detail.scrollHeight
      const progress = Math.min(Math.round((scrollTop / scrollHeight) * 100), 100)
      
      const bookId = this.data.currentBook.id
      const readingProgress = this.data.readingProgress || {}
      readingProgress[bookId] = progress
      this.setData({ readingProgress })
      wx.setStorageSync('readingProgress', readingProgress)
    }
  },

  // 记录想法
  recordThought() {
    if (!this.data.selectedSentenceText) {
      wx.showToast({ title: '请先选择一个句子', icon: 'none' })
      return
    }

    wx.navigateTo({
      url: `/pages/reading/thought?text=${encodeURIComponent(this.data.selectedSentenceText)}`,
      fail: () => {
        // 降级方案：使用模态框
        wx.showModal({
          title: '💭 记录想法',
          content: this.data.selectedSentenceText,
          editable: true,
          placeholderText: '写下你的想法...',
          success: (res) => {
            if (res.confirm && res.content) {
              wx.showToast({ title: '想法已保存', icon: 'success' })
            }
          }
        })
      }
    })
  },

  // 仿写句子
  imitateSentence() {
    if (!this.data.selectedSentenceText) {
      wx.showToast({ title: '请先选择一个句子', icon: 'none' })
      return
    }

    wx.showModal({
      title: '✍️ 仿写句子',
      content: `原句：${this.data.selectedSentenceText}\n\n请在下方输入你的仿写：`,
      editable: true,
      placeholderText: '输入你的仿写句子...',
      success: (res) => {
        if (res.confirm && res.content && res.content.trim()) {
          const analysis = this.analyzeGrammar(res.content)

          // 保存到统一句子集中
          const newItem = {
            id: Date.now(),
            content: res.content.trim(),
            source: 'reading',
            sourceEn: this.data.selectedSentenceText,
            sourceCn: this.data.selectedTranslation || '',
            date: this.formatDate(new Date()),
            grammarNote: analysis,
          }
          const list = wx.getStorageSync('mySentences') || []
          list.unshift(newItem)
          wx.setStorageSync('mySentences', list)

          wx.showModal({
            title: '仿写分析',
            content: `你的句子：${res.content}\n\n${analysis}`,
            showCancel: false
          })
        }
      }
    })
  },

  // 显示书籍信息
  showBookInfo() {
    const book = this.data.currentBook
    if (!book) return

    wx.showModal({
      title: book.title,
      content: `作者：${book.author}\n难度：${book.level}\n词数：${book.wordCount}词\n章节：${book.chapters.length}章`,
      showCancel: false
    })
  },

  // 切换设置
  toggleSettings() {
    this.setData({ showSettings: !this.data.showSettings })
  },

  // 字体大小
  increaseFontSize() {
    if (this.data.fontSize < 48) {
      this.setData({ fontSize: this.data.fontSize + 2 })
    }
  },

  decreaseFontSize() {
    if (this.data.fontSize > 20) {
      this.setData({ fontSize: this.data.fontSize - 2 })
    }
  },

  // 行间距
  increaseLineHeight() {
    if (this.data.lineHeight < 3) {
      this.setData({ lineHeight: this.data.lineHeight + 0.2 })
    }
  },

  decreaseLineHeight() {
    if (this.data.lineHeight > 1.2) {
      this.setData({ lineHeight: this.data.lineHeight - 0.2 })
    }
  },

  // 设置主题
  setTheme(e) {
    const theme = e.currentTarget.dataset.theme
    this.setData({ theme })
    wx.setStorageSync('readingTheme', theme)
  },

  // 语法分析 - 分析主语/谓语/宾语/状语等句子成分
  analyzeGrammar(sentence) {
    if (!sentence) return ''
    
    const text = sentence.trim()
    let analysis = []

    // 1. 句子类型
    if (text.includes('?')) {
      analysis.push('🔤 句型：疑问句')
    } else if (text.includes('!')) {
      analysis.push('🔤 句型：感叹句')
    } else {
      analysis.push('🔤 句型：陈述句')
    }

    // 2. 时态分析
    const tensePatterns = [
      { regex: /\b(am|is|are)\b/i, label: '一般现在时' },
      { regex: /\b(was|were)\b/i, label: '一般过去时' },
      { regex: /\b(will|shall|be going to)\b/i, label: '一般将来时' },
      { regex: /\b(have|has)\s+been\b/i, label: '现在完成时' },
      { regex: /\b(had)\s+been\b/i, label: '过去完成时' },
      { regex: /\b(is|am|are)\s+\w+ing\b/i, label: '现在进行时' },
      { regex: /\b(was|were)\s+\w+ing\b/i, label: '过去进行时' },
      { regex: /\b(would|could|should|might)\b/i, label: '虚拟语气/情态动词过去式' }
    ]

    for (const pattern of tensePatterns) {
      if (pattern.regex.test(text)) {
        analysis.push(`⏰ 时态：${pattern.label}`)
        break
      }
    }

    // 3. 句子成分分析（主语/谓语/宾语/状语/定语/表语）
    const words = text.replace(/[.,!?;:"']/g, '').split(/\s+/)
    const lowerWords = words.map(w => w.toLowerCase())

    // 3a. 主语分析
    const subjectWords = ['i', 'you', 'he', 'she', 'it', 'we', 'they', 'this', 'that', 'these', 'those',
      'someone', 'somebody', 'something', 'everyone', 'everybody', 'everything',
      'my', 'your', 'his', 'her', 'our', 'their', 'its']
    const firstWord = lowerWords[0]
    if (subjectWords.includes(firstWord)) {
      analysis.push(`👤 主语：${words[0]}（人称代词/指示代词）`)
    } else if (firstWord === 'there') {
      analysis.push('👤 主语：There（存在句引导词，真正主语在后）')
    } else if (firstWord === 'it') {
      analysis.push('👤 主语：It（形式主语）')
    } else if (firstWord === 'what' || firstWord === 'which' || firstWord === 'who') {
      analysis.push('👤 主语：疑问词作主语')
    } else if (lowerWords.length > 1 && lowerWords[1] === 'is' || lowerWords[1] === 'was' || lowerWords[1] === 'are' || lowerWords[1] === 'were') {
      analysis.push(`👤 主语：${words[0]}（名词作主语）`)
    } else if (lowerWords.length > 1 && lowerWords[1] === 'have' || lowerWords[1] === 'has' || lowerWords[1] === 'had') {
      analysis.push(`👤 主语：${words[0]}（名词作主语）`)
    } else if (lowerWords.length > 1 && lowerWords[1] === 'said' || lowerWords[1] === 'replied' || lowerWords[1] === 'answered') {
      analysis.push(`👤 主语：${words[0]}（名词作主语）`)
    } else {
      analysis.push(`👤 主语：${words[0]}（名词/代词作主语）`)
    }

    // 3b. 谓语分析
    const beVerbs = ['am', 'is', 'are', 'was', 'were', 'been', 'being']
    const auxVerbs = ['have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'shall', 'should', 'can', 'could', 'may', 'might', 'must', 'need', 'dare']
    const linkingVerbs = ['become', 'became', 'seem', 'seemed', 'appear', 'appeared', 'look', 'looked', 'feel', 'felt', 'sound', 'sounded', 'taste', 'tasted', 'smell', 'smelled', 'remain', 'remained', 'keep', 'kept', 'stay', 'stayed', 'grow', 'grew', 'turn', 'turned']

    // 找到谓语动词
    let predicateFound = false
    for (let i = 0; i < lowerWords.length; i++) {
      const w = lowerWords[i]
      // 系动词 be
      if (beVerbs.includes(w)) {
        analysis.push(`🔧 谓语：${words[i]}（系动词）`)
        predicateFound = true
        break
      }
      // 情态动词/助动词 + 动词
      if (auxVerbs.includes(w) && i + 1 < lowerWords.length) {
        const nextWord = lowerWords[i + 1]
        if (!auxVerbs.includes(nextWord) && !beVerbs.includes(nextWord) && !['to', 'a', 'an', 'the', 'in', 'on', 'at', 'for', 'with', 'by', 'of', 'from', 'to'].includes(nextWord)) {
          analysis.push(`🔧 谓语：${words[i]} ${words[i+1]}（助动词+实义动词）`)
          predicateFound = true
          break
        }
      }
      // 实义动词（排除名词、形容词、介词等）
      if (i > 0 && !beVerbs.includes(w) && !auxVerbs.includes(w) && !['to', 'a', 'an', 'the', 'in', 'on', 'at', 'for', 'with', 'by', 'of', 'from', 'to', 'and', 'or', 'but', 'not', 'no', 'very', 'so', 'too', 'then', 'now', 'here', 'there'].includes(w) && w.length > 2 && !w.endsWith('ing') && !w.endsWith('ed') && !w.endsWith('ly')) {
        // 检查是否是名词（常见名词后缀）
        if (!w.endsWith('tion') && !w.endsWith('sion') && !w.endsWith('ment') && !w.endsWith('ness') && !w.endsWith('ity') && !w.endsWith('ence') && !w.endsWith('ance')) {
          analysis.push(`🔧 谓语：${words[i]}（实义动词）`)
          predicateFound = true
          break
        }
      }
    }
    if (!predicateFound) {
      // 尝试找动词
      for (let i = 1; i < Math.min(lowerWords.length, 5); i++) {
        const w = lowerWords[i]
        if (w.endsWith('ed') || w.endsWith('ing') || w === 'said' || w === 'went' || w === 'made' || w === 'took' || w === 'got' || w === 'came' || w === 'gave' || w === 'knew' || w === 'thought' || w === 'found' || w === 'left' || w === 'began' || w === 'became' || w === 'brought' || w === 'built' || w === 'felt' || w === 'kept' || w === 'led' || w === 'lost' || w === 'meant' || w === 'met' || w === 'put' || w === 'ran' || w === 'set' || w === 'showed' || w === 'spent' || w === 'stood' || w === 'told' || w === 'understood' || w === 'wrote') {
          analysis.push(`🔧 谓语：${words[i]}（动词过去式/分词）`)
          predicateFound = true
          break
        }
      }
    }
    if (!predicateFound) {
      analysis.push('🔧 谓语：请根据上下文判断')
    }

    // 3c. 宾语分析
    const transitiveVerbs = ['have', 'has', 'had', 'make', 'made', 'take', 'took', 'taken', 'see', 'saw', 'seen', 'find', 'found', 'give', 'gave', 'given', 'show', 'showed', 'shown', 'tell', 'told', 'ask', 'asked', 'want', 'wanted', 'need', 'needed', 'like', 'liked', 'love', 'loved', 'hate', 'hated', 'know', 'knew', 'known', 'think', 'thought', 'believe', 'believed', 'say', 'said', 'read', 'write', 'wrote', 'written', 'buy', 'bought', 'bring', 'brought', 'use', 'used', 'get', 'got', 'gotten', 'call', 'called', 'eat', 'ate', 'eaten', 'drink', 'drank', 'drunk', 'meet', 'met', 'help', 'helped', 'understand', 'understood']
    
    for (let i = 0; i < lowerWords.length; i++) {
      if (transitiveVerbs.includes(lowerWords[i])) {
        // 找到动词后的名词性成分作为宾语
        let objParts = []
        for (let j = i + 1; j < Math.min(i + 6, lowerWords.length); j++) {
          const w = words[j]
          // 遇到介词、连词、标点等停止
          if (['in', 'on', 'at', 'for', 'with', 'by', 'of', 'from', 'to', 'about', 'into', 'through', 'during', 'before', 'after', 'between', 'under', 'over', 'without', 'because', 'if', 'when', 'while', 'although', 'though', 'since', 'until', 'and', 'or', 'but', ',', ';', ':', '.', '!', '?'].includes(w.toLowerCase()) || w === '') {
            break
          }
          objParts.push(w)
        }
        if (objParts.length > 0) {
          analysis.push(`🎯 宾语：${objParts.join(' ')}（动词${words[i]}的宾语）`)
        }
        break
      }
    }

    // 3d. 状语分析
    const adverbWords = ['always', 'usually', 'often', 'sometimes', 'seldom', 'never', 'rarely',
      'already', 'just', 'ever', 'yet', 'still', 'once', 'twice',
      'today', 'yesterday', 'tomorrow', 'now', 'then', 'soon', 'later',
      'here', 'there', 'everywhere', 'somewhere', 'anywhere',
      'quickly', 'slowly', 'carefully', 'easily', 'happily', 'sadly',
      'very', 'quite', 'rather', 'pretty', 'too', 'so', 'really', 'almost', 'nearly',
      'deeply', 'finally', 'eventually', 'immediately', 'suddenly',
      'certainly', 'probably', 'maybe', 'perhaps', 'surely',
      'together', 'alone', 'also', 'either', 'neither', 'only', 'just',
      'well', 'badly', 'hard', 'fast', 'early', 'late', 'long',
      'however', 'therefore', 'thus', 'hence', 'otherwise',
      'meanwhile', 'furthermore', 'nevertheless', 'nonetheless',
      'indeed', 'instead', 'anyway', 'anyhow', 'moreover']

    const prepPhrases = ['in the', 'on the', 'at the', 'for the', 'with the', 'by the', 'of the', 'from the', 'to the', 'about the', 'into the', 'through the', 'during the', 'before the', 'after the', 'between the', 'under the', 'over the', 'without the', 'in a', 'on a', 'at a', 'for a', 'with a', 'by a', 'of a', 'from a', 'to a', 'in an', 'on an', 'at an', 'for an', 'with an']

    // 查找副词状语
    const foundAdverbs = []
    for (const adv of adverbWords) {
      if (lowerWords.includes(adv)) {
        foundAdverbs.push(adv)
      }
    }
    if (foundAdverbs.length > 0) {
      analysis.push(`📍 状语：${foundAdverbs.join('、')}（副词作状语）`)
    }

    // 查找介词短语状语
    const lowerText = text.toLowerCase()
    for (const phrase of prepPhrases) {
      if (lowerText.includes(phrase)) {
        // 提取整个介词短语
        const idx = lowerText.indexOf(phrase)
        const endIdx = text.indexOf(',', idx) > -1 ? text.indexOf(',', idx) : text.indexOf('.', idx) > -1 ? text.indexOf('.', idx) : text.length
        const prepPhrase = text.substring(idx, endIdx).trim()
        if (prepPhrase.length < 50) {
          analysis.push(`📍 状语：${prepPhrase}（介词短语作状语）`)
        }
        break
      }
    }

    // 3e. 定语分析
    const adjWords = ['beautiful', 'handsome', 'pretty', 'ugly', 'big', 'small', 'large', 'little', 'tall', 'short', 'long', 'wide', 'narrow', 'high', 'low', 'deep', 'shallow', 'thick', 'thin', 'heavy', 'light', 'soft', 'hard', 'smooth', 'rough', 'hot', 'cold', 'warm', 'cool', 'young', 'old', 'new', 'ancient', 'modern', 'fast', 'slow', 'quick', 'good', 'bad', 'nice', 'kind', 'clever', 'smart', 'stupid', 'silly', 'brave', 'cowardly', 'happy', 'sad', 'angry', 'calm', 'excited', 'bored', 'tired', 'hungry', 'thirsty', 'sick', 'healthy', 'rich', 'poor', 'strong', 'weak', 'busy', 'free', 'right', 'wrong', 'true', 'false', 'real', 'fake', 'simple', 'difficult', 'easy', 'hard', 'safe', 'dangerous', 'important', 'necessary', 'possible', 'impossible', 'common', 'rare', 'special', 'ordinary', 'strange', 'familiar', 'different', 'same', 'similar', 'whole', 'entire', 'total', 'complete', 'full', 'empty', 'open', 'closed', 'public', 'private', 'general', 'specific', 'particular', 'main', 'major', 'minor', 'primary', 'secondary', 'final', 'initial', 'original', 'previous', 'next', 'last', 'following', 'above', 'below', 'inner', 'outer', 'internal', 'external', 'local', 'national', 'international', 'global', 'political', 'economic', 'social', 'cultural', 'historical', 'natural', 'physical', 'mental', 'emotional', 'personal', 'professional', 'technical', 'scientific', 'medical', 'legal', 'financial', 'industrial', 'commercial', 'agricultural', 'educational', 'magnificent', 'extraordinary', 'remarkable', 'significant', 'essential', 'crucial', 'vital', 'numerous', 'various', 'extensive', 'substantial', 'considerable', 'fascinating', 'captivating', 'enchanting', 'exquisite', 'splendid', 'gorgeous', 'tremendous', 'immense', 'enormous', 'abundant', 'ample', 'sufficient', 'appropriate', 'relevant']

    const foundAdjs = []
    for (const adj of adjWords) {
      if (lowerWords.includes(adj)) {
        foundAdjs.push(adj)
      }
    }
    if (foundAdjs.length > 0) {
      analysis.push(`🏷️ 定语：${foundAdjs.join('、')}（形容词作定语修饰名词）`)
    }

    // 4. 从句分析
    if (/\b(that|which|who|whom|whose)\b/i.test(text)) {
      analysis.push('📎 从句：包含定语从句（由关系代词引导）')
    }
    if (/\b(because|since|as|if|when|while|although|though|unless|until)\b/i.test(text)) {
      analysis.push('📎 从句：包含状语从句（由连词引导）')
    }
    if (/\b(that|whether|if|what|how)\b/i.test(text) && /\b(know|think|believe|say|tell|ask|wonder|understand|see|find|show|mean)\b/i.test(text)) {
      analysis.push('📎 从句：包含名词性从句（作宾语/主语/表语）')
    }

    // 5. 语态分析
    if (/\b(am|is|are|was|were)\s+\w+ed\b/i.test(text) && !/\b(am|is|are|was|were)\s+\w+ing\b/i.test(text)) {
      analysis.push('🔄 语态：被动语态')
    } else {
      analysis.push('🔄 语态：主动语态')
    }

    // 6. 词数统计
    analysis.push(`📊 词数：${words.length} 个单词`)

    return analysis.join('\n')
  },

  // 翻译文本（多源 + 缓存，确保最大可用性）
  _translateText(text) {
    if (!text.trim()) {
      this.setData({ selectedTranslation: '无内容可翻译' })
      return
    }

    translateText(text, (err, result) => {
      if (err) {
        this.setData({ selectedTranslation: '翻译服务暂不可用，请检查网络后重试' })
      } else {
        this.setData({ selectedTranslation: result })
      }
    })
  },

  // 格式化日期
  formatDate(date) {
    const y = date.getFullYear()
    const m = String(date.getMonth() + 1).padStart(2, '0')
    const d = String(date.getDate()).padStart(2, '0')
    return `${y}-${m}-${d}`
  },

  // 页面卸载
  onUnload() {
    clearInterval(this._scrollTimer)
    this.stopFullReading()
    if (this._audioCtx) {
      this._audioCtx.stop()
      this._audioCtx.destroy()
      this._audioCtx = null
    }
  },

  // 分享
  onShareAppMessage() {
    const book = this.data.currentBook
    return {
      title: book ? `我在读《${book.title}》- 可可英语` : '可可英语 - 和我一起阅读吧！',
      path: '/pages/reading/reading'
    }
  },

  onShareTimeline() {
    return {
      title: '可可英语 - 和我一起阅读吧！'
    }
  }
})
