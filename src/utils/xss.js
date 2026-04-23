/**
 * XSS 防护工具
 * 用于前端输入输出的安全处理
 */

/**
 * HTML 转义
 * 将特殊字符转换为 HTML 实体，防止 XSS 攻击
 * 
 * @param {string} str - 需要转义的字符串
 * @returns {string} 转义后的字符串
 * 
 * @example
 * escapeHtml('<script>alert("XSS")</script>')
 * // 返回: '&lt;script&gt;alert(&quot;XSS&quot;)&lt;/script&gt;'
 */
export function escapeHtml (str) {
  if (typeof str !== 'string') return str

  const htmlEscapeMap = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;',
    '/': '&#x2F;'
  }

  return str.replace(/[&<>"'/]/g, char => htmlEscapeMap[char])
}

/**
 * HTML 反转义
 * 将 HTML 实体转换回特殊字符
 * 
 * @param {string} str - 需要反转义的字符串
 * @returns {string} 反转义后的字符串
 */
export function unescapeHtml (str) {
  if (typeof str !== 'string') return str

  const htmlUnescapeMap = {
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#x27;': "'",
    '&#x2F;': '/'
  }

  return str.replace(/&(amp|lt|gt|quot|#x27|#x2F);/g, entity => htmlUnescapeMap[entity])
}

/**
 * 清理 XSS 攻击代码
 * 移除或转义潜在的恶意脚本
 * 
 * @param {string} str - 需要清理的字符串
 * @returns {string} 清理后的字符串
 */
export function cleanXSS (str) {
  if (typeof str !== 'string') return str

  // 先进行 HTML 转义
  let cleaned = escapeHtml(str)

  // 移除潜在的危险模式
  cleaned = cleaned.replace(/<script[^>]*>.*?<\/script>/gi, '')
  cleaned = cleaned.replace(/<iframe[^>]*>.*?<\/iframe>/gi, '')
  cleaned = cleaned.replace(/javascript:/gi, '')
  cleaned = cleaned.replace(/on\w+\s*=/gi, '')

  return cleaned
}

/**
 * 验证 URL 是否安全
 * 防止 javascript: 和 data: 协议的 XSS 攻击
 * 
 * @param {string} url - 需要验证的 URL
 * @returns {boolean} 是否安全
 */
export function isSafeUrl (url) {
  if (!url) return false

  const dangerousProtocols = ['javascript:', 'data:', 'vbscript:']
  const lowerUrl = url.toLowerCase().trim()

  return !dangerousProtocols.some(protocol => lowerUrl.startsWith(protocol))
}

/**
 * 安全地设置 innerHTML
 * 在设置前清理 XSS 代码
 * 
 * @param {HTMLElement} element - DOM 元素
 * @param {string} html - HTML 内容
 */
export function safeSetInnerHTML (element, html) {
  if (!element) return
  element.innerHTML = cleanXSS(html)
}

/**
 * 创建安全的文本节点
 * 推荐使用此方法代替 innerHTML
 * 
 * @param {string} text - 文本内容
 * @returns {Text} 文本节点
 */
export function createSafeTextNode (text) {
  return document.createTextNode(text)
}

/**
 * Vue 指令：v-safe-html
 * 安全地渲染 HTML 内容
 * 
 * 使用方法：
 * <div v-safe-html="userInput"></div>
 */
export const vSafeHtml = {
  mounted (el, binding) {
    safeSetInnerHTML(el, binding.value)
  },
  updated (el, binding) {
    safeSetInnerHTML(el, binding.value)
  }
}

/**
 * 防止 XSS 的最佳实践：
 * 
 * 1. 永远不要使用 v-html 渲染用户输入
 * 2. 使用 {{ }} 插值语法（Vue 会自动转义）
 * 3. 对用户输入进行验证和清理
 * 4. 使用 Content Security Policy (CSP)
 * 5. 设置安全的 HTTP 响应头
 * 6. 使用 HttpOnly Cookie 存储敏感信息
 * 7. 避免在 localStorage 存储敏感数据（如 Token）
 */

export default {
  escapeHtml,
  unescapeHtml,
  cleanXSS,
  isSafeUrl,
  safeSetInnerHTML,
  createSafeTextNode,
  vSafeHtml
}
