#!/usr/bin/env python3
"""
批量翻译 listen_sentences.js 中的 300 个句子
使用 deep-translator 库（Google 翻译）
"""

import re
import time
from deep_translator import GoogleTranslator

def parse_js_file(filepath):
    """解析 JS 文件，提取所有句子数据"""
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # 提取每个句子对象
    pattern = re.compile(
        r'\{[^}]*?id:\s*"(s\d+)"[^}]*?english:\s*"((?:[^"\\]|\\.)*)"[^}]*?chinese:\s*"((?:[^"\\]|\\.)*)"[^}]*?topic:\s*"(\w+)"[^}]*?topicName:\s*"([^"]*)"[^}]*?topicEmoji:\s*"([^"]*)"[^}]*?\}',
        re.DOTALL
    )
    
    matches = pattern.findall(content)
    print(f"解析到 {len(matches)} 个句子")
    return matches

def translate_sentences(sentences, batch_size=5):
    """批量翻译句子"""
    translator = GoogleTranslator(source='en', target='zh-CN')
    translated = []
    total = len(sentences)
    
    for i, (sid, english, chinese, topic, topic_name, topic_emoji) in enumerate(sentences):
        if chinese.strip():
            translated.append((sid, english, chinese, topic, topic_name, topic_emoji))
            print(f"[{i+1}/{total}] {sid}: 已有翻译，跳过")
            continue
        
        try:
            cn_text = translator.translate(english)
            translated.append((sid, english, cn_text, topic, topic_name, topic_emoji))
            print(f"[{i+1}/{total}] {sid}: {english[:50]}... → {cn_text[:30]}...")
        except Exception as e:
            print(f"[{i+1}/{total}] {sid}: 翻译失败 - {e}")
            # 重试一次
            try:
                time.sleep(2)
                cn_text = translator.translate(english)
                translated.append((sid, english, cn_text, topic, topic_name, topic_emoji))
                print(f"  重试成功: {cn_text[:30]}...")
            except:
                translated.append((sid, english, "", topic, topic_name, topic_emoji))
                print(f"  重试也失败")
        
        # 每翻译 batch_size 句休息一下
        if (i + 1) % batch_size == 0:
            time.sleep(1.5)
    
    return translated

def generate_js_file(translated, output_path):
    """生成 JS 文件"""
    output = '// 可可英语 - 听句学习数据（从 Collins 读物中提取）\n'
    output += '// 共 300 个生活化句子，按主题分类\n\n'
    output += 'const listenSentences = [\n'
    
    for sid, english, chinese, topic, topic_name, topic_emoji in translated:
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
    
    print(f"\n已生成 {output_path}")

def main():
    input_path = '/Users/yaojiangqi/Documents/keke-app/data/listen_sentences.js'
    output_path = '/Users/yaojiangqi/Documents/keke-app/data/listen_sentences.js'
    
    print("=" * 60)
    print("开始翻译 listen_sentences.js")
    print("=" * 60)
    
    sentences = parse_js_file(input_path)
    
    need_translate = sum(1 for s in sentences if not s[2].strip())
    print(f"需要翻译: {need_translate} 句")
    
    if need_translate == 0:
        print("所有句子已有翻译，无需处理")
        return
    
    print("\n开始翻译...")
    translated = translate_sentences(sentences, batch_size=5)
    
    print("\n生成 JS 文件...")
    generate_js_file(translated, output_path)
    
    # 统计
    success = sum(1 for s in translated if s[2].strip())
    fail = sum(1 for s in translated if not s[2].strip())
    print(f"\n完成！成功: {success}, 失败: {fail}")

if __name__ == '__main__':
    main()
