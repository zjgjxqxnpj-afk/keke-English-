#!/usr/bin/env python3
"""
从 epub_books_processed.json 重新生成 collins_books.js
修复 text 内容为空的问题
"""
import json

def main():
    # 读取完整的书籍数据
    with open('data/epub_books_processed.json', 'r', encoding='utf-8') as f:
        books = json.load(f)
    
    # 构建 collinsBooks 数组
    collins_books = []
    for book in books:
        # 构建 content 数组 - 保留完整的 text
        content = []
        for ch in book.get('content', []):
            content.append({
                "chapter": ch["chapter"],
                "title": ch["title"],
                "text": ch["text"]  # 保留完整的正文内容
            })
        
        # 构建 glossary 数组
        glossary = []
        for g in book.get('glossary', []):
            glossary.append({
                "word": g["word"],
                "pos": g["pos"],
                "definition": g["definition"]
            })
        
        # 计算 wordCount
        word_count = sum(len(c["text"].split()) for c in content)
        
        collins_books.append({
            "id": book["id"],
            "title": book["title"],
            "author": book["author"],
            "cover": book["cover"],
            "level": book["level"],
            "levelName": book["levelName"],
            "tags": book.get("tags", []),
            "wordCount": word_count,
            "content": content,
            "glossary": glossary
        })
    
    # 生成 JS 文件内容
    js_lines = []
    js_lines.append('const collinsBooks=')
    js_lines.append(json.dumps(collins_books, ensure_ascii=False, indent=None))
    js_lines.append(';module.exports={collinsBooks};')
    
    js_content = ''.join(js_lines)
    
    # 写入文件
    with open('data/collins_books.js', 'w', encoding='utf-8') as f:
        f.write(js_content)
    
    # 统计信息
    total_words = sum(b["wordCount"] for b in collins_books)
    total_chapters = sum(len(b["content"]) for b in collins_books)
    print(f"✅ 成功生成 data/collins_books.js")
    print(f"   共 {len(collins_books)} 本书")
    print(f"   共 {total_chapters} 个章节")
    print(f"   总词数: {total_words}")
    for book in collins_books:
        ch_count = len(book["content"])
        wc = book["wordCount"]
        print(f"   - {book['title']}: {ch_count} 章, {wc} 词")

if __name__ == '__main__':
    main()
