/**
 * 可可英语 - 工具函数库
 */

/**
 * 日期格式化
 * @param {Date|string|number} date - 日期对象/字符串/时间戳
 * @param {string} fmt - 格式模板，默认 'YYYY-MM-DD'
 * @returns {string} 格式化后的日期字符串
 */
function formatDate(date, fmt = 'YYYY-MM-DD') {
  if (!date) return '';
  if (typeof date === 'string' || typeof date === 'number') {
    date = new Date(date);
  }
  const o = {
    'Y+': date.getFullYear(),
    'M+': date.getMonth() + 1,
    'D+': date.getDate(),
    'H+': date.getHours(),
    'm+': date.getMinutes(),
    's+': date.getSeconds(),
    'q+': Math.floor((date.getMonth() + 3) / 3),
    'S': date.getMilliseconds()
  };
  for (const k in o) {
    if (new RegExp('(' + k + ')').test(fmt)) {
      fmt = fmt.replace(RegExp.$1, RegExp.$1.length === 1
        ? o[k]
        : ('00' + o[k]).substr(String(o[k]).length));
    }
  }
  return fmt;
}

/**
 * 获取相对时间描述
 * @param {Date|string|number} date
 * @returns {string} 如 "刚刚"、"5分钟前"、"昨天"等
 */
function getRelativeTime(date) {
  if (!date) return '';
  if (typeof date === 'string' || typeof date === 'number') {
    date = new Date(date);
  }
  const now = Date.now();
  const diff = now - date.getTime();
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return '刚刚';
  if (minutes < 60) return `${minutes}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  if (days === 1) return '昨天';
  if (days < 7) return `${days}天前`;
  if (days < 30) return `${Math.floor(days / 7)}周前`;
  if (days < 365) return `${Math.floor(days / 30)}个月前`;
  return `${Math.floor(days / 365)}年前`;
}

/**
 * 获取今日日期字符串
 * @returns {string} YYYY-MM-DD
 */
function getToday() {
  return formatDate(new Date(), 'YYYY-MM-DD');
}

/**
 * 获取本周日期范围
 * @returns {{ start: string, end: string }}
 */
function getWeekRange() {
  const now = new Date();
  const dayOfWeek = now.getDay() || 7;
  const start = new Date(now);
  start.setDate(now.getDate() - dayOfWeek + 1);
  const end = new Date(now);
  end.setDate(now.getDate() + (7 - dayOfWeek));
  return {
    start: formatDate(start),
    end: formatDate(end)
  };
}

/**
 * 获取本月日期范围
 * @returns {{ start: string, end: string }}
 */
function getMonthRange() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return {
    start: formatDate(start),
    end: formatDate(end)
  };
}

/**
 * 存储数据到本地缓存
 * @param {string} key
 * @param {*} value
 */
function setStorage(key, value) {
  try {
    wx.setStorageSync(key, value);
    return true;
  } catch (e) {
    console.error('存储失败', e);
    return false;
  }
}

/**
 * 从本地缓存读取数据
 * @param {string} key
 * @param {*} defaultValue - 默认值
 * @returns {*}
 */
function getStorage(key, defaultValue = null) {
  try {
    const value = wx.getStorageSync(key);
    return value || defaultValue;
  } catch (e) {
    console.error('读取失败', e);
    return defaultValue;
  }
}

/**
 * 删除本地缓存
 * @param {string} key
 */
function removeStorage(key) {
  try {
    wx.removeStorageSync(key);
    return true;
  } catch (e) {
    console.error('删除失败', e);
    return false;
  }
}

/**
 * 清除所有缓存
 */
function clearStorage() {
  try {
    wx.clearStorageSync();
    return true;
  } catch (e) {
    console.error('清除失败', e);
    return false;
  }
}

/**
 * 防抖函数
 * @param {Function} fn
 * @param {number} delay - 毫秒
 * @returns {Function}
 */
function debounce(fn, delay = 300) {
  let timer = null;
  return function (...args) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, args);
      timer = null;
    }, delay);
  };
}

/**
 * 节流函数
 * @param {Function} fn
 * @param {number} interval - 毫秒
 * @returns {Function}
 */
function throttle(fn, interval = 300) {
  let last = 0;
  return function (...args) {
    const now = Date.now();
    if (now - last >= interval) {
      last = now;
      fn.apply(this, args);
    }
  };
}

/**
 * 随机整数
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * 从数组中随机取一项
 * @param {Array} arr
 * @returns {*}
 */
function randomItem(arr) {
  if (!arr || arr.length === 0) return null;
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * 数组洗牌
 * @param {Array} arr
 * @returns {Array}
 */
function shuffle(arr) {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * 截断字符串
 * @param {string} str
 * @param {number} maxLength
 * @param {string} suffix - 后缀，默认 '...'
 * @returns {string}
 */
function truncate(str, maxLength = 50, suffix = '...') {
  if (!str) return '';
  if (str.length <= maxLength) return str;
  return str.substring(0, maxLength) + suffix;
}

/**
 * 检查是否为空对象
 * @param {Object} obj
 * @returns {boolean}
 */
function isEmptyObject(obj) {
  return obj && Object.keys(obj).length === 0 && obj.constructor === Object;
}

/**
 * 深拷贝
 * @param {*} obj
 * @returns {*}
 */
function deepClone(obj) {
  if (obj === null || typeof obj !== 'object') return obj;
  if (obj instanceof Date) return new Date(obj);
  if (obj instanceof Array) return obj.map(item => deepClone(item));
  if (obj instanceof Object) {
    const cloned = {};
    for (const key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        cloned[key] = deepClone(obj[key]);
      }
    }
    return cloned;
  }
  return obj;
}

/**
 * 合并对象（类似 Object.assign，但支持深合并）
 * @param {...Object} objects
 * @returns {Object}
 */
function deepMerge(...objects) {
  const result = {};
  objects.forEach(obj => {
    if (!obj) return;
    Object.keys(obj).forEach(key => {
      if (Object.prototype.toString.call(obj[key]) === '[object Object]') {
        result[key] = deepMerge(result[key] || {}, obj[key]);
      } else {
        result[key] = obj[key];
      }
    });
  });
  return result;
}

/**
 * 生成唯一ID
 * @returns {string}
 */
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

/**
 * 语音播放（多 TTS 源自动切换）
 * 优先级：WechatSI 插件 → Translate 插件 → 有道 TTS 降级
 */
function speakText(text, options = {}) {
  if (!text || !text.trim()) {
    if (options.onError) options.onError(new Error('文本为空'));
    return null;
  }

  const content = text.trim().length > 200 ? text.trim().substring(0, 200) : text.trim();
  const lang = options.lang || (/^[a-zA-Z]/.test(content) ? 'en_US' : 'zh_CN');

  // 尝试 WechatSI 插件
  var plugin;
  try {
    plugin = requirePlugin('WechatSI');
    plugin.textToSpeech({
      lang: lang,
      tts: true,
      content: content,
      success: function(res) {
        if (res.filename) _playFromFilename(res.filename, options);
        else if (options.onError) options.onError(new Error('TTS 返回空'));
      },
      fail: function() {
        // WechatSI 失败，尝试 Translate 插件
        _tryTranslatePlugin(content, lang, options);
      }
    });
    return null;
  } catch (e) {
    // WechatSI 不可用，尝试 Translate 插件
    return _tryTranslatePlugin(content, lang, options);
  }
}

/** 尝试 Translate 插件 TTS */
function _tryTranslatePlugin(content, lang, options) {
  var plugin;
  try {
    plugin = requirePlugin('Translate');
  } catch (e) {
    // 都不可用，降级有道
    _speakYoudaoFallback(content, options);
    return null;
  }

  // Translate 插件可能有不同的接口，尝试通用 TTS
  if (plugin.textToSpeech) {
    plugin.textToSpeech({
      lang: lang === 'en_US' ? 'en' : 'zh',
      tts: true,
      content: content,
      success: function(res) {
        if (res.filename) _playFromFilename(res.filename, options);
        else if (options.onError) options.onError(new Error('TTS 返回空'));
      },
      fail: function() {
        _speakYoudaoFallback(content, options);
      }
    });
  } else {
    _speakYoudaoFallback(content, options);
  }
  return null;
}

/** 播放插件返回的临时音频文件 */
function _playFromFilename(filename, options) {
  if (options._audioCtx) {
    options._audioCtx.stop();
    options._audioCtx.destroy();
  }

  var audio = wx.createInnerAudioContext();
  audio.src = filename;
  audio.autoplay = true;

  audio.onPlay(function() { if (options.onStart) options.onStart(); });
  audio.onEnded(function() { audio.destroy(); if (options.onEnd) options.onEnd(); });
  audio.onError(function(err) { audio.destroy(); if (options.onError) options.onError(err); });
  audio.onStop(function() { audio.destroy(); });
}

/** 有道 TTS 降级（仅支持单词） */
function _speakYoudaoFallback(text, options) {
  var words = text.replace(/[^a-zA-Z'-]/g, ' ').split(/\s+/).filter(function(w) { return w.length > 0; });

  if (words.length === 0) {
    if (options.onError) options.onError(new Error('无可播放内容'));
    return;
  }

  if (words.length === 1) {
    var url = 'https://dict.youdao.com/dictvoice?audio=' + encodeURIComponent(words[0]) + '&type=0';
    var audio = wx.createInnerAudioContext();
    audio.src = url;
    audio.autoplay = true;
    audio.onEnded(function() { audio.destroy(); if (options.onEnd) options.onEnd(); });
    audio.onError(function() { audio.destroy(); if (options.onError) options.onError(new Error('播放失败')); });
    audio.onStop(function() { audio.destroy(); });
    return;
  }

  var index = 0;
  var stopped = false;
  if (options.onStart) options.onStart();

  function playNext() {
    if (stopped || index >= words.length) {
      if (!stopped && options.onEnd) options.onEnd();
      return;
    }
    var word = words[index];
    index++;
    var a = wx.createInnerAudioContext();
    a.src = 'https://dict.youdao.com/dictvoice?audio=' + encodeURIComponent(word) + '&type=0';
    a.autoplay = true;
    a.onEnded(function() { a.destroy(); playNext(); });
    a.onError(function() { a.destroy(); playNext(); });
    a.onStop(function() { a.destroy(); });
  }
  playNext();
}

function getShareConfig(options = {}) {
  return {
    title: options.title || '可可英语 - 和可可一起快乐学英语 🐴',
    path: options.path || '/pages/index/index',
    imageUrl: options.imageUrl || '/images/share.png',
    desc: options.desc || '每天5分钟，轻松学英语！'
  };
}

module.exports = {
  formatDate,
  getRelativeTime,
  getToday,
  getWeekRange,
  getMonthRange,
  setStorage,
  getStorage,
  removeStorage,
  clearStorage,
  debounce,
  throttle,
  randomInt,
  randomItem,
  shuffle,
  truncate,
  isEmptyObject,
  deepClone,
  deepMerge,
  generateId,
  speakText,
  getShareConfig
};
