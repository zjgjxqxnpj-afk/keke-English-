// ============================================
// 可可英语 - 听句页面逻辑
// 从 Collins 读物中提取 300 个生活化句子
// ============================================

const app = getApp();
const { listenSentences } = require('../../data/listen_sentences.js');
const { grammarPoints } = require('../../data/grammar.js');
const { speakText } = require('../../utils/util.js');

// 主题配置
const TOPICS = [
  { key: 'all', name: '全部', emoji: '📚' },
  { key: 'daily', name: '日常起居', emoji: '🌅' },
  { key: 'family', name: '家庭与人际', emoji: '👨‍👩‍👧‍👦' },
  { key: 'travel', name: '出行与旅行', emoji: '🚗' },
  { key: 'work', name: '工作与学习', emoji: '💼' },
  { key: 'health', name: '健康与运动', emoji: '🏥' },
  { key: 'nature', name: '自然与环境', emoji: '🌍' },
  { key: 'emotion', name: '情感与表达', emoji: '💭' },
  { key: 'daily_life', name: '日常生活', emoji: '🏠' },
];

Page({
  data: {
    // 主题列表
    topics: TOPICS,
    // 当前选中的主题
    activeTopic: 'all',
    // 当前主题下的句子列表
    sentences: [],
    // 当前句子索引
    currentIndex: 0,
    // 当前句子
    currentSentence: {},
    // 用户想法
    userThought: '',
    // 用户写的句子
    userSentence: '',
    // 播放状态
    isPlaying: false,
    // 是否显示翻译
    showTranslation: false,
    // 是否显示语法分析
    showGrammar: false,
    // 语法分析内容
    grammarAnalysis: [],
    // 收藏状态
    isFavorited: false,
    // 收藏列表
    favorites: [],
    // 学习统计
    stats: {
      learned: 0,
      favorited: 0,
    },
    // 我的句子集
    showMySentences: false,
    mySentences: [],
    // 滑动相关
    touchStartX: 0,
    touchEndX: 0,
  },

  onLoad() {
    // 加载收藏数据
    const favorites = wx.getStorageSync('listen_favorites') || [];
    const stats = wx.getStorageSync('listen_stats') || { learned: 0, favorited: favorites.length };
    
    this.setData({ favorites, stats });
    this.loadTopicSentences('all');
  },

  // ---------- 加载主题句子 ----------
  loadTopicSentences(topicKey) {
    let filtered;
    if (topicKey === 'all') {
      filtered = [...listenSentences];
    } else {
      filtered = listenSentences.filter(s => s.topic === topicKey);
    }

    // 随机打乱
    const shuffled = this.shuffleArray(filtered);
    
    this.setData({
      sentences: shuffled,
      currentIndex: 0,
      activeTopic: topicKey,
    });

    if (shuffled.length > 0) {
      this.loadSentence(0);
    }
  },

  // ---------- Fisher-Yates 洗牌 ----------
  shuffleArray(arr) {
    const shuffled = [...arr];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  },

  // ---------- 加载句子 ----------
  loadSentence(index) {
    const sentences = this.data.sentences;
    if (!sentences || sentences.length === 0) return;

    const safeIndex = index % sentences.length;
    const sentence = sentences[safeIndex];
    
    // 检查收藏状态
    const isFavorited = this.data.favorites.some(f => f.id === sentence.id);
    
    // 生成语法分析
    const grammarAnalysis = this.generateGrammarAnalysis(sentence.english);

    this.setData({
      currentSentence: sentence,
      currentIndex: safeIndex,
      isPlaying: false,
      showTranslation: false,
      showGrammar: false,
      isFavorited,
      grammarAnalysis,
      userThought: '',
      userSentence: '',
    });

    // 记录学习进度
    this.recordProgress(sentence.id);
  },

  // ---------- 生成语法分析（融合语法资料库） ----------
  generateGrammarAnalysis(english) {
    const analyses = [];
    const lower = english.toLowerCase();

    // ===== 1. 从语法资料库匹配时态 =====
    // 时态匹配规则：根据句子特征匹配 grammarPoints 中的时态语法点
    const tenseMatchRules = [
      // 现在进行时：am/is/are + V-ing
      { pattern: /\b(am|is|are)\s+\w+ing\b/, grammarId: 'g002' },
      // 过去进行时：was/were + V-ing
      { pattern: /\b(was|were)\s+\w+ing\b/, grammarId: 'g008' },
      // 现在完成时：have/has + 过去分词
      { pattern: /\b(have|has)\s+\w+ed\b/, grammarId: 'g005' },
      // 现在完成进行时：have/has been + V-ing
      { pattern: /\b(have|has)\s+been\s+\w+ing\b/, grammarId: 'g006' },
      // 过去完成时：had + 过去分词
      { pattern: /\bhad\s+\w+ed\b/, grammarId: 'g007' },
      // 一般将来时（will）
      { pattern: /\bwill\s+\w+\b/, grammarId: 'g004' },
      // be going to 将来时
      { pattern: /\b(am|is|are)\s+going\s+to\b/, grammarId: 'g004' },
      // 情态动词
      { pattern: /\b(can|could|may|might|must|should|would)\s+\w+\b/, grammarId: 'g016' },
      // 一般过去时（动词过去式）
      { pattern: /\b\w+ed\b/, grammarId: 'g003' },
    ];

    let matchedTenseId = null;
    for (const rule of tenseMatchRules) {
      if (rule.pattern.test(lower)) {
        matchedTenseId = rule.grammarId;
        break;
      }
    }

    // 默认一般现在时
    if (!matchedTenseId) matchedTenseId = 'g001';

    // 从语法资料库获取时态详情
    const tensePoint = grammarPoints.find(g => g.id === matchedTenseId);
    if (tensePoint) {
      analyses.push({
        point: `⏱ 时态：${tensePoint.title}`,
        explain: `📝 公式：${tensePoint.formula}\n💡 用法：${tensePoint.usage}\n✨ 小贴士：${tensePoint.tips}`,
      });
    }

    // ===== 2. 从语法资料库匹配句型结构 =====
    const structureMatchRules = [
      // 条件句（if）
      { pattern: /\bif\b/, grammarId: 'g010' },
      // 定语从句（that/which/who/whom/whose）
      { pattern: /\b(which|that|who|whom|whose)\b/, grammarId: 'g011' },
      // 宾语从句（I think that...）
      { pattern: /\b(think|believe|know|say|tell|ask|wonder)\s+(that|if|whether|what|how|where|why)\b/, grammarId: 'g012' },
      // 主语从句（It is...that...）
      { pattern: /\bit\s+is\s+\w+\s+(that|whether)\b/, grammarId: 'g013' },
      // 表语从句（The problem is that...）
      { pattern: /\b(the\s+\w+\s+is\s+that)\b/, grammarId: 'g014' },
      // There be 句型
      { pattern: /\b(there\s+is|there\s+are|there\s+was|there\s+were)\b/, grammarId: 'g023' },
      // 被动语态（be + 过去分词）
      { pattern: /\b(am|is|are|was|were|been|being)\s+\w+ed\b/, grammarId: 'g009' },
      // 比较级/最高级
      { pattern: /\b(more|most|better|best|worse|worst|than)\b/, grammarId: 'g019' },
      // 强调句（It is/was...that...）
      { pattern: /\bit\s+(is|was)\s+\w+\s+that\b/, grammarId: 'g022' },
      // 虚拟语气（I wish / If I were）
      { pattern: /\b(i\s+wish|if\s+i\s+were|if\s+only)\b/, grammarId: 'g015' },
      // 祈使句（动词原形开头）
      { pattern: /^(please\s+)?[A-Z][a-z]*(?:\s+[a-z]+){0,3}[.!]$/, grammarId: 'g024' },
    ];

    let matchedStructureId = null;
    for (const rule of structureMatchRules) {
      if (rule.pattern.test(english)) {
        matchedStructureId = rule.grammarId;
        break;
      }
    }

    if (matchedStructureId) {
      const structPoint = grammarPoints.find(g => g.id === matchedStructureId);
      if (structPoint) {
        // 取前2个例句
        const exampleText = structPoint.examples.slice(0, 2).map(e =>
          `• ${e.en}\n  ${e.cn}`
        ).join('\n');
        analyses.push({
          point: `📐 句型：${structPoint.title}`,
          explain: `📝 公式：${structPoint.formula}\n💡 用法：${structPoint.usage}\n📖 例句：\n${exampleText}`,
        });
      }
    } else {
      analyses.push({
        point: `📐 句型：简单句`,
        explain: `句子包含一个主语和一个谓语，结构清晰直接。\n💡 可以尝试添加从句或修饰语让句子更丰富。`,
      });
    }

    // ===== 3. 主谓宾成分分析 =====
    const subjectMatch = english.match(/^([A-Z][a-z]*(?:\s+[a-z]+){0,4}?)\s+(is|am|are|was|were|have|has|had|do|does|did|can|could|will|would|shall|should|may|might|must|\w+ed|\w+s|\w+)\b/i);
    if (subjectMatch) {
      const subject = subjectMatch[1];
      const verb = subjectMatch[2];
      
      const afterVerb = english.slice(english.indexOf(verb) + verb.length).trim();
      const object = afterVerb.replace(/^[^a-zA-Z]*/, '').replace(/[.!?]*$/, '') || '（无明确宾语）';

      analyses.push({
        point: `🔍 成分分析`,
        explain: `主语：${subject}\n谓语：${verb}\n宾语/表语：${object}`,
      });
    }

    // ===== 4. 重点词汇/短语 =====
    const phrasePatterns = [
      { pattern: /\b(a\s+lot\s+of|a\s+great\s+deal\s+of)\b/i, phrase: 'a lot of / a great deal of', meaning: '大量的', usage: '修饰名词，表示数量多' },
      { pattern: /\b(in\s+order\s+to|so\s+as\s+to)\b/i, phrase: 'in order to / so as to', meaning: '为了', usage: '引导目的状语' },
      { pattern: /\b(as\s+well\s+as)\b/i, phrase: 'as well as', meaning: '以及，和', usage: '连接并列成分' },
      { pattern: /\b(not\s+only\s+...\s+but\s+also)\b/i, phrase: 'not only... but also...', meaning: '不仅……而且……', usage: '表示递进关系' },
      { pattern: /\b(either\s+...\s+or)\b/i, phrase: 'either... or...', meaning: '要么……要么……', usage: '表示选择关系' },
      { pattern: /\b(neither\s+...\s+nor)\b/i, phrase: 'neither... nor...', meaning: '既不……也不……', usage: '表示否定并列' },
      { pattern: /\b(so\s+that)\b/i, phrase: 'so that', meaning: '以便；所以', usage: '引导目的或结果状语从句' },
      { pattern: /\b(as\s+long\s+as)\b/i, phrase: 'as long as', meaning: '只要', usage: '引导条件状语从句' },
      { pattern: /\b(even\s+if|even\s+though)\b/i, phrase: 'even if / even though', meaning: '即使', usage: '引导让步状语从句' },
      { pattern: /\b(used\s+to)\b/i, phrase: 'used to', meaning: '过去常常', usage: '表示过去的习惯性动作' },
      { pattern: /\b(be\s+used\s+to)\b/i, phrase: 'be used to', meaning: '习惯于', usage: '表示对某事已经习惯' },
      { pattern: /\b(look\s+forward\s+to)\b/i, phrase: 'look forward to', meaning: '期待', usage: '后接名词或动名词' },
      { pattern: /\b(take\s+care\s+of)\b/i, phrase: 'take care of', meaning: '照顾；处理', usage: '表示照顾某人或处理某事' },
      { pattern: /\b(be\s+interested\s+in)\b/i, phrase: 'be interested in', meaning: '对……感兴趣', usage: '表示对某事的兴趣' },
      { pattern: /\b(be\s+good\s+at)\b/i, phrase: 'be good at', meaning: '擅长', usage: '表示在某方面擅长' },
      { pattern: /\b(be\s+afraid\s+of)\b/i, phrase: 'be afraid of', meaning: '害怕', usage: '表示对某事的恐惧' },
      { pattern: /\b(be\s+proud\s+of)\b/i, phrase: 'be proud of', meaning: '以……为自豪', usage: '表示对某事的自豪感' },
      { pattern: /\b(depend\s+on|rely\s+on)\b/i, phrase: 'depend on / rely on', meaning: '依赖；取决于', usage: '表示依赖某人或某事' },
      { pattern: /\b(look\s+for|search\s+for)\b/i, phrase: 'look for / search for', meaning: '寻找', usage: '表示寻找某人或某物' },
      { pattern: /\b(wait\s+for)\b/i, phrase: 'wait for', meaning: '等待', usage: '表示等待某人或某事' },
    ];

    const foundPhrases = [];
    for (const pp of phrasePatterns) {
      if (pp.pattern.test(english)) {
        foundPhrases.push(pp);
        if (foundPhrases.length >= 2) break;
      }
    }

    if (foundPhrases.length > 0) {
      const phraseText = foundPhrases.map(p => 
        `• ${p.phrase}：${p.meaning}（${p.usage}）`
      ).join('\n');
      analyses.push({
        point: `💡 重点短语`,
        explain: phraseText,
      });
    }

    // ===== 5. 句子难度评估 =====
    const wordCount = english.split(/\s+/).length;
    let difficulty = '⭐ 初级';
    if (wordCount > 15) difficulty = '⭐⭐ 中级';
    if (wordCount > 25) difficulty = '⭐⭐⭐ 高级';
    
    analyses.push({
      point: `📊 难度：${difficulty}（${wordCount} 个单词）`,
      explain: `建议先听 2-3 遍，理解大意后再看翻译。尝试跟读模仿语音语调。`,
    });

    return analyses;
  },

  // ---------- 记录学习进度 ----------
  recordProgress(sentenceId) {
    const learned = wx.getStorageSync('listen_learned') || [];
    if (!learned.includes(sentenceId)) {
      learned.push(sentenceId);
      wx.setStorageSync('listen_learned', learned);
      
      const stats = { ...this.data.stats };
      stats.learned = learned.length;
      this.setData({ stats });
      wx.setStorageSync('listen_stats', stats);

      // 同步更新学习统计（日历 + 个人中心）
      this.updateStudyStats();
    }
  },

  // ---------- 同步更新学习统计 ----------
  updateStudyStats() {
    // 更新日历学习记录
    const today = new Date();
    const dateStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    const studyRecords = wx.getStorageSync('studyRecords') || {};
    studyRecords[dateStr] = true;
    wx.setStorageSync('studyRecords', studyRecords);

    // 获取已学句子数
    const learned = wx.getStorageSync('listen_learned') || [];
    const learnedCount = learned.length;

    // 更新个人中心统计
    const savedStats = wx.getStorageSync('profile_stats') || {
      sentencesLearned: 0,
      masteryRate: 0,
      studyDays: 0,
      streakDays: 0
    };
    savedStats.sentencesLearned = learnedCount;
    // 计算学习天数
    const days = Object.keys(studyRecords).length;
    savedStats.studyDays = days;
    // 计算连续天数
    savedStats.streakDays = this.calcStreakDays(studyRecords);
    // 计算掌握度（按已学句子/300 估算）
    savedStats.masteryRate = Math.min(100, Math.round((learnedCount / 300) * 100));
    wx.setStorageSync('profile_stats', savedStats);
  },

  // ---------- 计算连续学习天数 ----------
  calcStreakDays(studyRecords) {
    let streak = 0;
    const today = new Date();
    for (let i = 0; i < 365; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      if (studyRecords[dateStr]) {
        streak++;
      } else if (i > 0) {
        break;
      }
    }
    return streak;
  },


  // ---------- 主题切换 ----------
  onTopicChange(e) {
    const topic = e.currentTarget.dataset.topic;
    if (topic === this.data.activeTopic) return;
    
    this.loadTopicSentences(topic);
  },

  // ---------- 播放 ----------
  onPlay() {
    const { english } = this.data.currentSentence;
    if (!english) return;

    this.setData({ isPlaying: true });

    speakText(english, {
      onStart: () => {
        this.setData({ isPlaying: true });
      },
      onEnd: () => {
        this.setData({ isPlaying: false });
      },
      onError: () => {
        this.setData({ isPlaying: false });
      },
    });
  },

  // ---------- 切换翻译 ----------
  onToggleTranslation() {
    this.setData({
      showTranslation: !this.data.showTranslation,
    });
  },

  // ---------- 语法 ----------
  onGrammar() {
    this.setData({ showGrammar: true });
  },

  onCloseGrammar() {
    this.setData({ showGrammar: false });
  },

  // ---------- 收藏 ----------
  onToggleFavorite() {
    const { currentSentence, isFavorited, favorites } = this.data;
    
    let newFavorites;
    if (isFavorited) {
      newFavorites = favorites.filter(f => f.id !== currentSentence.id);
      wx.showToast({ title: '已取消收藏', icon: 'none' });
    } else {
      newFavorites = [currentSentence, ...favorites];
      wx.showToast({ title: '❤️ 已收藏', icon: 'none' });
    }

    const stats = { ...this.data.stats };
    stats.favorited = newFavorites.length;

    this.setData({
      isFavorited: !isFavorited,
      favorites: newFavorites,
      stats,
    });

    wx.setStorageSync('listen_favorites', newFavorites);
    wx.setStorageSync('listen_stats', stats);
  },

  // ---------- 想法输入 ----------
  onThoughtInput(e) {
    this.setData({
      userThought: e.detail.value,
    });
  },

  // ---------- 写句子输入 ----------
  onSentenceInput(e) {
    this.setData({
      userSentence: e.detail.value,
    });
  },

  // ---------- 提交句子 ----------
  onSubmitSentence() {
    const { userSentence, currentSentence } = this.data;
    if (!userSentence.trim()) {
      wx.showToast({
        title: '请先写一个句子',
        icon: 'none',
      });
      return;
    }

    if (!/[a-zA-Z]/.test(userSentence)) {
      wx.showToast({ title: '请使用英文哦~', icon: 'none' });
      return;
    }

    const newItem = {
      id: Date.now(),
      content: userSentence.trim(),
      source: 'listen',
      sourceEn: currentSentence.english,
      sourceCn: currentSentence.chinese,
      date: this.formatTime(new Date().toISOString()),
      grammarNote: '',
    };

    // 统一使用 mySentences 存储键
    const list = wx.getStorageSync('mySentences') || [];
    list.unshift(newItem);
    wx.setStorageSync('mySentences', list);

    // 同时迁移旧数据（sentence_history -> mySentences 一次性迁移）
    const oldHistory = wx.getStorageSync('sentence_history');
    if (oldHistory && oldHistory.length > 0) {
      const migrated = oldHistory.map(s => ({
        id: Date.now() + Math.random() * 10000,
        content: s.sentence,
        source: 'listen',
        sourceEn: s.sourceEn || '',
        sourceCn: s.sourceCn || '',
        date: this.formatTime(s.time),
        grammarNote: '',
      }));
      const existing = wx.getStorageSync('mySentences') || [];
      const merged = [...migrated, ...existing];
      wx.setStorageSync('mySentences', merged);
      wx.removeStorageSync('sentence_history');
    }

    wx.showToast({
      title: '提交成功！',
      icon: 'none',
      duration: 1500,
    });

    this.setData({ userSentence: '' });
  },

  // ---------- 下一句 ----------
  onNextSentence() {
    const nextIndex = (this.data.currentIndex + 1) % this.data.sentences.length;
    this.loadSentence(nextIndex);
  },

  // ---------- 滑动切换 ----------
  onTouchStart(e) {
    this.setData({
      touchStartX: e.touches[0].clientX,
    });
  },

  onTouchEnd(e) {
    const { touchStartX, sentences, currentIndex } = this.data;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX - touchEndX;

    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        this.loadSentence(currentIndex + 1);
      } else {
        this.loadSentence(currentIndex - 1);
      }
    }
  },

  // ---------- 我的句子集 ----------
  onShowMySentences() {
    const mySentences = wx.getStorageSync('mySentences') || [];
    this.setData({
      mySentences: mySentences,
      showMySentences: true,
    });
  },

  onCloseMySentences() {
    this.setData({ showMySentences: false });
  },

  // ---------- 格式化时间 ----------
  formatTime(isoStr) {
    if (!isoStr) return '';
    try {
      const d = new Date(isoStr);
      const month = d.getMonth() + 1;
      const day = d.getDate();
      const hour = String(d.getHours()).padStart(2, '0');
      const min = String(d.getMinutes()).padStart(2, '0');
      return `${month}月${day}日 ${hour}:${min}`;
    } catch (e) {
      return isoStr;
    }
  },

  // ---------- 阻止冒泡 ----------
  stopPropagation() {
    // 空函数，用于阻止弹窗内容点击关闭
  },
});
