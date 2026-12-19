/**
 * 批量翻译 listen_sentences.js 中的句子
 * 使用 @vitalets/google-translate-api
 */

const fs = require('fs');
const path = require('path');
const { translate } = require('@vitalets/google-translate-api');

const inputPath = path.join(__dirname, '..', 'data', 'listen_sentences.js');

// 解析 JS 文件
function parseSentences(content) {
  const sentences = [];
  // 用正则匹配每个句子对象
  const regex = /\{\s*id:\s*"(s\d+)"[^}]*?english:\s*"((?:[^"\\]|\\.)*)"[^}]*?chinese:\s*"((?:[^"\\]|\\.)*)"[^}]*?topic:\s*"(\w+)"[^}]*?topicName:\s*"([^"]*)"[^}]*?topicEmoji:\s*"([^"]*)"[^}]*?\}/g;
  
  let match;
  while ((match = regex.exec(content)) !== null) {
    sentences.push({
      id: match[1],
      english: match[2],
      chinese: match[3],
      topic: match[4],
      topicName: match[5],
      topicEmoji: match[6],
    });
  }
  return sentences;
}

// 生成 JS 文件内容
function generateJS(sentences) {
  let output = '// 可可英语 - 听句学习数据（从 Collins 读物中提取）\n';
  output += '// 共 300 个生活化句子，按主题分类\n\n';
  output += 'const listenSentences = [\n';
  
  for (const s of sentences) {
    const en = s.english.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
    const cn = s.chinese.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
    
    output += `  {\n`;
    output += `    id: "${s.id}",\n`;
    output += `    english: "${en}",\n`;
    output += `    chinese: "${cn}",\n`;
    output += `    topic: "${s.topic}",\n`;
    output += `    topicName: "${s.topicName}",\n`;
    output += `    topicEmoji: "${s.topicEmoji}",\n`;
    output += `  },\n`;
  }
  
  output += '];\n\n';
  output += 'module.exports = { listenSentences };\n';
  return output;
}

async function main() {
  console.log('='.repeat(60));
  console.log('开始翻译 listen_sentences.js');
  console.log('='.repeat(60));
  
  const content = fs.readFileSync(inputPath, 'utf-8');
  const sentences = parseSentences(content);
  console.log(`解析到 ${sentences.length} 个句子`);
  
  const toTranslate = sentences.filter(s => !s.chinese.trim());
  console.log(`需要翻译: ${toTranslate.length} 句`);
  
  if (toTranslate.length === 0) {
    console.log('所有句子已有翻译，无需处理');
    return;
  }
  
  let success = 0;
  let fail = 0;
  
  for (let i = 0; i < sentences.length; i++) {
    const s = sentences[i];
    
    if (s.chinese.trim()) {
      console.log(`[${i+1}/${sentences.length}] ${s.id}: 已有翻译，跳过`);
      continue;
    }
    
    try {
      const result = await translate(s.english, { to: 'zh-CN' });
      s.chinese = result.text;
      success++;
      console.log(`[${i+1}/${sentences.length}] ${s.id}: ${s.english.slice(0, 50)}... → ${s.chinese.slice(0, 30)}...`);
    } catch (err) {
      fail++;
      console.log(`[${i+1}/${sentences.length}] ${s.id}: 翻译失败 - ${err.message}`);
    }
    
    // 每 3 句休息一下
    if ((i + 1) % 3 === 0) {
      await new Promise(r => setTimeout(r, 1000));
    }
  }
  
  console.log(`\n翻译完成！成功: ${success}, 失败: ${fail}`);
  
  // 写回文件
  const newContent = generateJS(sentences);
  fs.writeFileSync(inputPath, newContent, 'utf-8');
  console.log(`已更新 ${inputPath}`);
}

main().catch(console.error);
