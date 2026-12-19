#!/usr/bin/env python3
"""
批量翻译工具 - 使用百度翻译 API
用法: python3 scripts/translate_baidu.py <start_id> <end_id>
例如: python3 scripts/translate_baidu.py s0001 s0030
"""

import re
import sys
import json
import time
import hashlib
import urllib.request
import urllib.parse
import random
import os

# 百度翻译 API 配置
APP_ID = os.environ.get("BAIDU_TRANSLATE_APP_ID", "")
API_KEY = os.environ.get("BAIDU_TRANSLATE_API_KEY", "")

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

def translate_baidu(text):
    """调用百度翻译 API（凭据从环境变量读取，切勿硬编码）"""
    if not APP_ID or not API_KEY:
        raise SystemExit("缺少百度翻译 API 配置：请设置环境变量 BAIDU_TRANSLATE_APP_ID 与 BAIDU_TRANSLATE_API_KEY")
    if not text.strip():
        return ""
    
    salt = str(random.randint(32768, 65536))
    sign_str = APP_ID + text + salt + API_KEY
    sign = hashlib.md5(sign_str.encode('utf-8')).hexdigest()
    
    url = "https://fanyi-api.baidu.com/api/trans/vip/translate"
    params = {
        'q': text,
        'from': 'en',
        'to': 'zh',
        'appid': APP_ID,
        'salt': salt,
        'sign': sign,
    }
    
    url_with_params = url + '?' + urllib.parse.urlencode(params)
    
    try:
        req = urllib.request.Request(url_with_params, headers={
            'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
        })
        resp = urllib.request.urlopen(req, timeout=15)
        result = json.loads(resp.read().decode('utf-8'))
        
        if 'trans_result' in result:
            return result['trans_result'][0]['dst']
        elif 'error_code' in result:
            print(f"    API 错误: {result['error_code']} - {result.get('error_msg', '')}")
            return None
        else:
            print(f"    未知响应: {str(result)[:200]}")
            return None
    except Exception as e:
        print(f"    请求失败: {e}")
        return None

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
        print("用法: python3 scripts/translate_baidu.py <start_id> <end_id>")
        print("例如: python3 scripts/translate_baidu.py s0001 s0030")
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
        
        cn = translate_baidu(english)
        if cn:
            sentences[i] = (sid, english, cn, topic, topic_name, topic_emoji)
            success += 1
            print(f"  → {cn[:50]}")
        else:
            fail += 1
            print(f"  → 翻译失败")
        
        # 每句间隔 1 秒，避免触发限流
        time.sleep(1)
    
    print(f"\n本轮完成！成功: {success}, 失败: {fail}")
    
    # 写回文件
    generate_js_file(sentences, input_path)
    print(f"已更新 {input_path}")

if __name__ == '__main__':
    main()
