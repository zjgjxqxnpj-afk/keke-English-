#!/usr/bin/env python3
"""
批量翻译工具 v2 - 使用 macOS 系统翻译
用法: python3 scripts/translate_batch_v2.py <start_id> <end_id>
"""

import re
import sys
import json
import time
import subprocess
import os

def parse_js_file(filepath):
    """解析 JS 文件，提取所有句子数据"""
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    pattern = re.compile(
        r'\{[^}]*?id:\s*"(s\d+)"[^}]*?english:\s*"((?:[^"\\]|\\.)*)"[^}]*?chinese:\s*"((?:[^"\\]|\\.)*)"[^}]*?topic:\s*"(\w+)"[^}]*?topicName:\s*"([^"]*)"[^}]*?topicEmoji:\s*"([^"]*)"[^}]*?\}',
        re.DOTALL
    )
    
    matches = pattern.findall(content)
    return content, matches

def translate_with_macos(text):
    """使用 macOS 系统翻译"""
    # 方法1: 用 osascript 调用翻译服务
    apple_script = f'''
use framework "Translation"
use scripting additions

set theText to "{text.replace('"', '\\"')}"

-- 使用 Translation 框架
set session to current application's TranslationSession's alloc()'s init()
set request to current application's TranslationSession_Request's alloc()'s init()
request's setSourceText:theText
request's setSourceLanguage:(current application's NSLocale's localeWithLocaleIdentifier:"en-US")
request's setTargetLanguage:(current application's NSLocale's localeWithLocaleIdentifier:"zh-CN")

-- 翻译
set result to session's translateRequest:request |error|:(missing value)
if result is not missing value then
    return result's targetText as string
else
    return ""
end if
'''
    
    try:
        result = subprocess.run(
            ['osascript', '-e', apple_script],
            capture_output=True, text=True, timeout=30
        )
        if result.returncode == 0 and result.stdout.strip():
            return result.stdout.strip()
        else:
            print(f"    osascript stderr: {result.stderr[:100]}")
            return None
    except subprocess.TimeoutExpired:
        print("    osascript timeout")
        return None
    except Exception as e:
        print(f"    osascript error: {e}")
        return None

def translate_with_swift(text):
    """使用编译的 Swift 程序翻译"""
    swift_script = os.path.join(os.path.dirname(__file__), 'translate.swift')
    try:
        result = subprocess.run(
            ['swift', swift_script, text],
            capture_output=True, text=True, timeout=30
        )
        if result.returncode == 0 and result.stdout.strip():
            return result.stdout.strip()
        else:
            print(f"    swift stderr: {result.stderr[:100]}")
            return None
    except subprocess.TimeoutExpired:
        print("    swift timeout")
        return None
    except Exception as e:
        print(f"    swift error: {e}")
        return None

def translate_sentence(text):
    """翻译一个句子"""
    # 先试 Swift
    result = translate_with_swift(text)
    if result:
        return result
    
    # 再试 osascript
    time.sleep(0.5)
    result = translate_with_macos(text)
    if result:
        return result
    
    return ""

def generate_js_file(sentences, output_path):
    """生成 JS 文件"""
    output = '// 可可英语 - 听句学习数据（从 Collins 读物中提取）\n'
    output += '// 共 300 个生活化句子，按主题分类\n\n'
    output += 'const listenSentences = [\n'
    
    for sid, english, chinese, topic, topic_name, topic_emoji in sentences:
        english_escaped = english.replace('\\', '\\\\').replace('"', '\\"')
        chinese_escaped = chinese.replace('\\', '\\\\').replace('"', '\\"')
        
        output += f'  {{\n'
        output += f'    id: "{sid}",\n'
        output += f'    english: "{english_escaped}",\n'
        output += f'    chinese: "{chinese_escaped}",\n'
        output += f'    topic: "{topic}",\n'
        output += f'    topicName: "{topic_name}",\n'
        output += f'    topicEmoji: "{topic_emoji}",\n'
        output += f'  }},\n'
    
    output += '];\n\n'
    output += 'module.exports = { listenSentences };\n'
    
    with open(output_path, 'w', encoding='utf-8') as f:
        f.write(output)

def main():
    if len(sys.argv) < 3:
        print("用法: python3 scripts/translate_batch_v2.py <start_id> <end_id>")
        print("例如: python3 scripts/translate_batch_v2.py s0001 s0030")
        sys.exit(1)
    
    start_id = sys.argv[1]
    end_id = sys.argv[2]
    
    input_path = '/Users/yaojiangqi/Documents/keke-app/data/listen_sentences.js'
    
    content, sentences = parse_js_file(input_path)
    print(f"解析到 {len(sentences)} 个句子")
    
    # 找到要翻译的范围
    start_idx = None
    end_idx = None
    for i, (sid, _, _, _, _, _) in enumerate(sentences):
        if sid == start_id:
            start_idx = i
        if sid == end_id:
            end_idx = i
    
    if start_idx is None or end_idx is None:
        print(f"找不到指定的 ID 范围: {start_id} - {end_id}")
        sys.exit(1)
    
    print(f"翻译范围: {start_id} (索引 {start_idx}) - {end_id} (索引 {end_idx})")
    print(f"共 {end_idx - start_idx + 1} 句")
    
    success = 0
    fail = 0
    
    for i in range(start_idx, end_idx + 1):
        sid, english, chinese, topic, topic_name, topic_emoji = sentences[i]
        
        if chinese.strip():
            print(f"[{i+1}/{len(sentences)}] {sid}: 已有翻译，跳过")
            success += 1
            continue
        
        print(f"[{i+1}/{len(sentences)}] {sid}: 翻译中... {english[:60]}...")
        
        cn = translate_sentence(english)
        if cn:
            sentences[i] = (sid, english, cn, topic, topic_name, topic_emoji)
            success += 1
            print(f"  → {cn[:50]}")
        else:
            fail += 1
            print(f"  → 翻译失败")
        
        # 每句间隔
        time.sleep(0.5)
    
    print(f"\n本轮完成！成功: {success}, 失败: {fail}")
    
    # 写回文件
    generate_js_file(sentences, input_path)
    print(f"已更新 {input_path}")

if __name__ == '__main__':
    main()
