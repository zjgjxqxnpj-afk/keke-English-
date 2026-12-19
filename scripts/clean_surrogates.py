#!/usr/bin/env python3
"""
清理数据文件中的无效 Unicode 代理对（lone surrogate）字符。
这些字符会导致 DeepSeek API 等 JSON 解析失败。

错误示例: "lone leading surrogate in hex escape at line 1 column 200408"

用法: python3 scripts/clean_surrogates.py
"""

import os
import re
import json

DATA_DIR = 'data'

def clean_text(text):
    """移除文本中的无效代理对字符"""
    result = []
    i = 0
    cleaned_count = 0
    while i < len(text):
        cp = ord(text[i])
        # 高代理项 U+D800-U+DBFF
        if 0xD800 <= cp <= 0xDBFF:
            # 检查后面是否有低代理项
            if i + 1 < len(text) and 0xDC00 <= ord(text[i+1]) <= 0xDFFF:
                # 有效的代理对，保留
                result.append(text[i])
                result.append(text[i+1])
                i += 2
            else:
                # 单独的代理项，跳过
                cleaned_count += 1
                i += 1
        # 低代理项 U+DC00-U+DFFF
        elif 0xDC00 <= cp <= 0xDFFF:
            # 单独的代理项，跳过
            cleaned_count += 1
            i += 1
        else:
            result.append(text[i])
            i += 1
    return ''.join(result), cleaned_count

def clean_json_file(filepath):
    """清理 JSON 文件中的无效代理对"""
    with open(filepath, 'rb') as f:
        raw = f.read()
    
    try:
        text = raw.decode('utf-8')
    except UnicodeDecodeError:
        print(f'  [SKIP] 不是有效的 UTF-8 文件')
        return False
    
    cleaned_text, count = clean_text(text)
    if count > 0:
        # 验证清理后的内容仍然是有效的 JSON
        try:
            json.loads(cleaned_text)
            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(cleaned_text)
            print(f'  [FIXED] 移除了 {count} 个无效代理对')
            return True
        except json.JSONDecodeError as e:
            print(f'  [ERROR] 清理后 JSON 格式损坏: {e}')
            return False
    else:
        print(f'  [OK] 没有发现无效代理对')
        return False

def clean_js_file(filepath):
    """清理 JS 文件中的无效代理对"""
    with open(filepath, 'rb') as f:
        raw = f.read()
    
    try:
        text = raw.decode('utf-8')
    except UnicodeDecodeError:
        print(f'  [SKIP] 不是有效的 UTF-8 文件')
        return False
    
    cleaned_text, count = clean_text(text)
    if count > 0:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(cleaned_text)
        print(f'  [FIXED] 移除了 {count} 个无效代理对')
        return True
    else:
        print(f'  [OK] 没有发现无效代理对')
        return False

def main():
    print("=" * 60)
    print("清理数据文件中的无效 Unicode 代理对")
    print("=" * 60)
    
    total_fixed = 0
    
    for fname in sorted(os.listdir(DATA_DIR)):
        fpath = os.path.join(DATA_DIR, fname)
        if not os.path.isfile(fpath):
            continue
        
        ext = os.path.splitext(fname)[1].lower()
        print(f"\n📄 {fname}:")
        
        if ext == '.json':
            if clean_json_file(fpath):
                total_fixed += 1
        elif ext == '.js':
            if clean_js_file(fpath):
                total_fixed += 1
        else:
            print(f'  [SKIP] 不支持的文件类型')
    
    print("\n" + "=" * 60)
    if total_fixed > 0:
        print(f"✅ 已修复 {total_fixed} 个文件中的无效代理对")
    else:
        print("✅ 所有文件都没有发现无效代理对")
    print("=" * 60)

if __name__ == '__main__':
    main()
