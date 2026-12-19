/**
 * 可可英语 - 语法规则数据
 * 20+ 语法点，涵盖时态、句型结构等
 */

const grammarPoints = [
  {
    id: 'g001',
    title: '一般现在时 (Simple Present)',
    formula: '主语 + 动词原形 / 动词三单形式',
    usage: '表示经常发生的动作、习惯、客观事实或普遍真理。',
    examples: [
      { en: 'I get up at seven every morning.', cn: '我每天早上七点起床。' },
      { en: 'She reads English books every day.', cn: '她每天读英语书。' },
      { en: 'The sun rises in the east.', cn: '太阳从东方升起。' }
    ],
    tips: '主语是第三人称单数(he/she/it)时，动词要加-s或-es。',
    difficulty: 1,
    category: 'tense'
  },
  {
    id: 'g002',
    title: '现在进行时 (Present Continuous)',
    formula: '主语 + am/is/are + 动词-ing',
    usage: '表示说话时正在进行的动作，或现阶段正在进行的动作。',
    examples: [
      { en: 'I am reading a book right now.', cn: '我现在正在看书。' },
      { en: 'They are playing football on the playground.', cn: '他们正在操场上踢足球。' },
      { en: 'She is studying for the exam this week.', cn: '她这周在为考试复习。' }
    ],
    tips: '注意：表示状态、感觉、拥有的动词(如know, like, have)通常不用进行时。',
    difficulty: 1,
    category: 'tense'
  },
  {
    id: 'g003',
    title: '一般过去时 (Simple Past)',
    formula: '主语 + 动词过去式',
    usage: '表示过去某个时间发生的动作或存在的状态。',
    examples: [
      { en: 'I visited my grandparents last weekend.', cn: '我上周末去看望了祖父母。' },
      { en: 'She bought a new dress yesterday.', cn: '她昨天买了一条新裙子。' },
      { en: 'They were very happy at the party.', cn: '他们在派对上非常开心。' }
    ],
    tips: '不规则动词的过去式需要单独记忆，如 go→went, eat→ate, buy→bought。',
    difficulty: 1,
    category: 'tense'
  },
  {
    id: 'g004',
    title: '一般将来时 (Simple Future)',
    formula: '主语 + will + 动词原形 / be going to + 动词原形',
    usage: '表示将来要发生的动作或状态。will表示意愿或预测，be going to表示计划或迹象。',
    examples: [
      { en: 'I will call you when I arrive.', cn: '我到了会给你打电话。' },
      { en: 'It is going to rain soon. Look at those clouds.', cn: '快要下雨了。看那些云。' },
      { en: 'She is going to study abroad next year.', cn: '她明年打算出国留学。' }
    ],
    tips: 'be going to 更强调"计划、打算"，will 更强调"意愿、临时决定"。',
    difficulty: 1,
    category: 'tense'
  },
  {
    id: 'g005',
    title: '现在完成时 (Present Perfect)',
    formula: '主语 + have/has + 过去分词',
    usage: '表示过去发生的动作对现在造成影响，或从过去持续到现在的动作。',
    examples: [
      { en: 'I have finished my homework already.', cn: '我已经做完作业了。' },
      { en: 'She has never been to Beijing.', cn: '她从未去过北京。' },
      { en: 'They have lived here for ten years.', cn: '他们在这里住了十年了。' }
    ],
    tips: 'for + 时间段，since + 时间点。注意：不能与具体的过去时间连用。',
    difficulty: 2,
    category: 'tense'
  },
  {
    id: 'g006',
    title: '现在完成进行时 (Present Perfect Continuous)',
    formula: '主语 + have/has + been + 动词-ing',
    usage: '表示从过去开始一直持续到现在的动作，强调动作的持续性和可能仍在进行。',
    examples: [
      { en: 'I have been waiting for you for two hours.', cn: '我已经等了你两个小时了。' },
      { en: 'She has been studying English since 2019.', cn: '她从2019年就开始学英语了。' },
      { en: 'They have been working on this project all day.', cn: '他们一整天都在做这个项目。' }
    ],
    tips: '强调动作的持续性，而完成时强调结果。如：I have written a book.（已完成）vs I have been writing a book.（还在写）',
    difficulty: 3,
    category: 'tense'
  },
  {
    id: 'g007',
    title: '过去完成时 (Past Perfect)',
    formula: '主语 + had + 过去分词',
    usage: '表示在过去某个时间之前已经完成的动作，即"过去的过去"。',
    examples: [
      { en: 'When I arrived, the train had already left.', cn: '我到达时，火车已经开走了。' },
      { en: 'She had finished her work before I came.', cn: '我来之前她已经完成了工作。' },
      { en: 'They had never seen such a beautiful view before.', cn: '他们以前从未见过如此美丽的景色。' }
    ],
    tips: '常用于有过去时间参照的句子中，常与by the time, before等连用。',
    difficulty: 3,
    category: 'tense'
  },
  {
    id: 'g008',
    title: '过去进行时 (Past Continuous)',
    formula: '主语 + was/were + 动词-ing',
    usage: '表示过去某个时刻正在进行的动作。',
    examples: [
      { en: 'I was watching TV when she called.', cn: '她打电话时我正在看电视。' },
      { en: 'They were having dinner at 7 o\'clock yesterday evening.', cn: '昨晚七点他们正在吃晚饭。' },
      { en: 'What were you doing at this time yesterday?', cn: '昨天这个时候你在做什么？' }
    ],
    tips: '常与一般过去时连用，用when或while连接。when后常用一般过去时，while后常用进行时。',
    difficulty: 2,
    category: 'tense'
  },
  {
    id: 'g009',
    title: '被动语态 (Passive Voice)',
    formula: '主语 + be + 过去分词 (+ by + 动作执行者)',
    usage: '强调动作的承受者，而非执行者。',
    examples: [
      { en: 'The cake was made by my mother.', cn: '这个蛋糕是我妈妈做的。' },
      { en: 'English is spoken all over the world.', cn: '全世界都说英语。' },
      { en: 'The letter will be sent tomorrow.', cn: '这封信明天会被寄出。' }
    ],
    tips: 'be动词的时态体现被动语态的时态。如：is done(一般现在时), was done(一般过去时), will be done(一般将来时)。',
    difficulty: 3,
    category: 'structure'
  },
  {
    id: 'g010',
    title: '条件状语从句 (Conditional Clause)',
    formula: 'If + 条件句, 主句',
    usage: '表示在某种条件下会产生某种结果。分为真实条件句和虚拟条件句。',
    examples: [
      { en: 'If it rains, I will stay at home.', cn: '如果下雨，我就待在家里。' },
      { en: 'If I were you, I would accept the offer.', cn: '如果我是你，我会接受这个提议。' },
      { en: 'If you heat ice, it melts.', cn: '如果你加热冰，它会融化。' }
    ],
    tips: '真实条件句用"主将从现"（主句将来时，从句现在时）。虚拟语气中be动词用were。',
    difficulty: 3,
    category: 'structure'
  },
  {
    id: 'g011',
    title: '定语从句 (Attributive Clause)',
    formula: '先行词 + 关系词(that/which/who/whom/whose) + 从句',
    usage: '用来修饰名词或代词的从句，相当于形容词的作用。',
    examples: [
      { en: 'The book that I read last week is very interesting.', cn: '我上周读的那本书非常有趣。' },
      { en: 'The girl who is standing there is my sister.', cn: '站在那里的女孩是我妹妹。' },
      { en: 'This is the house where I was born.', cn: '这是我出生的房子。' }
    ],
    tips: 'that可指人或物，which指物，who指人。where表地点，when表时间，why表原因。',
    difficulty: 3,
    category: 'structure'
  },
  {
    id: 'g012',
    title: '宾语从句 (Object Clause)',
    formula: '主句 + 连接词(that/if/whether/疑问词) + 从句',
    usage: '在句子中充当宾语的从句。',
    examples: [
      { en: 'I think that he is right.', cn: '我认为他是对的。' },
      { en: 'I don\'t know whether she will come.', cn: '我不知道她是否会来。' },
      { en: 'Can you tell me where the station is?', cn: '你能告诉我车站在哪里吗？' }
    ],
    tips: 'that在口语中常可省略。从句要用陈述句语序（主语+谓语），不能用疑问句语序。',
    difficulty: 3,
    category: 'structure'
  },
  {
    id: 'g013',
    title: '主语从句 (Subject Clause)',
    formula: 'It + be + 形容词/名词 + that从句 / That从句 + 谓语',
    usage: '在句子中充当主语的从句。常用it作形式主语。',
    examples: [
      { en: 'It is important that we learn English well.', cn: '我们学好英语很重要。' },
      { en: 'It is a pity that you missed the concert.', cn: '你错过了音乐会真可惜。' },
      { en: 'Whether he will come is still unknown.', cn: '他是否会来还不知道。' }
    ],
    tips: '为避免头重脚轻，常用it作形式主语，把真正的主语从句后置。',
    difficulty: 4,
    category: 'structure'
  },
  {
    id: 'g014',
    title: '表语从句 (Predicative Clause)',
    formula: '主语 + be + 连接词 + 从句',
    usage: '在系动词后作表语的从句。',
    examples: [
      { en: 'The problem is that we don\'t have enough time.', cn: '问题是我们没有足够的时间。' },
      { en: 'That is what I want to say.', cn: '那就是我想说的。' },
      { en: 'The question is whether we can finish on time.', cn: '问题是我们能否按时完成。' }
    ],
    tips: '表语从句的引导词that不能省略。what在从句中充当成分（主语/宾语）。',
    difficulty: 3,
    category: 'structure'
  },
  {
    id: 'g015',
    title: '虚拟语气 (Subjunctive Mood)',
    formula: '与现在相反: If + 过去式(were), would/could + 动词原形\n与过去相反: If + had + 过去分词, would/could + have + 过去分词\n与将来相反: If + should/were to, would + 动词原形',
    usage: '表示与事实相反的假设，或不太可能实现的愿望。',
    examples: [
      { en: 'If I were a bird, I would fly to you.', cn: '如果我是一只鸟，我会飞到你身边。' },
      { en: 'If I had studied harder, I would have passed the exam.', cn: '如果我当时更努力学习，我就通过考试了。' },
      { en: 'I wish I could go with you tomorrow.', cn: '我希望明天能和你一起去。' }
    ],
    tips: '虚拟语气中，不管主语是什么人称，be动词都用were。wish后的从句也用虚拟语气。',
    difficulty: 4,
    category: 'structure'
  },
  {
    id: 'g016',
    title: '情态动词 (Modal Verbs)',
    formula: '主语 + 情态动词 + 动词原形',
    usage: '表示能力、可能性、必要性、许可、建议等语气。',
    examples: [
      { en: 'You must finish your homework before watching TV.', cn: '你必须先完成作业才能看电视。' },
      { en: 'She can speak three languages fluently.', cn: '她能流利地说三种语言。' },
      { en: 'May I come in?', cn: '我可以进来吗？' }
    ],
    tips: 'can/could表能力，may/might表许可，must表必须，should表建议。mustn\'t表禁止，don\'t have to表不必。',
    difficulty: 2,
    category: 'structure'
  },
  {
    id: 'g017',
    title: '动名词 (Gerund)',
    formula: '动词-ing (作名词使用)',
    usage: '动名词具有名词的性质，可作主语、宾语、表语和定语。',
    examples: [
      { en: 'Swimming is good for your health.', cn: '游泳对你的健康有好处。' },
      { en: 'I enjoy listening to music in my free time.', cn: '我喜欢在空闲时间听音乐。' },
      { en: 'He is good at playing the piano.', cn: '他擅长弹钢琴。' }
    ],
    tips: '某些动词后只能用动名词，如enjoy, finish, mind, suggest, avoid等。介词后也用动名词。',
    difficulty: 2,
    category: 'structure'
  },
  {
    id: 'g018',
    title: '不定式 (Infinitive)',
    formula: 'to + 动词原形',
    usage: '不定式可作主语、宾语、定语、状语和补足语。',
    examples: [
      { en: 'I want to learn how to cook.', cn: '我想学做饭。' },
      { en: 'She went to the library to study.', cn: '她去图书馆学习。' },
      { en: 'It is important to be on time.', cn: '准时很重要。' }
    ],
    tips: '某些动词后只能用不定式，如want, decide, hope, plan, promise等。ask/tell/want sb to do sth。',
    difficulty: 2,
    category: 'structure'
  },
  {
    id: 'g019',
    title: '比较级与最高级 (Comparative & Superlative)',
    formula: '比较级: 形容词/副词-er + than / more + 形容词/副词 + than\n最高级: the + 形容词/副词-est / the most + 形容词/副词',
    usage: '比较级用于两者之间的比较，最高级用于三者或三者以上的比较。',
    examples: [
      { en: 'She is taller than her sister.', cn: '她比她妹妹高。' },
      { en: 'This book is more interesting than that one.', cn: '这本书比那本书有趣。' },
      { en: 'He is the best student in our class.', cn: '他是我们班最好的学生。' }
    ],
    tips: '单音节词加-er/-est，多音节词加more/most。good/well→better→best，bad→worse→worst。',
    difficulty: 2,
    category: 'structure'
  },
  {
    id: 'g020',
    title: '倒装句 (Inversion)',
    formula: '否定词/Only/So + 助动词/情态动词/be + 主语 + 谓语剩余部分',
    usage: '为了强调或语法需要，将谓语的一部分或全部提到主语前面。',
    examples: [
      { en: 'Never have I seen such a beautiful view.', cn: '我从未见过如此美丽的景色。' },
      { en: 'Only then did I realize my mistake.', cn: '直到那时我才意识到我的错误。' },
      { en: 'So beautiful is the scenery that I want to stay forever.', cn: '风景如此美丽，我想永远待在这里。' }
    ],
    tips: '否定词(never, seldom, hardly, not only)位于句首时，句子要部分倒装。',
    difficulty: 4,
    category: 'structure'
  },
  {
    id: 'g021',
    title: '间接引语 (Reported Speech)',
    formula: '主句 + that/if/whether/疑问词 + 从句（时态后移）',
    usage: '转述别人说过的话。直接引语变间接引语时，时态、人称、时间状语等需要相应变化。',
    examples: [
      { en: 'She said that she was tired.', cn: '她说她累了。' },
      { en: 'He asked me if I liked coffee.', cn: '他问我是否喜欢咖啡。' },
      { en: 'The teacher told us to open our books.', cn: '老师让我们打开书。' }
    ],
    tips: '一般现在时→一般过去时，一般过去时→过去完成时。时间状语：now→then, today→that day, tomorrow→the next day。',
    difficulty: 3,
    category: 'structure'
  },
  {
    id: 'g022',
    title: '强调句 (Emphatic Structure)',
    formula: 'It is/was + 被强调部分 + that/who + 句子剩余部分',
    usage: '用来强调句子中的某个成分，如主语、宾语、状语等。',
    examples: [
      { en: 'It was I who called you yesterday.', cn: '昨天给你打电话的人是我。' },
      { en: 'It is English that he is learning now.', cn: '他现在正在学的是英语。' },
      { en: 'It was in 2020 that they got married.', cn: '他们是在2020年结婚的。' }
    ],
    tips: '强调人时可用who/that，强调物或事时只能用that。去掉"It is/was...that"后句子仍然完整。',
    difficulty: 4,
    category: 'structure'
  },
  {
    id: 'g023',
    title: 'there be 句型 (There be Structure)',
    formula: 'There + be + 名词 + 地点/时间状语',
    usage: '表示"某处有某物/某人"。be动词的单复数由后面的名词决定。',
    examples: [
      { en: 'There is a book on the desk.', cn: '桌子上有一本书。' },
      { en: 'There are many students in the classroom.', cn: '教室里有很多学生。' },
      { en: 'There will be a concert tomorrow evening.', cn: '明晚将有一场音乐会。' }
    ],
    tips: '遵循"就近原则"：be动词与最近的名词保持一致。如：There is a pen and two books. / There are two books and a pen.',
    difficulty: 1,
    category: 'structure'
  },
  {
    id: 'g024',
    title: '祈使句 (Imperative Sentence)',
    formula: '动词原形 + 其他 / Don\'t + 动词原形 + 其他',
    usage: '表示命令、请求、建议、警告等。主语通常省略。',
    examples: [
      { en: 'Please close the door.', cn: '请关上门。' },
      { en: 'Don\'t be late for class.', cn: '上课不要迟到。' },
      { en: 'Let\'s go for a walk.', cn: '我们去散步吧。' }
    ],
    tips: '祈使句的否定形式在句首加Don\'t。Let\'s包括说话者和听者，Let us不包括听者。',
    difficulty: 1,
    category: 'structure'
  }
];

/**
 * 按分类获取语法点
 * @param {string} category - 分类：tense(时态) / structure(句型)
 * @returns {Array}
 */
function getGrammarByCategory(category) {
  if (!category) return grammarPoints;
  return grammarPoints.filter(g => g.category === category);
}

/**
 * 按难度获取语法点
 * @param {number} level - 难度 1-5
 * @returns {Array}
 */
function getGrammarByDifficulty(level) {
  return grammarPoints.filter(g => g.difficulty === level);
}

/**
 * 搜索语法点
 * @param {string} keyword
 * @returns {Array}
 */
function searchGrammar(keyword) {
  const kw = keyword.toLowerCase();
  return grammarPoints.filter(g =>
    g.title.toLowerCase().includes(kw) ||
    g.usage.includes(kw) ||
    g.tips.includes(kw) ||
    g.examples.some(e => e.en.toLowerCase().includes(kw) || e.cn.includes(kw))
  );
}

/**
 * 获取随机语法点
 * @param {number} count
 * @returns {Array}
 */
function getRandomGrammar(count = 1) {
  const shuffled = [...grammarPoints].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

/**
 * 获取今日推荐语法点
 * @returns {Object}
 */
function getDailyGrammar() {
  const today = new Date();
  const index = today.getDate() % grammarPoints.length;
  return grammarPoints[index];
}

/**
 * 获取所有分类
 * @returns {Array}
 */
function getCategories() {
  const cats = [...new Set(grammarPoints.map(g => g.category))];
  const catNames = {
    tense: '时态',
    structure: '句型结构'
  };
  return cats.map(c => ({
    key: c,
    name: catNames[c] || c,
    count: grammarPoints.filter(g => g.category === c).length
  }));
}

module.exports = {
  grammarPoints,
  getGrammarByCategory,
  getGrammarByDifficulty,
  searchGrammar,
  getRandomGrammar,
  getDailyGrammar,
  getCategories
};
