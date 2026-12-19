#!/usr/bin/env python3
"""提取所有 Collins EPUB 书籍内容，生成 collins_content.json"""
import json, os, sys, subprocess, tempfile, shutil, re

def extract_text_from_html(filepath):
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
    text = text.replace('&', '&').replace('<', '<').replace('>', '>')
    text = text.replace('"', '"').replace('&#39;', "'").replace('&nbsp;', ' ')
    lines = [line.strip() for line in text.split('\n') if line.strip()]
    return '\n'.join(lines)

def extract_chapter_title(text):
    lines = text.split('\n')
    for line in lines:
        line = line.strip()
        if line and len(line) > 3 and not line.startswith('http'):
            if re.match(r'^\d{4}[-–]\d{4}$', line): continue
            if re.match(r'^[\d\s\-–—|/\\]+$', line): continue
            if len(line) < 60:
                return line
    return lines[0][:80] if lines else ""

def extract_epub(epub_path):
    """提取一本 EPUB 的内容"""
    tmp_dir = tempfile.mkdtemp(prefix='epub_')
    try:
        result = subprocess.run(['unzip', '-o', epub_path, '-d', tmp_dir], 
                              capture_output=True, text=True)
        if result.returncode != 0:
            print(f"  解压失败: {result.stderr[:100]}")
            return None
        
        oebps_dir = None
        for root, dirs, files in os.walk(tmp_dir):
            if root.endswith('OEBPS'):
                oebps_dir = root
                break
        
        if not oebps_dir:
            print(f"  未找到 OEBPS 目录")
            return None
        
        chapter_files = sorted([f for f in os.listdir(oebps_dir) 
                               if re.match(r'.*_c\d{2}_r1\.html?$', f, re.IGNORECASE)])
        if not chapter_files:
            chapter_files = sorted([f for f in os.listdir(oebps_dir) 
                                   if re.match(r'^c0[1-6]\.html?$', f, re.IGNORECASE)])
        
        if not chapter_files:
            print(f"  未找到章节文件")
            return None
        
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
            print(f"  章节{i}: {title[:40]}... ({len(text)}字符)")
        
        return content
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)

def main():
    epub_files = [
        ('epub_001', '资料库/Amazing Architects & Artists - F. H. Cornish (2).epub'),
        ('epub_002', '资料库/Amazing Aviators - F. H. Cornish.epub'),
        ('epub_003', '资料库/Amazing Entrepreneurs & Business People - Helen Parker.epub'),
        ('epub_004', '资料库/Amazing Explorers - Anne Collins.epub'),
        ('epub_005', '资料库/Amazing Inventors - Silvia Tiberio.epub'),
        ('epub_006', '资料库/Amazing Leaders - Silvia Tiberio.epub'),
        ('epub_007', '资料库/Amazing Mathematicians - Anna Trewin.epub'),
        ('epub_008', '资料库/Amazing Medical People - F. H. Cornish.epub'),
        ('epub_009', '资料库/Amazing Performers - Jane Rollason (2).epub'),
        ('epub_010', '资料库/Amazing Philanthropists - Jane Rollason.epub'),
        ('epub_011', '资料库/Amazing Scientists - Anne Collins.epub'),
        ('epub_012', '资料库/Amazing Women - Helen Parker.epub'),
        ('epub_013', '资料库/Amazing Writers - Anne Collins.epub'),
    ]
    
    books_data = []
    for book_id, epub_path in epub_files:
        if not os.path.exists(epub_path):
            print(f"❌ {book_id}: 文件不存在")
            continue
        print(f"\n📖 提取 {book_id}...")
        content = extract_epub(epub_path)
        if content:
            books_data.append({'id': book_id, 'content': content})
            print(f"  ✅ {len(content)} 章节")
    
    output = json.dumps(books_data, ensure_ascii=False, indent=2)
    with open('data/collins_content.json', 'w') as f:
        f.write(output)
    
    print(f"\n{'='*40}")
    print(f"✅ 已生成 data/collins_content.json")
    print(f"   大小: {len(output)/1024:.0f}KB")
    print(f"   共 {len(books_data)} 本书")

if __name__ == '__main__':
    main()
