// 可可英语 - 造句页面逻辑
const app = getApp()

// 引入句子数据
const { listenSentences } = require('../../data/listen_sentences')
const { speakText } = require('../../utils/util.js')

Page({
  data: {
    currentMode: 'progressive',
    
    // 渐进式造句
    currentSentence: null,
    progressiveSteps: [],
    stepResults: [],
    
    // 引导造句（替换练习）
    guidedSentence: null,
    guidedInput: '',
    replaceableWords: [],
    selectedWord: null,
    showReplaceOptions: false,
    replaceOptions: [],
    
    // 我的句子集
    mySentences: [],
    
    // 提示弹窗
    showHint: false,
    hintContent: '',
  },

  onLoad() {
    // 加载本地存储的句子集
    const saved = wx.getStorageSync('mySentences')
    if (saved) {
      this.setData({ mySentences: saved })
    }

    // 初始化两个模式
    this.newProgressiveSentence()
    this.newGuidedSentence()
  },

  onShow() {
    // 每次显示页面时刷新句子集（可能从其他页面新增了句子）
    const saved = wx.getStorageSync('mySentences')
    if (saved) {
      this.setData({ mySentences: saved })
    }
  },

  // ==================== 模式切换 ====================
  switchMode(e) {
    const mode = e.currentTarget.dataset.mode
    if (mode !== this.data.currentMode) {
      // 切换模式前，保存当前未保存的内容
      if (this.data.currentMode === 'progressive') {
        const completedSteps = this.data.stepResults.filter(r => r.status === 'completed')
        if (completedSteps.length > 0) {
          const lastCompleted = this.data.stepResults.map((r, i) => ({ ...r, idx: i }))
            .filter(r => r.status === 'completed')
            .pop()
          if (lastCompleted && lastCompleted.userInput && lastCompleted.userInput.trim()) {
            this.saveToMySentences(lastCompleted.userInput.trim(), 'progressive')
          }
        }
      } else if (this.data.currentMode === 'guided') {
        const { guidedInput, guidedSentence } = this.data
        if (guidedInput.trim() && guidedInput !== guidedSentence.english && /[a-zA-Z]/.test(guidedInput)) {
          this.saveToMySentences(guidedInput.trim(), 'guided')
        }
      }

      this.setData({ currentMode: mode })
      wx.vibrateShort({ type: 'light' })
    }
  },

  // ==================== 渐进式造句 ====================
  newProgressiveSentence() {
    // 从 300 句里随机选一句
    const sentences = listenSentences
    const idx = Math.floor(Math.random() * sentences.length)
    const sentence = sentences[idx]
    
    // 生成渐进步骤
    const steps = this.generateProgressiveSteps(sentence.english)
    
    this.setData({
      currentSentence: sentence,
      progressiveSteps: steps,
      stepResults: steps.map(() => ({ status: 'pending', userInput: '' })),
    })
  },

  generateProgressiveSteps(fullSentence) {
    // 把完整句子拆成 4 个渐进版本
    const words = fullSentence.split(/\s+/)
    
    // 提取核心主谓宾（简化版：取前几个词作为基础句）
    let baseWords = []
    let stepSentences = []
    
    // 策略：按句子长度分 4 段
    const len = words.length
    if (len <= 6) {
      // 短句：直接分 2-3 步
      const mid1 = Math.ceil(len * 0.4)
      const mid2 = Math.ceil(len * 0.7)
      stepSentences = [
        words.slice(0, mid1).join(' ') + '...',
        words.slice(0, mid2).join(' ') + '...',
        fullSentence,
      ]
    } else {
      // 长句：分 4 步
      const parts = [0.3, 0.55, 0.75, 1.0]
      stepSentences = parts.map((p, i) => {
        const count = Math.ceil(len * p)
        const text = words.slice(0, count).join(' ')
        return i < parts.length - 1 ? text + '...' : text
      })
    }
    
    const hints = [
      '先写出句子的主干（主语 + 谓语 + 宾语）',
      '试着加入形容词或副词，让句子更生动',
      '加入时间、地点或方式状语',
      '加入从句或更多细节，完成完整句子',
    ]
    
    return stepSentences.map((s, i) => ({
      target: s,
      hint: hints[i] || '继续完善你的句子',
      example: s.replace('...', ''),
    }))
  },

  onStepInput(e) {
    const index = e.currentTarget.dataset.index
    const value = e.detail.value
    const key = `stepResults[${index}].userInput`
    this.setData({ [key]: value })
  },

  checkStep(e) {
    const index = e.currentTarget.dataset.index
    const step = this.data.progressiveSteps[index]
    const input = this.data.stepResults[index].userInput.trim()
    
    if (!input) {
      wx.showToast({ title: '请先输入', icon: 'none' })
      return
    }
    
    // 简单检查：是否包含英文
    if (!/[a-zA-Z]/.test(input)) {
      wx.showToast({ title: '请使用英文哦~', icon: 'none' })
      return
    }
    
    // 标记完成
    const key = `stepResults[${index}].status`
    this.setData({ [key]: 'completed' })
    
    wx.showToast({ title: '✅ 太棒了！', icon: 'none', duration: 1000 })
  },

  showStepHint(e) {
    const index = e.currentTarget.dataset.index
    const step = this.data.progressiveSteps[index]
    this.setData({
      showHint: true,
      hintContent: `💡 ${step.hint}\n\n参考：${step.example}`,
    })
  },

  closeHint() {
    this.setData({ showHint: false, hintContent: '' })
  },

  nextProgressiveSentence() {
    // 如果有任何完成的步骤，保存最后一个完成的步骤内容
    const completedSteps = this.data.stepResults.filter(r => r.status === 'completed')
    if (completedSteps.length > 0) {
      const lastCompleted = this.data.stepResults.map((r, i) => ({ ...r, idx: i }))
        .filter(r => r.status === 'completed')
        .pop()
      if (lastCompleted && lastCompleted.userInput && lastCompleted.userInput.trim()) {
        this.saveToMySentences(lastCompleted.userInput.trim(), 'progressive')
      }
    }

    this.newProgressiveSentence()
    wx.showToast({ title: '下一题', icon: 'none' })
  },

  // ==================== 引导造句（替换练习） ====================
  newGuidedSentence() {
    const sentences = listenSentences
    const idx = Math.floor(Math.random() * sentences.length)
    const sentence = sentences[idx]
    
    // 找出可替换的词
    const words = sentence.english.split(/\s+/)
    const replaceable = this.findReplaceableWords(words)
    
    this.setData({
      guidedSentence: sentence,
      guidedInput: sentence.english,
      replaceableWords: replaceable,
      selectedWord: null,
      showReplaceOptions: false,
      replaceOptions: [],
    })
  },

  findReplaceableWords(words) {
    // 找出适合替换的词（动词、名词、形容词）
    const commonWords = new Set(['the', 'a', 'an', 'is', 'are', 'was', 'were', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'can', 'could', 'may', 'might', 'shall', 'should', 'to', 'of', 'in', 'on', 'at', 'for', 'with', 'by', 'from', 'and', 'or', 'but', 'not', 'this', 'that', 'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'my', 'your', 'his', 'her', 'its', 'our', 'their', 'me', 'him', 'us', 'them'])
    
    return words.map((word, index) => {
      const clean = word.replace(/[^a-zA-Z]/g, '')
      const isReplaceable = clean.length > 2 && !commonWords.has(clean.toLowerCase())
      return {
        word: word,
        index: index,
        replaceable: isReplaceable,
        clean: clean,
      }
    })
  },

  selectReplaceWord(e) {
    const index = e.currentTarget.dataset.index
    const wordInfo = this.data.replaceableWords[index]
    
    if (!wordInfo.replaceable) return
    
    // 生成替换建议
    const suggestions = this.getReplaceSuggestions(wordInfo.clean)
    
    this.setData({
      selectedWord: index,
      showReplaceOptions: true,
      replaceOptions: suggestions,
    })
  },

  getReplaceSuggestions(word) {
    // 简单的替换建议
    const lower = word.toLowerCase()
    const suggestions = {
      'like': ['enjoy', 'love', 'prefer', 'appreciate'],
      'good': ['great', 'wonderful', 'excellent', 'fantastic'],
      'big': ['large', 'huge', 'enormous', 'massive'],
      'small': ['tiny', 'little', 'miniature', 'compact'],
      'beautiful': ['pretty', 'gorgeous', 'lovely', 'attractive'],
      'important': ['significant', 'crucial', 'essential', 'vital'],
      'interesting': ['fascinating', 'engaging', 'captivating', 'intriguing'],
      'happy': ['glad', 'pleased', 'delighted', 'cheerful'],
      'sad': ['unhappy', 'sorrowful', 'gloomy', 'melancholy'],
      'quickly': ['rapidly', 'swiftly', 'fast', 'hurriedly'],
      'slowly': ['gradually', 'leisurely', 'unhurriedly', 'gently'],
      'very': ['extremely', 'quite', 'really', 'highly'],
      'think': ['believe', 'consider', 'suppose', 'reckon'],
      'want': ['desire', 'wish', 'hope', 'would like'],
      'need': ['require', 'demand', 'must have'],
      'make': ['create', 'produce', 'build', 'construct'],
      'use': ['utilize', 'employ', 'apply'],
      'help': ['assist', 'aid', 'support'],
      'change': ['alter', 'modify', 'transform', 'adjust'],
      'start': ['begin', 'commence', 'initiate', 'launch'],
      'finish': ['complete', 'end', 'conclude', 'accomplish'],
      'try': ['attempt', 'endeavor', 'strive'],
      'give': ['provide', 'offer', 'supply', 'present'],
      'take': ['grab', 'seize', 'obtain', 'acquire'],
      'get': ['receive', 'obtain', 'acquire', 'gain'],
      'find': ['discover', 'locate', 'uncover', 'detect'],
      'tell': ['inform', 'notify', 'advise', 'relate'],
      'show': ['display', 'demonstrate', 'exhibit', 'reveal'],
      'know': ['understand', 'comprehend', 'realize'],
      'see': ['observe', 'notice', 'spot', 'witness'],
      'say': ['speak', 'utter', 'express', 'state'],
      'go': ['proceed', 'travel', 'move', 'advance'],
      'come': ['arrive', 'approach', 'reach'],
      'look': ['gaze', 'stare', 'glance', 'view'],
      'new': ['fresh', 'novel', 'modern', 'recent'],
      'old': ['ancient', 'aged', 'elderly', 'vintage'],
      'hard': ['difficult', 'challenging', 'tough', 'arduous'],
      'easy': ['simple', 'effortless', 'straightforward'],
      'rich': ['wealthy', 'affluent', 'prosperous'],
      'poor': ['needy', 'impoverished', 'destitute'],
      'strong': ['powerful', 'robust', 'sturdy', 'mighty'],
      'weak': ['feeble', 'fragile', 'delicate', 'frail'],
      'fast': ['quick', 'rapid', 'swift', 'speedy'],
      'late': ['tardy', 'overdue', 'delayed', 'belated'],
      'near': ['close', 'nearby', 'adjacent', 'neighboring'],
      'far': ['distant', 'remote', 'faraway'],
      'always': ['constantly', 'continually', 'perpetually'],
      'never': ['not ever', 'at no time'],
      'often': ['frequently', 'regularly', 'commonly'],
      'maybe': ['perhaps', 'possibly', 'probably'],
      'also': ['too', 'as well', 'additionally', 'furthermore'],
      'just': ['only', 'simply', 'merely'],
      'still': ['yet', 'even now'],
      'already': ['by now', 'so far'],
      'again': ['once more', 'another time', 'anew'],
      'then': ['next', 'afterward', 'subsequently'],
      'now': ['currently', 'at present', 'presently'],
      'here': ['in this place', 'at this location'],
      'there': ['in that place', 'at that location'],
      'very': ['extremely', 'immensely', 'exceedingly'],
      'really': ['truly', 'genuinely', 'actually'],
      'quite': ['fairly', 'rather', 'somewhat'],
      'much': ['a lot', 'greatly', 'considerably'],
      'many': ['numerous', 'countless', 'abundant'],
      'some': ['several', 'a few', 'a number of'],
      'any': ['some', 'whatever'],
      'each': ['every', 'each and every'],
      'every': ['each', 'all'],
      'other': ['different', 'alternative', 'additional'],
      'same': ['identical', 'equivalent', 'alike'],
      'first': ['initial', 'primary', 'foremost'],
      'last': ['final', 'ultimate', 'concluding'],
      'next': ['following', 'subsequent', 'upcoming'],
      'own': ['personal', 'private', 'individual'],
      'great': ['superb', 'magnificent', 'splendid', 'terrific'],
      'nice': ['pleasant', 'agreeable', 'delightful'],
      'sure': ['certain', 'confident', 'positive', 'assured'],
      'real': ['actual', 'genuine', 'authentic', 'true'],
      'whole': ['entire', 'complete', 'total', 'full'],
      'only': ['sole', 'single', 'unique', 'exclusive'],
      'right': ['correct', 'accurate', 'proper', 'precise'],
      'wrong': ['incorrect', 'mistaken', 'inaccurate', 'false'],
      'true': ['real', 'genuine', 'accurate', 'valid'],
      'able': ['capable', 'competent', 'qualified'],
      'best': ['finest', 'optimal', 'supreme', 'foremost'],
      'better': ['superior', 'improved', 'preferable'],
      'worse': ['inferior', 'poorer', 'lesser'],
      'worst': ['poorest', 'lowest', 'most inferior'],
      'more': ['additional', 'extra', 'further'],
      'less': ['fewer', 'reduced', 'diminished'],
      'most': ['majority', 'maximum', 'utmost'],
      'enough': ['sufficient', 'adequate', 'ample'],
      'special': ['unique', 'exceptional', 'extraordinary'],
      'usual': ['typical', 'normal', 'ordinary', 'common'],
      'different': ['distinct', 'various', 'diverse'],
      'simple': ['basic', 'plain', 'elementary'],
      'clear': ['obvious', 'evident', 'apparent', 'distinct'],
      'sure': ['certain', 'definite', 'undoubted'],
      'possible': ['feasible', 'achievable', 'attainable'],
      'necessary': ['essential', 'required', 'obligatory'],
      'popular': ['well-liked', 'fashionable', 'trendy'],
      'famous': ['well-known', 'renowned', 'celebrated'],
      'successful': ['prosperous', 'triumphant', 'victorious'],
      'careful': ['cautious', 'watchful', 'attentive'],
      'dangerous': ['risky', 'hazardous', 'perilous'],
      'different': ['dissimilar', 'unlike', 'contrasting'],
      'difficult': ['hard', 'challenging', 'demanding'],
      'important': ['significant', 'meaningful', 'consequential'],
      'necessary': ['essential', 'indispensable', 'required'],
      'possible': ['potential', 'likely', 'plausible'],
      'popular': ['fashionable', 'trendy', 'in vogue'],
      'successful': ['effective', 'productive', 'fruitful'],
      'wonderful': ['marvelous', 'remarkable', 'phenomenal'],
    }
    
    return suggestions[lower] || []
  },

  applyReplaceWord(e) {
    const replacement = e.currentTarget.dataset.word
    const wordInfo = this.data.replaceableWords[this.data.selectedWord]
    
    // 在句子中替换
    const words = this.data.guidedInput.split(/\s+/)
    words[wordInfo.index] = replacement
    const newSentence = words.join(' ')
    
    this.setData({
      guidedInput: newSentence,
      showReplaceOptions: false,
      selectedWord: null,
    })
  },

  closeReplaceOptions() {
    this.setData({ showReplaceOptions: false, selectedWord: null })
  },

  onGuidedInput(e) {
    this.setData({ guidedInput: e.detail.value })
  },

  submitGuidedSentence() {
    const { guidedInput, guidedSentence } = this.data
    if (!guidedInput.trim()) {
      wx.showToast({ title: '请先输入句子', icon: 'none' })
      return
    }
    
    if (!/[a-zA-Z]/.test(guidedInput)) {
      wx.showToast({ title: '请使用英文哦~', icon: 'none' })
      return
    }
    
    // 保存到句子集
    this.saveToMySentences(guidedInput.trim(), 'guided')
    
    wx.showToast({ title: '🎉 提交成功！', icon: 'none' })
    
    // 下一题
    setTimeout(() => {
      this.newGuidedSentence()
    }, 500)
  },

  // ==================== 我的句子集 ====================
  saveToMySentences(content, mode) {
    const newItem = {
      id: Date.now(),
      date: this.formatDate(new Date()),
      mode: mode,
      content: content,
      grammarNote: this.analyzeGrammar(content),
    }
    
    const list = [newItem, ...this.data.mySentences]
    this.setData({ mySentences: list })
    wx.setStorageSync('mySentences', list)
  },

  editSentence(e) {
    const id = e.currentTarget.dataset.id
    const item = this.data.mySentences.find(s => s.id === id)
    if (!item) return
    
    wx.showModal({
      title: '编辑句子',
      content: '是否要基于此句子创建新版本？',
      success: (res) => {
        if (res.confirm) {
          this.setData({ guidedInput: item.content })
          wx.pageScrollTo({ scrollTop: 0 })
        }
      }
    })
  },

  deleteSentence(e) {
    const id = e.currentTarget.dataset.id
    wx.showModal({
      title: '删除确认',
      content: '确定要删除这个句子吗？',
      success: (res) => {
        if (res.confirm) {
          const list = this.data.mySentences.filter(s => s.id !== id)
          this.setData({ mySentences: list })
          wx.setStorageSync('mySentences', list)
          wx.showToast({ title: '已删除', icon: 'none' })
        }
      }
    })
  },

  readAloud(e) {
    const text = e.currentTarget.dataset.text
    if (!text) return

    speakText(text)
  },

  // ==================== 语法分析 ====================
  analyzeGrammar(sentence) {
    if (!sentence || !sentence.trim()) return ''
    
    const text = sentence.trim()
    let notes = []
    let issues = []

    // 检查首字母大写
    if (text[0] !== text[0].toUpperCase()) {
      issues.push('⚠️ 建议句首字母大写')
    }

    // 检查句末标点
    const lastChar = text[text.length - 1]
    if (!['.', '!', '?', '。', '！', '？'].includes(lastChar)) {
      issues.push('⚠️ 建议在句末添加标点符号')
    }

    // 检查基本句型
    const patterns = [
      { regex: /\b(there|here)\s+is\b/i, label: 'There/Here be 句型', tip: '表示"存在"，注意主谓一致' },
      { regex: /\b(there|here)\s+are\b/i, label: 'There/Here be 句型(复数)', tip: '主语为复数时用 are' },
      { regex: /\bi\s+am\b/i, label: '主系表结构', tip: 'I am 是主系表结构' },
      { regex: /\byou\s+are\b/i, label: '主系表结构', tip: 'You are 使用正确' },
      { regex: /\bhe\s+is\b/i, label: '第三人称单数', tip: 'He 是第三人称单数，用 is' },
      { regex: /\bshe\s+is\b/i, label: '第三人称单数', tip: 'She 是第三人称单数，用 is' },
      { regex: /\bit\s+is\b/i, label: '第三人称单数', tip: 'It 是第三人称单数，用 is' },
      { regex: /\b(was|were)\b/i, label: '过去时态', tip: '描述过去的事情使用过去时' },
      { regex: /\b(will|shall)\b/i, label: '将来时态', tip: 'will/shall 表示将来' },
      { regex: /\b(have|has)\s+been\b/i, label: '现在完成时', tip: 'have/has been 表示从过去持续到现在' },
      { regex: /\b(because|since|as)\b/i, label: '原因状语从句', tip: 'because/since/as 引导原因状语从句' },
      { regex: /\b(if|unless)\b/i, label: '条件状语从句', tip: 'if/unless 引导条件状语从句' },
      { regex: /\b(although|though)\b/i, label: '让步状语从句', tip: 'although/though 引导让步状语从句' },
      { regex: /\b(which|that|who|whom|whose)\b/i, label: '定语从句', tip: '关系代词引导定语从句修饰先行词' },
      { regex: /\b(not\s+only|but\s+also)\b/i, label: '并列结构', tip: 'not only...but also... 连接并列成分' },
      { regex: /\b(must|should|can|could|may|might|would)\b/i, label: '情态动词', tip: '情态动词后接动词原形' },
      { regex: /\b(\w+ing)\b/i, label: '动名词/现在分词', tip: '-ing 形式可用作动名词或现在分词' },
      { regex: /\b(to\s+\w+)\b/i, label: '不定式', tip: 'to + 动词原形构成不定式' },
      { regex: /\b(and|or|but)\b/i, label: '并列连词', tip: 'and/or/but 连接并列成分' }
    ]

    for (const pattern of patterns) {
      if (pattern.regex.test(text)) {
        notes.push(`✓ ${pattern.label}：${pattern.tip}`)
      }
    }

    // 综合评估
    let result = ''
    if (issues.length > 0) {
      result += issues.join('\n') + '\n\n'
    }

    if (notes.length > 0) {
      result += notes.slice(0, 5).join('\n')
    } else {
      result += '📝 基础句型结构完整，可以尝试使用更丰富的语法结构。'
    }

    // 添加鼓励
    result += '\n\n💪 ' + this.getEncouragement()

    return result
  },

  getEncouragement() {
    const messages = [
      '继续加油，你正在进步！',
      '每天练习一点点，英语会越来越好！',
      '太棒了，保持这个节奏！',
      '你的努力看得见！',
      '坚持就是胜利！',
      '今天的你比昨天更优秀！',
      '每一个句子都是进步的脚印！',
      '可可为你骄傲！🐎'
    ]
    return messages[Math.floor(Math.random() * messages.length)]
  },

  formatDate(date) {
    const y = date.getFullYear()
    const m = String(date.getMonth() + 1).padStart(2, '0')
    const d = String(date.getDate()).padStart(2, '0')
    const h = String(date.getHours()).padStart(2, '0')
    const min = String(date.getMinutes()).padStart(2, '0')
    return `${y}-${m}-${d} ${h}:${min}`
  },

  // 分享
  onShareAppMessage() {
    return {
      title: '可可英语 - 和我一起学英语吧！',
      path: '/pages/sentence/sentence'
    }
  },

  onShareTimeline() {
    return {
      title: '可可英语 - 和我一起学英语吧！'
    }
  }
})
