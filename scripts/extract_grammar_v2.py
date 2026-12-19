#!/usr/bin/env python3
"""
重新提取6天搞定英语所有语法.docx，按章节分割并生成结构化数据
使用精确的段落索引
"""
import zipfile
import xml.etree.ElementTree as ET
import json
import re

def extract_paragraphs(path):
    """从docx提取段落列表"""
    z = zipfile.ZipFile(path)
    xml_content = z.read('word/document.xml')
    root = ET.fromstring(xml_content)
    ns = '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
    
    paragraphs = []
    for p in root.iter(ns + 'p'):
        texts = []
        for t in p.iter(ns + 't'):
            if t.text:
                texts.append(t.text)
        line = ''.join(texts).strip()
        if line:
            paragraphs.append(line)
    return paragraphs

def extract_grammar_v2():
    """提取6天搞定英语所有语法.docx，按章节分割"""
    paragraphs = extract_paragraphs('资料库/6天搞定英语所有语法.docx')
    
    # 正文章节起始段落索引（从段落12开始是正文）
    # 段落0-11是目录
    chapter_starts = [
        (1, "一。五大基本概念", 12),
        (2, "二。五大基本句型", 53),
        (3, "三。并列句的起源与本质", 121),
        (4, "四。名词性从句的起源与本质", 132),
        (5, "五。形容词性从句（定语从句）的起源与本质", 233),
        (6, "六。副词性从句（状语从句）的起源与本质", 298),
        (7, "七、长难句必杀技一——左二右六原则", 404),
        (8, "八、长难句必杀技二——悬挂结构", 516),
        (9, "九、15个最常见介词的深层次含义", 596),
        (10, "十、四大特殊句型", 716),
        (11, "十一、16种时态", 832),
    ]
    
    # 添加结束标记
    chapter_ranges = []
    for idx, (ch_num, ch_title, start) in enumerate(chapter_starts):
        if idx + 1 < len(chapter_starts):
            end = chapter_starts[idx + 1][2]
        else:
            end = len(paragraphs)
        chapter_ranges.append((ch_num, ch_title, start, end))
    
    # 提取每个章节的内容
    grammar_data = []
    for ch_num, ch_title, start_idx, end_idx in chapter_ranges:
        # 提取该章节的段落
        ch_paragraphs = paragraphs[start_idx:end_idx]
        ch_text = '\n'.join(ch_paragraphs)
        
        # 提取例句（带①-⑩编号的句子）
        examples = []
        for p in ch_paragraphs:
            if re.match(r'^[①-⑩]', p):
                examples.append(p)
        
        # 提取关键概念（定义类句子）
        concepts = []
        for p in ch_paragraphs:
            if '定义' in p or '本质' in p or '概念' in p:
                concepts.append(p)
        
        # 难度
        if ch_num <= 2:
            difficulty = 1
        elif ch_num <= 6:
            difficulty = 2
        else:
            difficulty = 3
        
        grammar_data.append({
            "id": f"g{100 + ch_num}",
            "title": ch_title,
            "content": ch_text,
            "examples": examples[:10],
            "concepts": concepts[:5],
            "difficulty": difficulty,
            "category": "grammar"
        })
    
    return grammar_data

def main():
    print("=" * 50)
    print("重新提取6天搞定英语所有语法...")
    print("=" * 50)
    
    grammar = extract_grammar_v2()
    
    print(f"\n提取到 {len(grammar)} 个章节：")
    for g in grammar:
        print(f"  {g['id']}: {g['title']} ({len(g['content'])}字, {len(g['examples'])}个例句)")
    
    # 保存为JS格式
    js_output = []
    js_output.append("/**")
    js_output.append(" * 6天搞定英语所有语法 - 章节数据")
    js_output.append(" * 自动从docx提取生成")
    js_output.append(" */")
    js_output.append("")
    js_output.append("const grammarPoints = [")
    
    for g in grammar:
        # 转义内容
        content = g['content'].replace('\\', '\\\\').replace("'", "\\'").replace('\n', '\\n')
        js_output.append("  {")
        js_output.append(f"    id: '{g['id']}',")
        js_output.append(f"    title: '{g['title']}',")
        js_output.append(f"    content: '{content[:2000]}',")
        js_output.append(f"    difficulty: {g['difficulty']},")
        js_output.append(f"    category: 'grammar'")
        js_output.append("  },")
    
    js_output.append("];")
    js_output.append("")
    js_output.append("module.exports = grammarPoints;")
    
    with open('data/grammar_extracted.js', 'w', encoding='utf-8') as f:
        f.write('\n'.join(js_output))
    
    print(f"\n数据已保存到 data/grammar_extracted.js")

if __name__ == '__main__':
    main()
