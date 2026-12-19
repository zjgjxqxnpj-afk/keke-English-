#!/usr/bin/env python3
"""
从 Collins Amazing 系列书籍中提取 300 个生活化句子
用于听句学习页面
"""

import re
import random

# 读取 collins_books.js
with open('/Users/yaojiangqi/Documents/keke-app/data/collins_books.js', 'r', encoding='utf-8') as f:
    content = f.read()

# 用正则提取所有书籍内容
# 每本书的结构: {"id": "...", "title": "...", ..., "content": [{"chapter": N, "title": "...", "text": "..."}, ...]}
# 我们直接提取所有 text 字段的内容

# 提取所有 text 字段
text_pattern = re.compile(r'"text":\s*"((?:[^"\\]|\\.)*)"')
texts = text_pattern.findall(content)

print(f"提取了 {len(texts)} 个章节的文本")

# 主题分类关键词
TOPIC_KEYWORDS = {
    'daily': {
        'name': '日常起居',
        'emoji': '🌅',
        'keywords': ['woke up', 'got up', 'went to bed', 'breakfast', 'lunch', 'dinner', 'ate', 'drank',
                     'morning', 'evening', 'night', 'home', 'house', 'room', 'door', 'window',
                     'bed', 'sleep', 'rest', 'food', 'water', 'table', 'chair']
    },
    'family': {
        'name': '家庭与人际',
        'emoji': '👨‍👩‍👧‍👦',
        'keywords': ['mother', 'father', 'parent', 'brother', 'sister', 'wife', 'husband', 'child',
                     'family', 'friend', 'love', 'married', 'marry', 'baby', 'son', 'daughter',
                     'home', 'together', 'help', 'care']
    },
    'travel': {
        'name': '出行与旅行',
        'emoji': '🚗',
        'keywords': ['travel', 'journey', 'trip', 'road', 'ship', 'boat', 'sail', 'fly', 'flew',
                     'drive', 'drove', 'ride', 'rode', 'walk', 'arrive', 'leave', 'visit',
                     'city', 'country', 'place', 'sea', 'ocean', 'island', 'mountain']
    },
    'work': {
        'name': '工作与学习',
        'emoji': '💼',
        'keywords': ['work', 'job', 'study', 'learn', 'school', 'university', 'college', 'teacher',
                     'student', 'professor', 'office', 'company', 'business', 'factory',
                     'earn', 'money', 'career', 'success', 'achieve']
    },
    'health': {
        'name': '健康与运动',
        'emoji': '🏥',
        'keywords': ['doctor', 'hospital', 'ill', 'sick', 'pain', 'health', 'medicine', 'disease',
                     'walk', 'run', 'exercise', 'strong', 'body', 'hurt', 'injured', 'recover',
                     'die', 'death', 'alive', 'life']
    },
    'nature': {
        'name': '自然与环境',
        'emoji': '🌍',
        'keywords': ['sun', 'moon', 'star', 'sky', 'rain', 'snow', 'wind', 'weather', 'cold', 'hot',
                     'tree', 'flower', 'river', 'sea', 'ocean', 'mountain', 'desert', 'forest',
                     'animal', 'bird', 'fish', 'horse', 'dog', 'cat']
    },
    'emotion': {
        'name': '情感与表达',
        'emoji': '💭',
        'keywords': ['happy', 'sad', 'angry', 'afraid', 'surprised', 'excited', 'wonderful',
                     'beautiful', 'love', 'hate', 'hope', 'dream', 'believe', 'think', 'feel',
                     'want', 'wish', 'enjoy', 'pleased', 'proud']
    },
    'daily_life': {
        'name': '日常生活',
        'emoji': '🏠',
        'keywords': ['lived', 'lives', 'born', 'grew up', 'spent', 'time', 'day', 'year', 'old',
                     'young', 'often', 'always', 'never', 'sometimes', 'usually',
                     'read', 'write', 'draw', 'paint', 'play', 'music', 'dance', 'sing']
    }
}

def classify_sentence(sentence):
    """根据关键词对句子进行分类"""
    lower = sentence.lower()
    scores = {}
    for topic, info in TOPIC_KEYWORDS.items():
        score = 0
        for kw in info['keywords']:
            if kw in lower:
                score += 1
        if score > 0:
            scores[topic] = score
    
    if scores:
        return max(scores, key=scores.get)
    return 'daily_life'


def is_life_sentence(sentence):
    """判断句子是否生活化"""
    if len(sentence) < 15 or len(sentence) > 200:
        return False
    
    lower = sentence.lower()
    
    # 排除太专业的句子
    professional_patterns = [
        r'\b(equation|formula|calculation|mathematical|geometry|calculus)\b',
        r'\b(patent|invention patent|copyright|trademark)\b',
        r'\b(anatomy|dissect|specimen|pathology)\b',
        r'\b(parliament|legislation|constitutional|amendment)\b',
        r'\b(algorithm|programming|code|software)\b',
        r'\b(chemical|compound|molecule|element|acid)\b',
        r'\b(warfare|battlefield|military strategy|artillery)\b',
        r'\b(monastery|monk|nun|pope|cardinal|bishop)\b',
        r'\b(astronomy|telescope|orbit|planet|celestial)\b',
    ]
    
    for pattern in professional_patterns:
        if re.search(pattern, lower):
            return False
    
    # 排除包含太多数字/年份的句子
    year_count = len(re.findall(r'\b\d{4}\b', sentence))
    if year_count > 2:
        return False
    
    # 排除太短的专有名词密集的句子
    proper_noun_pattern = r'\b[A-Z][a-z]{2,}\b'
    proper_nouns = re.findall(proper_noun_pattern, sentence)
    if len(proper_nouns) > 3 and len(sentence) < 60:
        return False
    
    return True


def extract_sentences_from_text(text):
    """从文本中提取句子"""
    # 按句号、问号、感叹号分割
    raw_sentences = re.split(r'(?<=[.!?])\s+', text)
    
    sentences = []
    for s in raw_sentences:
        s = s.strip()
        # 清理多余空格
        s = re.sub(r'\s+', ' ', s)
        # 去掉引号
        s = s.strip('"\'""''')
        
        if is_life_sentence(s):
            sentences.append(s)
    
    return sentences


def main():
    all_sentences = []
    
    for text in texts:
        # 解码转义字符
        text = text.replace('\\n', '\n').replace('\\t', ' ').replace('\\r', '')
        
        extracted = extract_sentences_from_text(text)
        
        for s in extracted:
            topic = classify_sentence(s)
            all_sentences.append({
                'english': s,
                'topic': topic,
                'topic_name': TOPIC_KEYWORDS[topic]['name'],
                'topic_emoji': TOPIC_KEYWORDS[topic]['emoji'],
            })
    
    print(f"总共提取了 {len(all_sentences)} 个句子")
    
    # 按主题统计
    topic_counts = {}
    for s in all_sentences:
        t = s['topic']
        topic_counts[t] = topic_counts.get(t, 0) + 1
    
    print("\n各主题数量:")
    for t, c in sorted(topic_counts.items(), key=lambda x: -x[1]):
        print(f"  {TOPIC_KEYWORDS[t]['emoji']} {TOPIC_KEYWORDS[t]['name']}: {c}")
    
    # 按主题均匀采样 300 句
    target_per_topic = 300 // len(TOPIC_KEYWORDS)
    selected = []
    
    for topic in TOPIC_KEYWORDS:
        topic_sentences = [s for s in all_sentences if s['topic'] == topic]
        random.shuffle(topic_sentences)
        
        take = min(len(topic_sentences), target_per_topic)
        selected.extend(topic_sentences[:take])
        print(f"  {TOPIC_KEYWORDS[topic]['emoji']} {TOPIC_KEYWORDS[topic]['name']}: 提取 {take}/{len(topic_sentences)} 句")
    
    # 如果不够 300，从剩余中补充
    if len(selected) < 300:
        remaining = [s for s in all_sentences if s not in selected]
        random.shuffle(remaining)
        needed = 300 - len(selected)
        selected.extend(remaining[:needed])
        print(f"\n补充了 {needed} 句")
    
    # 重新编号
    for i, s in enumerate(selected):
        s['id'] = f's{i+1:04d}'
    
    print(f"\n最终选取了 {len(selected)} 个句子")
    
    # 生成 JS 文件
    output = '// 可可英语 - 听句学习数据（从 Collins 读物中提取）\n'
    output += '// 共 300 个生活化句子，按主题分类\n\n'
    output += 'const listenSentences = [\n'
    
    for s in selected:
        english = s['english'].replace("'", "\\'").replace('"', '\\"')
        output += f'  {{\n'
        output += f'    id: "{s["id"]}",\n'
        output += f'    english: "{english}",\n'
        output += f'    chinese: "",\n'
        output += f'    topic: "{s["topic"]}",\n'
        output += f'    topicName: "{s["topic_name"]}",\n'
        output += f'    topicEmoji: "{s["topic_emoji"]}",\n'
        output += f'  }},\n'
    
    output += '];\n\n'
    output += 'module.exports = { listenSentences };\n'
    
    with open('/Users/yaojiangqi/Documents/keke-app/data/listen_sentences.js', 'w', encoding='utf-8') as f:
        f.write(output)
    
    print(f"\n已生成 data/listen_sentences.js")


if __name__ == '__main__':
    main()
