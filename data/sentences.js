/**
 * 可可英语 - 句子学习数据
 * 30+ 实用日常英语句子
 */

const sentences = [
  {
    id: 's001',
    english: 'Could you please tell me where the nearest subway station is?',
    chinese: '你能告诉我最近的地铁站在哪里吗？',
    image: '/images/sentences/subway.jpg',
    audio: '/audio/sentences/s001.mp3',
    tags: ['日常问路', '礼貌用语'],
    grammar: ['疑问句', '情态动词'],
    difficulty: 2,
    category: 'daily'
  },
  {
    id: 's002',
    english: 'I would like to order a cup of coffee with milk, please.',
    chinese: '我想要一杯加牛奶的咖啡。',
    image: '/images/sentences/coffee.jpg',
    audio: '/audio/sentences/s002.mp3',
    tags: ['餐厅', '点餐'],
    grammar: ['情态动词', '介词'],
    difficulty: 1,
    category: 'daily'
  },
  {
    id: 's003',
    english: 'What time does the movie start this evening?',
    chinese: '今晚电影什么时候开始？',
    image: '/images/sentences/movie.jpg',
    audio: '/audio/sentences/s003.mp3',
    tags: ['娱乐', '时间询问'],
    grammar: ['疑问句', '一般现在时'],
    difficulty: 1,
    category: 'daily'
  },
  {
    id: 's004',
    english: 'I have been learning English for three years.',
    chinese: '我已经学了三年英语了。',
    image: '/images/sentences/study.jpg',
    audio: '/audio/sentences/s004.mp3',
    tags: ['学习', '经历'],
    grammar: ['现在完成进行时', '介词'],
    difficulty: 3,
    category: 'study'
  },
  {
    id: 's005',
    english: 'If it rains tomorrow, we will stay at home and watch movies.',
    chinese: '如果明天下雨，我们就待在家里看电影。',
    image: '/images/sentences/rain.jpg',
    audio: '/audio/sentences/s005.mp3',
    tags: ['天气', '条件'],
    grammar: ['条件状语从句', '一般将来时'],
    difficulty: 3,
    category: 'daily'
  },
  {
    id: 's006',
    english: 'She is the most talented musician I have ever met.',
    chinese: '她是我见过的最有才华的音乐家。',
    image: '/images/sentences/music.jpg',
    audio: '/audio/sentences/s006.mp3',
    tags: ['赞美', '音乐'],
    grammar: ['最高级', '定语从句'],
    difficulty: 3,
    category: 'expression'
  },
  {
    id: 's007',
    english: 'Would you mind opening the window? It is a bit stuffy in here.',
    chinese: '你介意开一下窗户吗？这里有点闷。',
    image: '/images/sentences/window.jpg',
    audio: '/audio/sentences/s007.mp3',
    tags: ['礼貌请求', '日常'],
    grammar: ['情态动词', '动名词'],
    difficulty: 2,
    category: 'daily'
  },
  {
    id: 's008',
    english: 'I used to live in a small town when I was a child.',
    chinese: '我小时候住在一个小镇上。',
    image: '/images/sentences/town.jpg',
    audio: '/audio/sentences/s008.mp3',
    tags: ['回忆', '过去'],
    grammar: ['used to', '一般过去时'],
    difficulty: 2,
    category: 'story'
  },
  {
    id: 's009',
    english: 'The book that you lent me last week is really fascinating.',
    chinese: '你上周借给我的那本书真的很有趣。',
    image: '/images/sentences/book.jpg',
    audio: '/audio/sentences/s009.mp3',
    tags: ['阅读', '感谢'],
    grammar: ['定语从句', '一般过去时'],
    difficulty: 3,
    category: 'study'
  },
  {
    id: 's010',
    english: 'I am looking forward to hearing from you soon.',
    chinese: '我期待很快收到你的回信。',
    image: '/images/sentences/letter.jpg',
    audio: '/audio/sentences/s010.mp3',
    tags: ['书信', '期待'],
    grammar: ['动名词', '短语动词'],
    difficulty: 2,
    category: 'expression'
  },
  {
    id: 's011',
    english: 'You had better take an umbrella with you in case it rains.',
    chinese: '你最好带把伞，以防下雨。',
    image: '/images/sentences/umbrella.jpg',
    audio: '/audio/sentences/s011.mp3',
    tags: ['建议', '天气'],
    grammar: ['情态动词', '目的状语从句'],
    difficulty: 2,
    category: 'daily'
  },
  {
    id: 's012',
    english: 'Not only does she speak English fluently, but she also speaks French.',
    chinese: '她不仅英语说得很流利，还会说法语。',
    image: '/images/sentences/language.jpg',
    audio: '/audio/sentences/s012.mp3',
    tags: ['语言', '赞美'],
    grammar: ['倒装句', '并列结构'],
    difficulty: 4,
    category: 'expression'
  },
  {
    id: 's013',
    english: 'By the time we arrived, the train had already left.',
    chinese: '我们到达的时候，火车已经开走了。',
    image: '/images/sentences/train.jpg',
    audio: '/audio/sentences/s013.mp3',
    tags: ['交通', '过去'],
    grammar: ['过去完成时', '时间状语从句'],
    difficulty: 4,
    category: 'story'
  },
  {
    id: 's014',
    english: 'Could you give me a hand with these heavy boxes?',
    chinese: '你能帮我搬一下这些重箱子吗？',
    image: '/images/sentences/boxes.jpg',
    audio: '/audio/sentences/s014.mp3',
    tags: ['请求帮助', '日常'],
    grammar: ['情态动词', '短语动词'],
    difficulty: 1,
    category: 'daily'
  },
  {
    id: 's015',
    english: 'I wish I could travel around the world someday.',
    chinese: '我希望有一天能环游世界。',
    image: '/images/sentences/travel.jpg',
    audio: '/audio/sentences/s015.mp3',
    tags: ['愿望', '旅行'],
    grammar: ['虚拟语气', '情态动词'],
    difficulty: 3,
    category: 'expression'
  },
  {
    id: 's016',
    english: 'The more you practice, the better you will become.',
    chinese: '你练习得越多，就会变得越好。',
    image: '/images/sentences/practice.jpg',
    audio: '/audio/sentences/s016.mp3',
    tags: ['鼓励', '学习'],
    grammar: ['比较级', 'the more...the more'],
    difficulty: 3,
    category: 'study'
  },
  {
    id: 's017',
    english: 'I am used to getting up early in the morning.',
    chinese: '我习惯早上早起。',
    image: '/images/sentences/morning.jpg',
    audio: '/audio/sentences/s017.mp3',
    tags: ['习惯', '日常'],
    grammar: ['be used to', '动名词'],
    difficulty: 2,
    category: 'daily'
  },
  {
    id: 's018',
    english: 'He was so tired that he fell asleep immediately.',
    chinese: '他太累了，立刻就睡着了。',
    image: '/images/sentences/sleep.jpg',
    audio: '/audio/sentences/s018.mp3',
    tags: ['状态', '结果'],
    grammar: ['so...that', '结果状语从句'],
    difficulty: 2,
    category: 'story'
  },
  {
    id: 's019',
    english: 'No matter what happens, I will always be there for you.',
    chinese: '无论发生什么，我都会一直在你身边。',
    image: '/images/sentences/support.jpg',
    audio: '/audio/sentences/s019.mp3',
    tags: ['情感', '承诺'],
    grammar: ['让步状语从句', '一般将来时'],
    difficulty: 3,
    category: 'expression'
  },
  {
    id: 's020',
    english: 'This is the first time I have ever been to a concert.',
    chinese: '这是我第一次去听音乐会。',
    image: '/images/sentences/concert.jpg',
    audio: '/audio/sentences/s020.mp3',
    tags: ['经历', '娱乐'],
    grammar: ['现在完成时', '序数词'],
    difficulty: 2,
    category: 'story'
  },
  {
    id: 's021',
    english: 'I would rather stay home than go out in this weather.',
    chinese: '这种天气我宁愿待在家里也不愿出去。',
    image: '/images/sentences/home.jpg',
    audio: '/audio/sentences/s021.mp3',
    tags: ['偏好', '天气'],
    grammar: ['would rather', '比较结构'],
    difficulty: 3,
    category: 'daily'
  },
  {
    id: 's022',
    english: 'The restaurant where we had dinner last night was amazing.',
    chinese: '我们昨晚吃晚饭的那家餐厅棒极了。',
    image: '/images/sentences/restaurant.jpg',
    audio: '/audio/sentences/s022.mp3',
    tags: ['餐厅', '评价'],
    grammar: ['定语从句', '关系副词'],
    difficulty: 3,
    category: 'daily'
  },
  {
    id: 's023',
    english: 'It is said that exercising regularly can improve your memory.',
    chinese: '据说定期锻炼可以改善记忆力。',
    image: '/images/sentences/exercise.jpg',
    audio: '/audio/sentences/s023.mp3',
    tags: ['健康', '建议'],
    grammar: ['主语从句', '情态动词'],
    difficulty: 4,
    category: 'study'
  },
  {
    id: 's024',
    english: 'I apologize for being late. The traffic was terrible.',
    chinese: '我为迟到道歉。交通太糟糕了。',
    image: '/images/sentences/traffic.jpg',
    audio: '/audio/sentences/s024.mp3',
    tags: ['道歉', '交通'],
    grammar: ['介词', '一般过去时'],
    difficulty: 1,
    category: 'daily'
  },
  {
    id: 's025',
    english: 'She suggested that we should take a different approach.',
    chinese: '她建议我们采取不同的方法。',
    image: '/images/sentences/meeting.jpg',
    audio: '/audio/sentences/s025.mp3',
    tags: ['建议', '工作'],
    grammar: ['虚拟语气', '宾语从句'],
    difficulty: 4,
    category: 'expression'
  },
  {
    id: 's026',
    english: 'Having finished his homework, he went out to play basketball.',
    chinese: '做完作业后，他出去打篮球了。',
    image: '/images/sentences/basketball.jpg',
    audio: '/audio/sentences/s026.mp3',
    tags: ['学习', '运动'],
    grammar: ['分词结构', '非谓语动词'],
    difficulty: 4,
    category: 'story'
  },
  {
    id: 's027',
    english: 'Can you tell me what this word means in English?',
    chinese: '你能告诉我这个单词用英语怎么说吗？',
    image: '/images/sentences/dictionary.jpg',
    audio: '/audio/sentences/s027.mp3',
    tags: ['学习', '提问'],
    grammar: ['宾语从句', '疑问句'],
    difficulty: 1,
    category: 'study'
  },
  {
    id: 's028',
    english: 'Despite the heavy rain, they continued their journey.',
    chinese: '尽管下着大雨，他们还是继续了旅程。',
    image: '/images/sentences/journey.jpg',
    audio: '/audio/sentences/s028.mp3',
    tags: ['坚持', '旅行'],
    grammar: ['介词', '让步'],
    difficulty: 3,
    category: 'story'
  },
  {
    id: 's029',
    english: 'I really enjoy listening to music while I am working.',
    chinese: '我真的很喜欢在工作时听音乐。',
    image: '/images/sentences/headphone.jpg',
    audio: '/audio/sentences/s029.mp3',
    tags: ['爱好', '工作'],
    grammar: ['动名词', '时间状语从句'],
    difficulty: 2,
    category: 'daily'
  },
  {
    id: 's030',
    english: 'Never have I seen such a beautiful sunset before.',
    chinese: '我从未见过如此美丽的日落。',
    image: '/images/sentences/sunset.jpg',
    audio: '/audio/sentences/s030.mp3',
    tags: ['感叹', '自然'],
    grammar: ['倒装句', '现在完成时'],
    difficulty: 4,
    category: 'expression'
  },
  {
    id: 's031',
    english: 'You don\'t need to worry about the exam if you have prepared well.',
    chinese: '如果你准备充分了，就不需要担心考试。',
    image: '/images/sentences/exam.jpg',
    audio: '/audio/sentences/s031.mp3',
    tags: ['考试', '安慰'],
    grammar: ['条件状语从句', '情态动词'],
    difficulty: 2,
    category: 'study'
  },
  {
    id: 's032',
    english: 'The reason why he was late is that he missed the bus.',
    chinese: '他迟到的原因是他错过了公交车。',
    image: '/images/sentences/bus.jpg',
    audio: '/audio/sentences/s032.mp3',
    tags: ['原因', '交通'],
    grammar: ['表语从句', '定语从句'],
    difficulty: 3,
    category: 'story'
  },
  {
    id: 's033',
    english: 'Please remind me to buy some groceries on the way home.',
    chinese: '请提醒我在回家的路上买些杂货。',
    image: '/images/sentences/groceries.jpg',
    audio: '/audio/sentences/s033.mp3',
    tags: ['提醒', '日常'],
    grammar: ['非谓语动词', '祈使句'],
    difficulty: 1,
    category: 'daily'
  },
  {
    id: 's034',
    english: 'It is no use crying over spilt milk.',
    chinese: '覆水难收。/ 不要为打翻的牛奶哭泣。',
    image: '/images/sentences/milk.jpg',
    audio: '/audio/sentences/s034.mp3',
    tags: ['谚语', '安慰'],
    grammar: ['动名词', '固定句型'],
    difficulty: 3,
    category: 'proverb'
  },
  {
    id: 's035',
    english: 'As long as you keep trying, you will eventually succeed.',
    chinese: '只要你不断尝试，最终一定会成功。',
    image: '/images/sentences/success.jpg',
    audio: '/audio/sentences/s035.mp3',
    tags: ['鼓励', '坚持'],
    grammar: ['条件状语从句', '一般将来时'],
    difficulty: 2,
    category: 'expression'
  }
];

/**
 * 按分类获取句子
 * @param {string} category - 分类
 * @returns {Array}
 */
function getSentencesByCategory(category) {
  if (!category) return sentences;
  return sentences.filter(s => s.category === category);
}

/**
 * 按难度获取句子
 * @param {number} level - 难度 1-5
 * @returns {Array}
 */
function getSentencesByDifficulty(level) {
  return sentences.filter(s => s.difficulty === level);
}

/**
 * 按标签搜索句子
 * @param {string} tag
 * @returns {Array}
 */
function searchSentencesByTag(tag) {
  const keyword = tag.toLowerCase();
  return sentences.filter(s =>
    s.tags.some(t => t.includes(keyword)) ||
    s.english.toLowerCase().includes(keyword) ||
    s.chinese.includes(keyword)
  );
}

/**
 * 获取随机句子
 * @param {number} count - 数量
 * @returns {Array}
 */
function getRandomSentences(count = 1) {
  const shuffled = [...sentences].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

/**
 * 获取今日推荐句子
 * @returns {Object}
 */
function getDailySentence() {
  const today = new Date();
  const index = today.getDate() % sentences.length;
  return sentences[index];
}

/**
 * 获取所有分类
 * @returns {Array}
 */
function getCategories() {
  const cats = [...new Set(sentences.map(s => s.category))];
  const catNames = {
    daily: '日常用语',
    study: '学习相关',
    expression: '情感表达',
    story: '叙事描述',
    proverb: '谚语俗语'
  };
  return cats.map(c => ({
    key: c,
    name: catNames[c] || c,
    count: sentences.filter(s => s.category === c).length
  }));
}

module.exports = {
  sentences,
  getSentencesByCategory,
  getSentencesByDifficulty,
  searchSentencesByTag,
  getRandomSentences,
  getDailySentence,
  getCategories
};
