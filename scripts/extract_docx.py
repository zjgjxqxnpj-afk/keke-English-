#!/usr/bin/env python3
"""
提取docx文件内容并生成小程序数据文件
处理: 6天搞定英语所有语法.docx, 50天英语朗读1.docx, American_Oxford_3000.docx
"""
import zipfile
import xml.etree.ElementTree as ET
import json
import re
import os

def read_docx_text(path):
    """从docx提取纯文本"""
    z = zipfile.ZipFile(path)
    xml_content = z.read('word/document.xml')
    root = ET.fromstring(xml_content)
    texts = []
    for t in root.iter('{http://schemas.openxmlformats.org/wordprocessingml/2006/main}t'):
        if t.text:
            texts.append(t.text)
    return ' '.join(texts)

def extract_grammar():
    """提取6天搞定英语所有语法.docx"""
    text = read_docx_text('资料库/6天搞定英语所有语法.docx')
    
    # 按章节分割
    sections = re.split(r'[一二三四五六七八九十]+、', text)
    
    grammar_data = []
    
    # 手动定义章节结构
    chapters = [
        {"title": "五大基本概念", "keywords": ["主语", "谓语", "宾语", "表语", "宾补"]},
        {"title": "五大基本句型", "keywords": ["主+谓", "主+谓+宾", "主+谓+宾+宾", "主+谓+宾+宾补", "主+系+表"]},
        {"title": "并列句的起源与本质", "keywords": ["并列句"]},
        {"title": "名词性从句的起源与本质", "keywords": ["名词性从句"]},
        {"title": "形容词性从句（定语从句）", "keywords": ["定语从句", "形容词性从句"]},
        {"title": "副词性从句（状语从句）", "keywords": ["状语从句", "副词性从句"]},
        {"title": "长难句必杀技一——左二右六原则", "keywords": ["左二右六"]},
        {"title": "长难句必杀技二——悬挂结构", "keywords": ["悬挂结构"]},
        {"title": "15个最常见介词的深层次含义", "keywords": ["介词"]},
        {"title": "四大特殊句型", "keywords": ["强调句", "倒装句", "虚拟语气", "独立主格"]},
        {"title": "宇哥时态轴——16种时态", "keywords": ["时态"]},
    ]
    
    # 提取每个章节的内容
    for i, ch in enumerate(chapters):
        # 找到该章节在文本中的位置
        ch_text = ""
        for kw in ch["keywords"]:
            idx = text.find(kw)
            if idx >= 0:
                # 找到该章节的起始位置
                start = max(0, idx - 50)
                # 找下一个章节的起始位置作为结束
                end = len(text)
                for j in range(i + 1, len(chapters)):
                    for kw2 in chapters[j]["keywords"]:
                        idx2 = text.find(kw2, start)
                        if idx2 > 0:
                            end = min(end, idx2)
                ch_text = text[start:end].strip()
                break
        
        if ch_text:
            # 提取示例句子
            examples = re.findall(r'[①-⑩].*?[。！？]', ch_text)
            example_list = []
            for ex in examples[:5]:
                # 去掉编号
                clean = re.sub(r'^[①-⑩]', '', ex).strip()
                if clean and len(clean) > 5:
                    example_list.append(clean)
            
            grammar_data.append({
                "id": f"g{100 + i + 1}",
                "title": ch["title"],
                "content": ch_text[:500] + ("..." if len(ch_text) > 500 else ""),
                "examples": example_list,
                "difficulty": 1 if i < 3 else (2 if i < 7 else 3),
                "category": "grammar"
            })
    
    return grammar_data

def extract_reading():
    """提取50天英语朗读1.docx"""
    text = read_docx_text('资料库/50天英语朗读1.docx')
    
    # 按DAY分割
    days = re.split(r'DAY\s+(\d+)', text)
    
    reading_data = []
    
    # days[0] 是标题部分, 然后交替出现 day_num, content
    current_day = None
    current_content = []
    
    for i, part in enumerate(days):
        part = part.strip()
        if not part:
            continue
        
        if part.isdigit():
            # 保存前一天的
            if current_day is not None and current_content:
                content_text = ' '.join(current_content)
                # 提取标题（第一行）
                lines = content_text.split()
                title = lines[0] if lines else f"Day {current_day}"
                # 提取英文内容
                en_content = ' '.join(lines[1:]) if len(lines) > 1 else ""
                
                reading_data.append({
                    "id": f"r{current_day:03d}",
                    "day": current_day,
                    "title": title,
                    "content": en_content[:500],
                    "category": "reading"
                })
            
            current_day = int(part)
            current_content = []
        else:
            current_content.append(part)
    
    # 保存最后一天
    if current_day is not None and current_content:
        content_text = ' '.join(current_content)
        lines = content_text.split()
        title = lines[0] if lines else f"Day {current_day}"
        en_content = ' '.join(lines[1:]) if len(lines) > 1 else ""
        
        reading_data.append({
            "id": f"r{current_day:03d}",
            "day": current_day,
            "title": title,
            "content": en_content[:500],
            "category": "reading"
        })
    
    return reading_data

def extract_oxford():
    """提取American_Oxford_3000.docx"""
    import zipfile, xml.etree.ElementTree as ET
    
    z = zipfile.ZipFile('资料库/American_Oxford_3000.docx')
    xml_content = z.read('word/document.xml')
    root = ET.fromstring(xml_content)
    
    ns = '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
    
    words = []
    
    for p in root.iter(ns + 'p'):
        texts = []
        for t in p.iter(ns + 't'):
            if t.text:
                texts.append(t.text)
        line = ''.join(texts).strip()
        
        if not line:
            continue
        
        # 跳过标题行
        if line.startswith('The Oxford') or 'most important words' in line:
            continue
        
        # 格式: "word1 pos1 level1 word2 pos2 level2 ..."
        # 例如: "a, an indefinite article A1 abandon v. B2"
        # 或者: "ability n. A2"
        # 词性标记以 . 结尾: n. v. adj. adv. prep. conj. pron. det. 等
        # 也有多词词性如 "indefinite article"
        # 级别: A1, A2, B1, B2
        
        # 策略: 按空格分割，然后逐个token解析
        tokens = line.split()
        
        i = 0
        while i < len(tokens):
            # 收集word (可能包含逗号如 "a,")
            word = tokens[i]
            i += 1
            
            # 如果下一个token是小写且以逗号结尾(如 "an")，可能是word的一部分
            if i < len(tokens) and tokens[i].islower() and tokens[i].endswith(','):
                word += ' ' + tokens[i]
                i += 1
            
            # 收集词性 (可能多个词如 "indefinite article")
            pos_parts = []
            while i < len(tokens) and tokens[i].islower() and not tokens[i].endswith('.'):
                pos_parts.append(tokens[i])
                i += 1
            
            # 词性以 . 结尾
            if i < len(tokens) and tokens[i].islower() and tokens[i].endswith('.'):
                pos_parts.append(tokens[i])
                i += 1
            # 也可能是 "indefinite article" 这种没有.的
            elif pos_parts:
                # 已经收集了词性部分
                pass
            
            pos = ' '.join(pos_parts) if pos_parts else ''
            
            # 级别
            level = ''
            if i < len(tokens) and re.match(r'^[AB]\d$', tokens[i]):
                level = tokens[i]
                i += 1
            
            # 清理word
            clean_word = word.strip().rstrip(',').strip()
            if ',' in clean_word:
                clean_word = clean_word.split(',')[0].strip()
            
            if clean_word and pos and level and len(clean_word) > 1:
                words.append({
                    "word": clean_word,
                    "pos": pos,
                    "level": level
                })
    
    return words

def main():
    print("=" * 50)
    print("开始提取docx文件...")
    print("=" * 50)
    
    # 1. 提取语法
    print("\n1. 提取语法数据...")
    grammar = extract_grammar()
    print(f"   提取到 {len(grammar)} 个语法章节")
    
    # 2. 提取朗读
    print("\n2. 提取朗读数据...")
    reading = extract_reading()
    print(f"   提取到 {len(reading)} 天朗读内容")
    
    # 3. 提取牛津3000词
    print("\n3. 提取牛津3000词...")
    oxford = extract_oxford()
    print(f"   提取到 {len(oxford)} 个单词")
    
    # 保存到JSON
    output = {
        "grammar": grammar,
        "reading": reading,
        "oxford3000": oxford
    }
    
    output_path = 'data/docx_extracted.json'
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(output, f, ensure_ascii=False, indent=2)
    
    print(f"\n数据已保存到 {output_path}")
    print(f"   语法章节: {len(grammar)}")
    print(f"   朗读天数: {len(reading)}")
    print(f"   牛津词汇: {len(oxford)}")

if __name__ == '__main__':
    main()
