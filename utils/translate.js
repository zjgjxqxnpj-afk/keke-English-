/**
 * 可可英语 - 统一翻译模块
 * 多源翻译 + 本地缓存，确保最大可用性
 */

// 翻译缓存键前缀
const CACHE_PREFIX = 'trans_';

/**
 * 简单 hash 函数，用于生成缓存键
 */
function simpleHash(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(36);
}

/**
 * 从缓存获取翻译
 */
function getCached(text) {
  const key = CACHE_PREFIX + simpleHash(text);
  try {
    const cached = wx.getStorageSync(key);
    if (cached && cached.text === text) {
      return cached.result;
    }
  } catch (e) { /* ignore */ }
  return null;
}

/**
 * 写入翻译缓存
 */
function setCache(text, result) {
  const key = CACHE_PREFIX + simpleHash(text);
  try {
    wx.setStorageSync(key, { text, result, time: Date.now() });
  } catch (e) { /* ignore */ }
}

/**
 * 有道翻译（国内可用，免费）
 */
function translateYoudao(text, callback) {
  wx.request({
    url: 'https://fanyi.youdao.com/translate',
    method: 'POST',
    header: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    data: {
      doctype: 'json',
      type: 'EN2ZH_CN',
      i: text,
    },
    success(res) {
      if (res.data && res.data.translateResult && res.data.translateResult.length > 0) {
        const result = res.data.translateResult[0].map(item => item.tgt).join('');
        callback(null, result);
      } else {
        callback(new Error('有道翻译返回空结果'));
      }
    },
    fail(err) {
      callback(err);
    },
  });
}

/**
 * Google 翻译（备用）
 */
function translateGoogle(text, callback) {
  const url = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=zh-CN&dt=t&q=' + encodeURIComponent(text);
  wx.request({
    url: url,
    success(res) {
      if (res.data && Array.isArray(res.data) && res.data[0]) {
        const result = res.data[0].map(item => item[0]).join('');
        callback(null, result);
      } else {
        callback(new Error('Google翻译返回空结果'));
      }
    },
    fail(err) {
      callback(err);
    },
  });
}

/**
 * MyMemory 翻译（保底）
 */
function translateMyMemory(text, callback) {
  const url = 'https://api.mymemory.translated.net/get?q=' + encodeURIComponent(text) + '&langpair=en|zh-CN';
  wx.request({
    url: url,
    success(res) {
      if (res.data && res.data.responseData && res.data.responseData.translatedText) {
        let result = res.data.responseData.translatedText;
        result = result.replace(/"/g, '"').replace(/&#39;/g, "'").replace(/&/g, '&');
        callback(null, result);
      } else {
        callback(new Error('MyMemory翻译返回空结果'));
      }
    },
    fail(err) {
      callback(err);
    },
  });
}

/**
 * 统一翻译入口（多源 + 缓存）
 * @param {string} text - 要翻译的英文文本
 * @param {Function} callback - callback(err, result)
 */
function translateText(text, callback) {
  if (!text || !text.trim()) {
    callback(null, '');
    return;
  }

  const trimmed = text.trim();

  // 1. 检查缓存
  const cached = getCached(trimmed);
  if (cached) {
    callback(null, cached);
    return;
  }

  // 2. 依次尝试多个翻译源
  const sources = [
    { name: 'youdao', fn: translateYoudao },
    { name: 'google', fn: translateGoogle },
    { name: 'mymemory', fn: translateMyMemory },
  ];

  let triedCount = 0;

  function tryNext(index) {
    if (index >= sources.length) {
      callback(new Error('所有翻译服务均不可用'));
      return;
    }

    sources[index].fn(trimmed, function (err, result) {
      if (err) {
        console.warn(`[翻译] ${sources[index].name} 失败:`, err.message);
        triedCount++;
        tryNext(index + 1);
      } else if (result && result !== trimmed) {
        setCache(trimmed, result);
        callback(null, result);
      } else {
        triedCount++;
        tryNext(index + 1);
      }
    });
  }

  tryNext(0);
}

/**
 * 批量翻译
 * @param {string[]} texts
 * @param {Function} callback - callback(results) where results is {text: translation}
 */
function translateBatch(texts, callback) {
  const results = {};
  let completed = 0;
  const total = texts.length;

  if (total === 0) {
    callback(results);
    return;
  }

  texts.forEach(text => {
    translateText(text, function (err, result) {
      completed++;
      results[text] = err ? null : result;
      if (completed >= total) {
        callback(results);
      }
    });
  });
}

module.exports = {
  translateText,
  translateBatch,
};
