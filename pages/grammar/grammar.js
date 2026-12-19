// 可可英语 - 语法参考页面逻辑
const app = getApp()
// 引入6天搞定英语所有语法数据
const grammarExtracted = require('../../data/grammar_extracted')

Page({
  data: {
    searchKeyword: '',
    selectedCategory: 'all',
    showDetail: false,
    currentDetail: {},
    showExtractedDetail: false,
    currentExtractedDetail: {},
    grammarData: [
      // ===== 时态 =====
      {
        id: 'tense-1',
        icon: '⏰',
        title: '一般现在时',
        category: 'tense',
        level: '⭐ 入门',
        shortDesc: '表示经常发生的动作或客观事实',
        tags: ['基础', '高频', '必学'],
        concept: '一般现在时（Simple Present Tense）表示经常性、习惯性的动作或存在的状态，也可表示客观事实、普遍真理。',
        rules: [
          '主语为第三人称单数（he/she/it）时，动词加 -s 或 -es',
          '主语为 I/you/we/they 时，动词用原形',
          '否定句用 don\'t / doesn\'t + 动词原形',
          '疑问句将 Do / Does 提前'
        ],
        examples: [
          { en: 'I go to school every day.', cn: '我每天去上学。' },
          { en: 'She reads books in the library.', cn: '她在图书馆看书。' },
          { en: 'The sun rises in the east.', cn: '太阳从东方升起。' },
          { en: 'They don\'t like coffee.', cn: '他们不喜欢咖啡。' }
        ],
        commonMistakes: [
          { wrong: 'He go to school.', correct: 'He goes to school.', reason: '第三人称单数主语后动词要加 -s' },
          { wrong: 'She don\'t like apples.', correct: 'She doesn\'t like apples.', reason: '第三人称单数否定用 doesn\'t' }
        ],
        exercises: [
          {
            question: 'She ___ (read) books every evening.',
            options: ['read', 'reads', 'reading', 'is reading'],
            correct: 1,
            explanation: '主语 She 是第三人称单数，动词 read 要加 -s 变成 reads。'
          },
          {
            question: 'They ___ (not/like) playing football.',
            options: ['don\'t like', 'doesn\'t like', 'not like', 'aren\'t like'],
            correct: 0,
            explanation: '主语 They 是复数，否定用 don\'t + 动词原形 like。'
          }
        ]
      },
      {
        id: 'tense-2',
        icon: '⏰',
        title: '现在进行时',
        category: 'tense',
        level: '⭐ 入门',
        shortDesc: '表示正在进行的动作',
        tags: ['基础', '常用'],
        concept: '现在进行时（Present Continuous Tense）表示说话时正在进行的动作，或现阶段正在进行的动作。',
        rules: [
          '结构：be动词（am/is/are）+ 动词的现在分词（-ing形式）',
          'am 用于第一人称单数（I）',
          'is 用于第三人称单数（he/she/it）',
          'are 用于复数（we/you/they）',
          '动词加 -ing 的规则：直接加、去e加、双写加'
        ],
        examples: [
          { en: 'I am reading a book now.', cn: '我正在看书。' },
          { en: 'She is singing in the room.', cn: '她正在房间里唱歌。' },
          { en: 'They are playing basketball.', cn: '他们正在打篮球。' }
        ],
        commonMistakes: [
          { wrong: 'He is read a book.', correct: 'He is reading a book.', reason: '进行时中动词要用 -ing 形式' }
        ],
        exercises: [
          {
            question: 'Listen! Someone ___ (sing) in the next room.',
            options: ['sing', 'sings', 'is singing', 'are singing'],
            correct: 2,
            explanation: 'Listen! 提示动作正在发生，主语 Someone 是第三人称单数，用 is singing。'
          }
        ]
      },
      {
        id: 'tense-3',
        icon: '⏰',
        title: '一般过去时',
        category: 'tense',
        level: '⭐ 入门',
        shortDesc: '表示过去发生的动作或状态',
        tags: ['基础', '高频'],
        concept: '一般过去时（Simple Past Tense）表示过去某个时间发生的动作或存在的状态，常与表示过去的时间状语连用。',
        rules: [
          '规则动词加 -ed 构成过去式',
          '不规则动词需特殊记忆（如 go→went, eat→ate）',
          '否定句用 didn\'t + 动词原形',
          '疑问句将 Did 提前，动词用原形',
          'be 动词的过去式：was/were'
        ],
        examples: [
          { en: 'I visited my grandparents yesterday.', cn: '我昨天去看望了祖父母。' },
          { en: 'She went to Beijing last week.', cn: '她上周去了北京。' },
          { en: 'They were happy at the party.', cn: '他们在派对上很开心。' }
        ],
        commonMistakes: [
          { wrong: 'I didn\'t went to school.', correct: 'I didn\'t go to school.', reason: '否定句中 did 后要用动词原形' }
        ],
        exercises: [
          {
            question: 'She ___ (go) to the park yesterday.',
            options: ['go', 'goes', 'went', 'gone'],
            correct: 2,
            explanation: 'yesterday 表示过去时间，go 的过去式是 went。'
          }
        ]
      },
      {
        id: 'tense-4',
        icon: '⏰',
        title: '现在完成时',
        category: 'tense',
        level: '⭐⭐ 进阶',
        shortDesc: '表示过去动作对现在的影响',
        tags: ['进阶', '重要'],
        concept: '现在完成时（Present Perfect Tense）表示过去发生的动作对现在造成的影响或结果，或从过去持续到现在的动作。',
        rules: [
          '结构：have/has + 过去分词（done）',
          'have 用于 I/you/we/they',
          'has 用于 he/she/it',
          '常与 already, yet, ever, never, just 连用',
          '与 for + 时间段 / since + 时间点连用'
        ],
        examples: [
          { en: 'I have finished my homework.', cn: '我已经完成了作业。' },
          { en: 'She has never been to Japan.', cn: '她从未去过日本。' },
          { en: 'They have lived here for ten years.', cn: '他们在这里住了十年了。' }
        ],
        commonMistakes: [
          { wrong: 'I have went to the store.', correct: 'I have gone to the store.', reason: '完成时中要用过去分词 gone，不是过去式 went' }
        ],
        exercises: [
          {
            question: 'She ___ (finish) her work already.',
            options: ['finish', 'finished', 'has finished', 'have finished'],
            correct: 2,
            explanation: 'already 常用于完成时，主语 She 是第三人称单数，用 has finished。'
          }
        ]
      },
      {
        id: 'tense-5',
        icon: '⏰',
        title: '一般将来时',
        category: 'tense',
        level: '⭐ 入门',
        shortDesc: '表示将要发生的动作',
        tags: ['基础', '常用'],
        concept: '一般将来时（Simple Future Tense）表示将来某个时间将要发生的动作或存在的状态。',
        rules: [
          'will + 动词原形（最常用）',
          'be going to + 动词原形（表示计划或预测）',
          'shall 用于第一人称（I/we）的疑问句',
          '现在进行时也可表示按计划发生的将来动作'
        ],
        examples: [
          { en: 'I will call you tomorrow.', cn: '我明天会给你打电话。' },
          { en: 'It is going to rain soon.', cn: '快要下雨了。' },
          { en: 'We are leaving next Monday.', cn: '我们下周一出发。' }
        ],
        exercises: [
          {
            question: 'There ___ (be) a meeting tomorrow afternoon.',
            options: ['is', 'will be', 'is going', 'be'],
            correct: 1,
            explanation: 'tomorrow afternoon 表示将来时间，用 will be。'
          }
        ]
      },
      // ===== 从句 =====
      {
        id: 'clause-1',
        icon: '📎',
        title: '定语从句',
        category: 'clause',
        level: '⭐⭐ 进阶',
        shortDesc: '修饰名词或代词的从句',
        tags: ['进阶', '重要', '写作'],
        concept: '定语从句（Attributive Clause）在句中作定语，修饰一个名词或代词。被修饰的词叫先行词，引导定语从句的词叫关系词。',
        rules: [
          '关系代词：that（人/物）, which（物）, who（人）, whom（人，宾格）, whose（所属）',
          '关系副词：when（时间）, where（地点）, why（原因）',
          '限制性定语从句：不可省略，去掉后句意不完整',
          '非限制性定语从句：用逗号隔开，去掉后句意仍完整',
          'that 不能用于非限制性定语从句'
        ],
        examples: [
          { en: 'The book that I read is interesting.', cn: '我读的那本书很有趣。' },
          { en: 'She is the girl who won the prize.', cn: '她就是获奖的那个女孩。' },
          { en: 'This is the house where I was born.', cn: '这就是我出生的房子。' }
        ],
        exercises: [
          {
            question: 'The man ___ is standing there is my teacher.',
            options: ['which', 'who', 'whom', 'whose'],
            correct: 1,
            explanation: '先行词 The man 是人，在从句中作主语，用 who。'
          }
        ]
      },
      {
        id: 'clause-2',
        icon: '📎',
        title: '状语从句',
        category: 'clause',
        level: '⭐⭐ 进阶',
        shortDesc: '修饰主句动词的从句',
        tags: ['进阶', '常用'],
        concept: '状语从句（Adverbial Clause）在句中作状语，修饰主句的动词、形容词或副词。根据功能可分为时间、原因、条件、让步、目的等类型。',
        rules: [
          '时间状语从句：when, while, as, before, after, until, since',
          '原因状语从句：because, since, as',
          '条件状语从句：if, unless, as long as',
          '让步状语从句：although, though, even though',
          '目的状语从句：so that, in order that',
          '结果状语从句：so...that, such...that'
        ],
        examples: [
          { en: 'When I arrived, she was cooking.', cn: '我到达时，她正在做饭。' },
          { en: 'If it rains, we will stay at home.', cn: '如果下雨，我们就待在家里。' },
          { en: 'Although he is tired, he keeps working.', cn: '虽然他很累，但他继续工作。' }
        ],
        exercises: [
          {
            question: '___ it rains tomorrow, we will cancel the picnic.',
            options: ['Because', 'If', 'Although', 'When'],
            correct: 1,
            explanation: '表示条件"如果明天下雨"，用 If 引导条件状语从句。'
          }
        ]
      },
      {
        id: 'clause-3',
        icon: '📎',
        title: '名词性从句',
        category: 'clause',
        level: '⭐⭐⭐ 高级',
        shortDesc: '在句中充当名词角色的从句',
        tags: ['高级', '学术'],
        concept: '名词性从句（Noun Clause）在句中充当名词的角色，可作主语、宾语、表语或同位语。包括主语从句、宾语从句、表语从句和同位语从句。',
        rules: [
          '主语从句：That he passed the exam surprised us.',
          '宾语从句：I think that she is right.',
          '表语从句：The problem is that we lack time.',
          '同位语从句：The news that he won is exciting.',
          'that 在宾语从句中可省略，其他从句中不可省略'
        ],
        examples: [
          { en: 'What he said is true.', cn: '他说的是真的。' },
          { en: 'I believe that she can do it.', cn: '我相信她能做得到。' },
          { en: 'The question is whether we should go.', cn: '问题是我们是否应该去。' }
        ],
        exercises: [
          {
            question: '___ he finished the work on time surprised everyone.',
            options: ['What', 'That', 'Which', 'If'],
            correct: 1,
            explanation: 'That 引导主语从句，从句"他按时完成了工作"是完整句子，用 That 引导。'
          }
        ]
      },
      // ===== 语态 =====
      {
        id: 'voice-1',
        icon: '🔊',
        title: '被动语态',
        category: 'voice',
        level: '⭐⭐ 进阶',
        shortDesc: '主语是动作的承受者',
        tags: ['进阶', '写作', '学术'],
        concept: '被动语态（Passive Voice）表示主语是动作的承受者，而不是执行者。当动作的执行者不重要或未知时，常用被动语态。',
        rules: [
          '结构：be + 过去分词（done）',
          '一般现在时：am/is/are + done',
          '一般过去时：was/were + done',
          '一般将来时：will be + done',
          '现在完成时：have/has been + done',
          '情态动词：can/must/should + be + done',
          '如需强调动作执行者，用 by + 执行者'
        ],
        examples: [
          { en: 'The cake was eaten by the dog.', cn: '蛋糕被狗吃了。' },
          { en: 'English is spoken all over the world.', cn: '全世界都说英语。' },
          { en: 'The meeting will be held next week.', cn: '会议将于下周举行。' }
        ],
        commonMistakes: [
          { wrong: 'The window was broke.', correct: 'The window was broken.', reason: '被动语态中要用过去分词 broken' }
        ],
        exercises: [
          {
            question: 'The letter ___ (write) by my grandmother.',
            options: ['wrote', 'was written', 'is writing', 'has written'],
            correct: 1,
            explanation: '信是被祖母写的，用被动语态 was written。'
          }
        ]
      },
      // ===== 语气 =====
      {
        id: 'mood-1',
        icon: '💭',
        title: '虚拟语气',
        category: 'mood',
        level: '⭐⭐⭐ 高级',
        shortDesc: '表示假设、愿望或非真实情况',
        tags: ['高级', '难点'],
        concept: '虚拟语气（Subjunctive Mood）用于表示假设、愿望、建议、要求等非真实情况。与事实相反或实现可能性很小的情况使用虚拟语气。',
        rules: [
          '与现在事实相反：if + 过去式（were），主句用 would/could + 动词原形',
          '与过去事实相反：if + had done，主句用 would/could + have done',
          '与将来事实相反：if + were to/should，主句用 would + 动词原形',
          'wish 后的宾语从句用虚拟语气',
          'as if/though 引导的从句可用虚拟语气',
          'suggest/order/require 等动词后的宾语从句用 (should) + 动词原形'
        ],
        examples: [
          { en: 'If I were you, I would study harder.', cn: '如果我是你，我会更努力学习。' },
          { en: 'If I had known, I would have helped you.', cn: '如果我早知道，我就帮你了。' },
          { en: 'I wish I could fly.', cn: '我希望我能飞。' }
        ],
        exercises: [
          {
            question: 'If I ___ (be) you, I would accept the offer.',
            options: ['am', 'was', 'were', 'be'],
            correct: 2,
            explanation: '与现在事实相反的虚拟语气中，be 动词统一用 were。'
          }
        ]
      },
      // ===== 词性 =====
      {
        id: 'pos-1',
        icon: '📝',
        title: '名词',
        category: 'part-of-speech',
        level: '⭐ 入门',
        shortDesc: '表示人、事物、地点或概念',
        tags: ['基础', '入门'],
        concept: '名词（Noun）是表示人、事物、地点、抽象概念等名称的词。名词可分为专有名词和普通名词，可数名词和不可数名词。',
        rules: [
          '可数名词有单复数形式，复数一般加 -s/-es',
          '不可数名词没有复数形式，用 much/little 修饰',
          '专有名词首字母大写',
          '名词所有格：\'s 或 of 结构',
          '抽象名词通常不可数'
        ],
        examples: [
          { en: 'I have two books.', cn: '我有两本书。' },
          { en: 'Water is essential for life.', cn: '水对生命至关重要。' },
          { en: 'This is Tom\'s car.', cn: '这是汤姆的车。' }
        ],
        exercises: [
          {
            question: 'How many ___ (child) are there in the room?',
            options: ['child', 'childs', 'children', 'childrens'],
            correct: 2,
            explanation: 'child 的复数形式是 children，属于不规则变化。'
          }
        ]
      },
      {
        id: 'pos-2',
        icon: '📝',
        title: '动词',
        category: 'part-of-speech',
        level: '⭐ 入门',
        shortDesc: '表示动作或状态',
        tags: ['基础', '核心'],
        concept: '动词（Verb）是表示动作、状态或存在的词。动词是句子的核心，决定了句子的基本结构。',
        rules: [
          '及物动词（vt.）后接宾语',
          '不及物动词（vi.）不接宾语',
          '系动词（be, become, seem 等）后接表语',
          '情态动词（can, must, should 等）后接动词原形',
          '助动词（do, have, be）帮助构成时态、语态'
        ],
        examples: [
          { en: 'She reads a book.（及物动词）', cn: '她读一本书。' },
          { en: 'He sleeps well.（不及物动词）', cn: '他睡得很好。' },
          { en: 'She is beautiful.（系动词）', cn: '她很漂亮。' }
        ],
        exercises: [
          {
            question: 'She can ___ (speak) three languages.',
            options: ['speak', 'speaks', 'speaking', 'spoke'],
            correct: 0,
            explanation: '情态动词 can 后接动词原形 speak。'
          }
        ]
      },
      {
        id: 'pos-3',
        icon: '📝',
        title: '形容词',
        category: 'part-of-speech',
        level: '⭐ 入门',
        shortDesc: '修饰名词，表示特征',
        tags: ['基础', '常用'],
        concept: '形容词（Adjective）用来修饰名词，表示人或事物的性质、特征或状态。形容词在句中可作定语、表语或补语。',
        rules: [
          '形容词放在名词前作定语',
          '系动词后作表语',
          '比较级：-er / more + 形容词',
          '最高级：-est / most + 形容词',
          '多个形容词的顺序：限定词→观点→大小→形状→新旧→颜色→来源→材料→用途'
        ],
        examples: [
          { en: 'She is a beautiful girl.', cn: '她是一个漂亮的女孩。' },
          { en: 'This book is more interesting than that one.', cn: '这本书比那本更有趣。' },
          { en: 'He is the tallest boy in the class.', cn: '他是班上最高的男孩。' }
        ],
        exercises: [
          {
            question: 'This is ___ (interesting) book I have ever read.',
            options: ['more interesting', 'most interesting', 'the most interesting', 'interesting'],
            correct: 2,
            explanation: 'ever read 表示比较范围是"所有读过的书"，用最高级 the most interesting。'
          }
        ]
      },
      {
        id: 'pos-4',
        icon: '📝',
        title: '副词',
        category: 'part-of-speech',
        level: '⭐ 入门',
        shortDesc: '修饰动词、形容词或其他副词',
        tags: ['基础', '常用'],
        concept: '副词（Adverb）用来修饰动词、形容词、其他副词或整个句子，表示时间、地点、方式、程度等。',
        rules: [
          '方式副词常以 -ly 结尾（quickly, carefully）',
          '频率副词：always, usually, often, sometimes, never',
          '程度副词：very, quite, extremely, almost',
          '副词的位置：be 动词之后，实义动词之前',
          '多个副词顺序：方式→地点→时间'
        ],
        examples: [
          { en: 'She sings beautifully.', cn: '她唱得很美。' },
          { en: 'I always get up early.', cn: '我总是早起。' },
          { en: 'He runs very fast.', cn: '他跑得非常快。' }
        ],
        exercises: [
          {
            question: 'She ___ (careful) put the vase on the table.',
            options: ['careful', 'carefully', 'carefulness', 'care'],
            correct: 1,
            explanation: '修饰动词 put 要用副词 carefully。'
          }
        ]
      },
      {
        id: 'pos-5',
        icon: '📝',
        title: '介词',
        category: 'part-of-speech',
        level: '⭐ 入门',
        shortDesc: '表示名词与其他词的关系',
        tags: ['基础', '易错'],
        concept: '介词（Preposition）表示名词或代词与其他词之间的关系，常用于表示时间、地点、方向、方式等。',
        rules: [
          '时间介词：at（时刻）, in（月份/年）, on（具体日期）',
          '地点介词：at（小地点）, in（大地点/空间内）, on（表面）',
          '方向介词：to, into, onto, towards',
          '方式介词：by, with, in',
          '介词后接名词/代词/动名词'
        ],
        examples: [
          { en: 'I will meet you at 3 o\'clock.', cn: '我三点钟见你。' },
          { en: 'She was born in May.', cn: '她出生在五月。' },
          { en: 'The book is on the table.', cn: '书在桌子上。' }
        ],
        exercises: [
          {
            question: 'I usually go to school ___ bus.',
            options: ['by', 'on', 'in', 'with'],
            correct: 0,
            explanation: '表示交通方式用 by + 交通工具。'
          }
        ]
      },
      // ===== 句型 =====
      {
        id: 'struct-1',
        icon: '🏗️',
        title: 'There be 句型',
        category: 'sentence-structure',
        level: '⭐ 入门',
        shortDesc: '表示"某处有某物"',
        tags: ['基础', '高频'],
        concept: 'There be 句型是英语中表示"存在"的常用结构，表示"某处有某物/某人"。be 动词的单复数由后面的主语决定。',
        rules: [
          'There is + 可数名词单数 / 不可数名词',
          'There are + 可数名词复数',
          '否定式：There isn\'t / aren\'t',
          '疑问式：Is / Are there...?',
          'There be 后可接多个名词时，be 动词与最近的名词保持一致（就近原则）'
        ],
        examples: [
          { en: 'There is a book on the desk.', cn: '桌子上有一本书。' },
          { en: 'There are many students in the classroom.', cn: '教室里有很多学生。' },
          { en: 'There is a pen and two books on the table.', cn: '桌子上有一支笔和两本书。' }
        ],
        exercises: [
          {
            question: 'There ___ (be) a cat and two dogs in the yard.',
            options: ['is', 'are', 'be', 'am'],
            correct: 0,
            explanation: '就近原则，a cat 是单数，所以用 There is。'
          }
        ]
      },
      {
        id: 'struct-2',
        icon: '🏗️',
        title: '比较结构',
        category: 'sentence-structure',
        level: '⭐⭐ 进阶',
        shortDesc: '比较两者或以上的差异',
        tags: ['进阶', '写作'],
        concept: '比较结构用于比较两个或多个事物之间的差异。英语中有原级比较、比较级和最高级三种比较形式。',
        rules: [
          '原级比较：as + 形容词/副词原级 + as',
          '比较级：形容词/副词比较级 + than',
          '最高级：the + 形容词/副词最高级 + 比较范围',
          '越来越...：比较级 + and + 比较级',
          '越...越...：the + 比较级, the + 比较级'
        ],
        examples: [
          { en: 'She is as tall as her sister.', cn: '她和她姐姐一样高。' },
          { en: 'This book is more interesting than that one.', cn: '这本书比那本有趣。' },
          { en: 'The more you read, the more you learn.', cn: '你读得越多，学得越多。' }
        ],
        exercises: [
          {
            question: 'She runs ___ (fast) than her brother.',
            options: ['fast', 'faster', 'fastest', 'more fast'],
            correct: 1,
            explanation: 'than 是比较级的标志，fast 的比较级是 faster。'
          }
        ]
      },
      {
        id: 'struct-3',
        icon: '🏗️',
        title: '强调句',
        category: 'sentence-structure',
        level: '⭐⭐⭐ 高级',
        shortDesc: '强调句子中的某个成分',
        tags: ['高级', '修辞'],
        concept: '强调句（Emphatic Structure）用于强调句子中的某个成分，最常见的是 It is/was...that... 结构。',
        rules: [
          'It is/was + 被强调部分 + that/who + 其余部分',
          '强调人时可用 who 代替 that',
          '不能强调谓语动词',
          '强调谓语动词用 do/does/did + 动词原形'
        ],
        examples: [
          { en: 'It was yesterday that I met her.', cn: '我是昨天遇见她的。' },
          { en: 'It is Tom who helped me.', cn: '是汤姆帮助了我。' },
          { en: 'I do believe you are right.', cn: '我确实相信你是对的。' }
        ],
        exercises: [
          {
            question: 'It was in the park ___ I found the key.',
            options: ['which', 'that', 'where', 'what'],
            correct: 1,
            explanation: '强调句结构 It was...that...，强调地点状语 in the park。'
          }
        ]
      },
      // ===== 标点 =====
      {
        id: 'punct-1',
        icon: '🔖',
        title: '标点符号用法',
        category: 'punctuation',
        level: '⭐ 入门',
        shortDesc: '英语标点符号的正确使用',
        tags: ['基础', '写作'],
        concept: '标点符号（Punctuation）是书面语中表示停顿、语气和结构的符号。正确使用标点符号能让文章更清晰、易读。',
        rules: [
          '句号（.）：用于陈述句和祈使句末尾',
          '问号（?）：用于疑问句末尾',
          '感叹号（!）：用于感叹句和强烈语气',
          '逗号（,）：分隔并列成分、状语从句后、非限制性定语从句前',
          '分号（;）：连接两个相关但独立的句子',
          '冒号（:）：引出解释、列举或引语',
          '引号（""）：表示直接引语或特殊含义',
          '撇号（\'）：表示所有格或缩写'
        ],
        examples: [
          { en: 'I like reading, writing, and painting.', cn: '我喜欢阅读、写作和绘画。' },
          { en: 'She said, "I will be there soon."', cn: '她说："我马上到。"' },
          { en: 'It\'s Tom\'s book.', cn: '这是汤姆的书。' }
        ],
        exercises: [
          {
            question: 'Which sentence uses punctuation correctly?',
            options: [
              'I like apples oranges and bananas.',
              'I like apples, oranges, and bananas.',
              'I like apples oranges, and bananas.',
              'I like, apples oranges and bananas.'
            ],
            correct: 1,
            explanation: '并列三个以上名词时，用逗号分隔，最后两个之间加 and。'
          }
        ]
      }
    ],
    filteredGrammar: [],
    // 6天搞定英语所有语法 - 提取的章节
    extractedChapters: grammarExtracted
  },

  onLoad() {
    this.filterGrammar()
  },

  // 搜索输入
  onSearchInput(e) {
    const keyword = e.detail.value
    this.setData({ searchKeyword: keyword })
    this.filterGrammar()
  },

  // 执行搜索
  doSearch() {
    this.filterGrammar()
  },

  // 清除搜索
  clearSearch() {
    this.setData({ searchKeyword: '' })
    this.filterGrammar()
  },

  // 选择分类
  selectCategory(e) {
    const category = e.currentTarget.dataset.category
    console.log('selectCategory:', category)
    this.data.selectedCategory = category
    this.setData({ selectedCategory: category })
    console.log('selectedCategory updated:', this.data.selectedCategory)
    this.filterGrammar()
  },

  // 过滤语法列表
  filterGrammar() {
    const { searchKeyword, selectedCategory, grammarData } = this.data
    let filtered = grammarData

    console.log('filterGrammar - selectedCategory:', selectedCategory, 'total:', grammarData.length)

    // 按分类过滤
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(item => item.category === selectedCategory)
      console.log('filterGrammar - filtered by category:', filtered.length, 'items')
    }

    // 按关键词搜索
    if (searchKeyword.trim()) {
      const keyword = searchKeyword.trim().toLowerCase()
      filtered = filtered.filter(item => 
        item.title.toLowerCase().includes(keyword) ||
        item.shortDesc.toLowerCase().includes(keyword) ||
        item.tags.some(tag => tag.toLowerCase().includes(keyword)) ||
        item.rules.some(rule => rule.toLowerCase().includes(keyword))
      )
    }

    console.log('filterGrammar - final filtered:', filtered.length, 'items')
    this.setData({ filteredGrammar: filtered })
  },

  // 打开语法详情
  openGrammarDetail(e) {
    const id = e.currentTarget.dataset.id
    const detail = this.data.grammarData.find(item => item.id === id)
    if (detail) {
      const exercises = (detail.exercises || []).map(ex => ({
        ...ex,
        selected: undefined,
        showAnswer: false
      }))
      this.setData({
        currentDetail: { ...detail, exercises },
        showDetail: true
      })
    }
  },

  // 关闭详情
  closeDetail() {
    this.setData({ showDetail: false })
  },

  // 打开6天搞定语法章节详情
  openExtractedDetail(e) {
    const id = e.currentTarget.dataset.id
    const detail = this.data.extractedChapters.find(item => item.id === id)
    if (detail) {
      this.setData({
        currentExtractedDetail: detail,
        showExtractedDetail: true
      })
    }
  },

  // 关闭提取的语法详情
  closeExtractedDetail() {
    this.setData({ showExtractedDetail: false })
  },

  // 选择练习选项
  selectExerciseOption(e) {
    const { eidx, oidx } = e.currentTarget.dataset
    const exercises = [...this.data.currentDetail.exercises]
    
    if (exercises[eidx].showAnswer) return

    exercises[eidx] = {
      ...exercises[eidx],
      selected: oidx,
      showAnswer: true
    }

    const currentDetail = { ...this.data.currentDetail, exercises }
    this.setData({ currentDetail })

    const isCorrect = oidx === exercises[eidx].correct
    wx.showToast({ 
      title: isCorrect ? '✅ 回答正确！' : '❌ 再想想哦~', 
      icon: 'none',
      duration: 1500
    })
  },

  // 分享
  onShareAppMessage() {
    return {
      title: '可可英语 - 语法宝典，系统学语法',
      path: '/pages/grammar/grammar'
    }
  },

  onShareTimeline() {
    return {
      title: '可可英语 - 语法宝典'
    }
  }
})
