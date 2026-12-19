#!/usr/bin/env python3
"""
提取 Amazing Entrepreneurs & Business People 的章节内容和词汇表
"""
import re, json, os

def extract_text_from_html(filepath):
    """从HTML文件中提取纯文本"""
    with open(filepath, 'r', encoding='utf-8') as f:
        html = f.read()
    
    # 移除script和style
    html = re.sub(r'<script[^>]*>.*?</script>', '', html, flags=re.DOTALL)
    html = re.sub(r'<style[^>]*>.*?</style>', '', html, flags=re.DOTALL)
    
    # 提取body内容
    body_match = re.search(r'<body[^>]*>(.*?)</body>', html, re.DOTALL)
    if body_match:
        html = body_match.group(1)
    
    # 替换br为换行
    html = re.sub(r'<br\s*/?>', '\n', html)
    html = re.sub(r'</p>', '\n', html)
    html = re.sub(r'</div>', '\n', html)
    html = re.sub(r'</h1>', '\n', html)
    
    # 移除所有HTML标签
    text = re.sub(r'<[^>]+>', '', html)
    
    # 解码HTML实体
    text = text.replace('&', '&')
    text = text.replace('<', '<')
    text = text.replace('>', '>')
    text = text.replace('"', '"')
    text = text.replace('&#39;', "'")
    text = text.replace('&nbsp;', ' ')
    
    # 清理多余空白
    lines = []
    for line in text.split('\n'):
        line = line.strip()
        if line:
            lines.append(line)
    
    return '\n'.join(lines)

def extract_chapter_title(text):
    """从章节文本中提取标题"""
    lines = text.split('\n')
    for line in lines:
        line = line.strip()
        if line and len(line) > 3 and not line.startswith('http'):
            if re.match(r'^\d{4}[-–]\d{4}$', line):
                continue
            if re.match(r'^[\d\s\-–—|/\\]+$', line):
                continue
            if len(line) < 50:
                return line
    return lines[0][:80] if lines else ""

def extract_glossary(filepath):
    """从词汇表HTML提取单词列表"""
    with open(filepath, 'r', encoding='utf-8') as f:
        html = f.read()
    
    glossary = []
    
    pattern = re.compile(
        r'<strong>(.*?)</strong>\s*<span class="small">(.*?)</span>\s*</p>\s*'
        r'<p[^>]*class="[^"]*nonindent11[^"]*"[^>]*>\s*(.*?)\s*</p>',
        re.DOTALL
    )
    
    for match in pattern.finditer(html):
        word = match.group(1).strip()
        pos = match.group(2).strip()
        definition = match.group(3).strip()
        definition = re.sub(r'<[^>]+>', '', definition)
        definition = definition.replace('&', '&').replace('<', '<').replace('>', '>')
        definition = re.sub(r'\s+', ' ', definition).strip()
        
        if word and definition:
            glossary.append({
                "word": word,
                "pos": pos,
                "definition": definition
            })
    
    return glossary

def main():
    base = '/tmp/epub_003/OEBPS'
    
    chapters = [
        {'file': '9780007556977_epub_c01_r1.html', 'num': 1},
        {'file': '9780007556977_epub_c02_r1.html', 'num': 2},
        {'file': '9780007556977_epub_c03_r1.html', 'num': 3},
        {'file': '9780007556977_epub_c04_r1.html', 'num': 4},
        {'file': '9780007556977_epub_c05_r1.html', 'num': 5},
        {'file': '9780007556977_epub_c06_r1.html', 'num': 6},
    ]
    
    content = []
    for ch in chapters:
        filepath = os.path.join(base, ch['file'])
        if os.path.exists(filepath):
            text = extract_text_from_html(filepath)
            title = extract_chapter_title(text)
            content.append({
                "chapter": ch['num'],
                "title": title,
                "text": text
            })
            print(f"  章节{ch['num']}: {title[:50]}... ({len(text)}字符)")
        else:
            print(f"  WARNING: {filepath} 不存在")
    
    glossary_file = os.path.join(base, '9780007556977_epub_gls_r1.html')
    glossary = extract_glossary(glossary_file)
    print(f"\n词汇表: {len(glossary)} 个单词")
    
    json_path = 'data/epub_books_processed.json'
    with open(json_path, 'r', encoding='utf-8') as f:
        books = json.load(f)
    
    for book in books:
        if book['id'] == 'epub_003':
            book['content'] = content
            book['glossary'] = glossary
            book['wordCount'] = sum(len(c['text'].split()) for c in content)
            book['description'] = f"Collins Amazing系列分级读物·进阶。介绍6位著名企业家：{', '.join(c['title'][:30] for c in content)}"
            print(f"\n更新 {book['title']}")
            print(f"  总词数: {book['wordCount']}")
            break
    
    with open(json_path, 'w', encoding='utf-8') as f:
        json.dump(books, f, ensure_ascii=False, indent=2)
    
    print(f"\n已更新 {json_path}")

if __name__ == '__main__':
    main()
