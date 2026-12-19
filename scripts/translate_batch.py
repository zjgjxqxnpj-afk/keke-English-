#!/usr/bin/env python3
"""
批量翻译工具 - 每次翻译指定范围的句子
用法: python3 scripts/translate_batch.py <start_id> <end_id>
例如: python3 scripts/translate_batch.py s0001 s0030
"""

import re
import sys
import json
import time
import urllib.request
import urllib.parse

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

def translate_text(text):
    """使用百度翻译 API 翻译"""
    url = "https://fanyi.baidu.com/sug"
    data = urllib.parse.urlencode({'kw': text}).encode('utf-8')
    req = urllib.request.Request(url, data=data, headers={
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
        'Content-Type': 'application/x-www-form-urlencoded',
    })
    try:
        resp = urllib.request.urlopen(req, timeout=10)
        result = json.loads(resp.read().decode('utf-8'))
        if result.get('errno') == 0 and result.get('data'):
            # 取第一个翻译结果
            return result['data'][0].get('v', '').split('\n')[0].strip()
        return ""
    except Exception as e:
        print(f"    翻译请求失败: {e}")
        return None

def translate_sentence(text):
    """翻译一个句子，如果百度 sug 不行就用完整翻译"""
    # 先试 sug 接口
    result = translate_text(text)
    if result is not None and result:
        return result
    
    # 如果 sug 不行，用 v2transapi
    time.sleep(1)
    url = "https://fanyi.baidu.com/v2transapi"
    data = urllib.parse.urlencode({
        'from': 'en',
        'to': 'zh',
        'query': text,
        'transtype': 'trans',
        'simple_means_flag': '3',
    }).encode('utf-8')
    req = urllib.request.Request(url, data=data, headers={
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
        'Referer': 'https://fanyi.baidu.com/',
        'Content-Type': 'application/x-www-form-urlencoded',
    })
    try:
        resp = urllib.request.urlopen(req, timeout=10)
        result = json.loads(resp.read().decode('utf-8'))
        if 'trans' in result and result['trans']:
            return result['trans'][0].get('dst', '')
        return ""
    except Exception as e:
        print(f"    完整翻译失败: {e}")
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
        print("用法: python3 scripts/translate_batch.py <start_id> <end_id>")
        print("例如: python3 scripts/translate_batch.py s0001 s0030")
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
