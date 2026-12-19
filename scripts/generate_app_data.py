#!/usr/bin/env python3
"""
将docx提取的数据整合成小程序可用的JS数据文件
"""
import json

def load_extracted():
    with open('data/docx_extracted.json', 'r', encoding='utf-8') as f:
        return json.load(f)

def generate_grammar_js(data):
    """生成语法数据JS文件"""
    grammar = data['grammar']
    
    lines = []
    lines.append('/**')
    lines.append(' * 可可英语 - 语法规则数据（含6天搞定英语所有语法内容）')
    lines.append(' */')
    lines.append('')
    lines.append('const grammarPoints = [')
    
    for i, g in enumerate(grammar):
        lines.append('  {')
        lines.append(f'    id: "{g["id"]}",')
        lines.append(f'    title: "{g["title"]}",')
        # 转义内容中的引号
        content = g["content"].replace('"', '\\"').replace("'", "\\'")
        lines.append(f'    content: "{content}",')
        lines.append(f'    difficulty: {g["difficulty"]},')
        lines.append(f'    category: "{g["category"]}"')
        lines.append('  },' if i < len(grammar) - 1 else '  }')
    
    lines.append('];')
    lines.append('')
    lines.append('module.exports = grammarPoints;')
    
    return '\n'.join(lines)

def generate_reading_js(data):
    """生成朗读数据JS文件"""
    reading = data['reading']
    
    lines = []
    lines.append('/**')
    lines.append(' * 可可英语 - 50天英语朗读数据')
    lines.append(' */')
    lines.append('')
    lines.append('const readingData = [')
    
    for i, r in enumerate(reading):
        content = r["content"].replace('"', '\\"').replace("'", "\\'")
        title = r["title"].replace('"', '\\"').replace("'", "\\'")
        lines.append('  {')
        lines.append(f'    id: "{r["id"]}",')
        lines.append(f'    day: {r["day"]},')
        lines.append(f'    title: "{title}",')
        lines.append(f'    content: "{content}",')
        lines.append(f'    category: "{r["category"]}"')
        lines.append('  },' if i < len(reading) - 1 else '  }')
    
    lines.append('];')
    lines.append('')
    lines.append('module.exports = readingData;')
    
    return '\n'.join(lines)

def generate_oxford_js(data):
    """生成牛津3000词数据JS文件"""
    words = data['oxford3000']
    
    lines = []
    lines.append('/**')
    lines.append(' * 可可英语 - Oxford 3000 核心词汇表')
    lines.append(' */')
    lines.append('')
    lines.append('const oxford3000 = [')
    
    for i, w in enumerate(words):
        pos = w["pos"].replace('"', '\\"')
        lines.append(f'  {{ word: "{w["word"]}", pos: "{pos}", level: "{w["level"]}" }},')
    
    lines.append('];')
    lines.append('')
    lines.append('module.exports = oxford3000;')
    
    return '\n'.join(lines)

def main():
    data = load_extracted()
    
    print("=" * 50)
    print("生成小程序数据文件...")
    print("=" * 50)
    
    # 1. 语法
    print("\n1. 生成语法数据...")
    grammar_js = generate_grammar_js(data)
    with open('data/grammar_extracted.js', 'w', encoding='utf-8') as f:
        f.write(grammar_js)
    print(f"   已保存到 data/grammar_extracted.js ({len(data['grammar'])} 条)")
    
    # 2. 朗读
    print("\n2. 生成朗读数据...")
    reading_js = generate_reading_js(data)
    with open('data/reading_extracted.js', 'w', encoding='utf-8') as f:
        f.write(reading_js)
    print(f"   已保存到 data/reading_extracted.js ({len(data['reading'])} 条)")
    
    # 3. 牛津3000词
    print("\n3. 生成牛津3000词数据...")
    oxford_js = generate_oxford_js(data)
    with open('data/oxford3000.js', 'w', encoding='utf-8') as f:
        f.write(oxford_js)
    print(f"   已保存到 data/oxford3000.js ({len(data['oxford3000'])} 条)")
    
    print("\n✅ 所有数据文件生成完成！")

if __name__ == '__main__':
    main()
