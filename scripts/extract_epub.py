#!/usr/bin/env python3
"""
通用EPUB提取脚本 - 从Collins Amazing系列EPUB中提取章节内容和词汇表
用法: python3 scripts/extract_epub.py <epub_id> <epub_filepath>
示例: python3 scripts/extract_epub.py epub_007 "资料库/Amazing Mathematicians - Anna Trewin.epub"
"""
import re, json, os, sys, subprocess, tempfile, shutil

def extract_text_from_html(filepath):
    """从HTML文件中提取纯文本"""
    with open(filepath, 'r', encoding='utf-8') as f:
        html = f.read()
    
    html = re.sub(r'<script[^>]*>.*?</script>', '', html, flags=re.DOTALL)
    html = re.sub(r'<style[^>]*>.*?</style>', '', html, flags=re.DOTALL)
    
    body_match = re.search(r'<body[^>]*>(.*?)</body>', html, re.DOTALL)
    if body_match:
        html = body_match.group(1)
    
    html = re.sub(r'<br\s*/?>', '\n', html)
    html = re.sub(r'</p>', '\n', html)
    html = re.sub(r'</div>', '\n', html)
    html = re.sub(r'</h1>', '\n', html)
    html = re.sub(r'</h2>', '\n', html)
    html = re.sub(r'</h3>', '\n', html)
    html = re.sub(r'</td>', '\n', html)
    html = re.sub(r'</tr>', '\n', html)
    
    text = re.sub(r'<[^>]+>', '', html)
    
    text = text.replace('&', '&')
    text = text.replace('<', '<')
    text = text.replace('>', '>')
    text = text.replace('"', '"')
    text = text.replace('&#39;', "'")
    text = text.replace('&nbsp;', ' ')
    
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
            if len(line) < 60:
                return line
    return lines[0][:80] if lines else ""

def extract_glossary(filepath):
    """从词汇表HTML提取单词列表"""
    with open(filepath, 'r', encoding='utf-8') as f:
        html = f.read()
    
    glossary = []
    
    # 尝试多种模式匹配词汇表
    patterns = [
        # 模式1: <strong>word</strong> <span class="small">POS</span> (nonindent11)
        re.compile(
            r'<strong>(.*?)</strong>\s*<span class="small">(.*?)</span>\s*</p>\s*'
            r'<p[^>]*class="[^"]*nonindent11[^"]*"[^>]*>\s*(.*?)\s*</p>',
            re.DOTALL
        ),
        # 模式2: <strong>word</strong> <span class="small">POS</span> (任意class)
        re.compile(
            r'<strong>(.*?)</strong>\s*<span class="small">(.*?)</span>\s*</p>\s*'
            r'<p[^>]*>\s*(.*?)\s*</p>',
            re.DOTALL
        ),
        # 模式3: <b>word</b> <span class="small">POS</span> (glosary1 / glosary)
        re.compile(
            r'<b>(.*?)</b>\s*<span class="small">(.*?)</span>\s*</p>\s*'
            r'<p[^>]*class="[^"]*glosary[^"]*"[^>]*>\s*(.*?)\s*</p>',
            re.DOTALL
        ),
    ]
    
    for pattern in patterns:
        for match in pattern.finditer(html):
            word = match.group(1).strip()
            pos = match.group(2).strip()
            definition = match.group(3).strip()
            definition = re.sub(r'<[^>]+>', '', definition)
            definition = definition.replace('&', '&').replace('<', '<').replace('>', '>')
            definition = re.sub(r'\s+', ' ', definition).strip()
            
            # 过滤掉非词汇条目（太长的word或太短的definition）
            if word and definition and len(word) < 60 and len(definition) > 3:
                # 去重
                if not any(g['word'] == word for g in glossary):
                    glossary.append({
                        "word": word,
                        "pos": pos,
                        "definition": definition
                    })
    
    return glossary

def main():
    if len(sys.argv) < 3:
        print("用法: python3 extract_epub.py <epub_id> <epub_filepath>")
        sys.exit(1)
    
    epub_id = sys.argv[1]
    epub_file = sys.argv[2]
    
    # 解压EPUB到临时目录
    tmp_dir = tempfile.mkdtemp(prefix='epub_extract_')
    try:
        result = subprocess.run(['unzip', '-o', epub_file, '-d', tmp_dir], 
                              capture_output=True, text=True)
        if result.returncode != 0:
            print(f"解压失败: {result.stderr}")
            sys.exit(1)
        
        # 查找OEBPS目录
        oebps_dir = None
        for root, dirs, files in os.walk(tmp_dir):
            if root.endswith('OEBPS'):
                oebps_dir = root
                break
        
        if not oebps_dir:
            print("未找到OEBPS目录")
            sys.exit(1)
        
        # 查找所有章节HTML文件 - 支持 .html 和 .htm
        chapter_files = sorted([f for f in os.listdir(oebps_dir) 
                               if re.match(r'.*_c\d{2}_r1\.html?$', f, re.IGNORECASE)])
        
        if not chapter_files:
            chapter_files = sorted([f for f in os.listdir(oebps_dir) 
                                   if re.match(r'.*_c0[1-6]_r1\.html?$', f, re.IGNORECASE)])
        
        if not chapter_files:
            # 尝试 c01.htm, c02.htm 等简单模式
            chapter_files = sorted([f for f in os.listdir(oebps_dir) 
                                   if re.match(r'^c0[1-6]\.html?$', f, re.IGNORECASE)])
        
        print(f"找到 {len(chapter_files)} 个章节文件")
        
        content = []
        for i, cf in enumerate(chapter_files, 1):
            filepath = os.path.join(oebps_dir, cf)
            text = extract_text_from_html(filepath)
            title = extract_chapter_title(text)
            content.append({
                "chapter": i,
                "title": title,
                "text": text
            })
            print(f"  章节{i}: {title[:50]}... ({len(text)}字符)")
        
        # 查找词汇表文件
        glossary_file = None
        for f in os.listdir(oebps_dir):
            if re.match(r'.*_gls_r1\.html?$', f, re.IGNORECASE) or \
               re.match(r'^glo\.html?$', f, re.IGNORECASE) or \
               re.match(r'^gls\.html?$', f, re.IGNORECASE):
                glossary_file = os.path.join(oebps_dir, f)
                break
        
        glossary = []
        if glossary_file:
            glossary = extract_glossary(glossary_file)
            print(f"\n词汇表: {len(glossary)} 个单词")
        else:
            print("\n未找到词汇表文件")
        
        # 更新 epub_books_processed.json
        json_path = 'data/epub_books_processed.json'
        with open(json_path, 'r', encoding='utf-8') as f:
            books = json.load(f)
        
        for book in books:
            if book['id'] == epub_id:
                book['content'] = content
                book['glossary'] = glossary
                book['wordCount'] = sum(len(c['text'].split()) for c in content)
                chapter_names = [c['title'][:30] for c in content]
                book['description'] = f"Collins Amazing系列分级读物·{book['levelName']}。介绍{len(content)}位著名人物：{', '.join(chapter_names)}"
                print(f"\n更新 {book['title']}")
                print(f"  总词数: {book['wordCount']}")
                break
        
        with open(json_path, 'w', encoding='utf-8') as f:
            json.dump(books, f, ensure_ascii=False, indent=2)
        
        print(f"\n已更新 {json_path}")
        
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)

if __name__ == '__main__':
    main()
