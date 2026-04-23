/**
 * 前端安全工具集
 */

import { escapeHtml, cleanXSS } from './xss'

/**
 * Token 安全存储
 * 使用 sessionStorage 代替 localStorage，减少 XSS 风险
 * sessionStorage 在标签页关闭后自动清除
 */
export const TokenStorage = {
  /**
   * 保存 Token
   * @param {string} token 
   */
  set (token) {
    // 优先使用 sessionStorage（更安全）
    sessionStorage.setItem('token', token)
    // 如果需要持久化，可以同时存到 localStorage
    // localStorage.setItem('token', token)
  },

  /**
   * 获取 Token
   * @returns {string|null}
   */
  get () {
    return sessionStorage.getItem('token') || localStorage.getItem('token')
  },

  /**
   * 删除 Token
   */
  remove () {
    sessionStorage.removeItem('token')
    localStorage.removeItem('token')
  }
}

/**
 * 用户信息安全存储
 */
export const UserInfoStorage = {
  /**
   * 保存用户信息
   * @param {object} userInfo 
   */
  set (userInfo) {
    // 移除敏感信息
    const safeUserInfo = {
      userId: userInfo.userId,
      userName: escapeHtml(userInfo.userName),
      nickName: escapeHtml(userInfo.nickName),
      avatar: userInfo.avatar,
      isAdmin: userInfo.isAdmin
    }
    sessionStorage.setItem('userInfo', JSON.stringify(safeUserInfo))
  },

  /**
   * 获取用户信息
   * @returns {object|null}
   */
  get () {
    const info = sessionStorage.getItem('userInfo') || localStorage.getItem('userInfo')
    return info ? JSON.parse(info) : null
  },

  /**
   * 删除用户信息
   */
  remove () {
    sessionStorage.removeItem('userInfo')
    localStorage.removeItem('userInfo')
  }
}

/**
 * 输入验证工具
 */
export const InputValidator = {
  /**
   * 验证用户名
   * @param {string} username 
   * @returns {boolean}
   */
  isValidUsername (username) {
    // 只允许字母、数字、下划线，3-20个字符
    return /^[a-zA-Z0-9_]{3,20}$/.test(username)
  },

  /**
   * 验证密码强度
   * @param {string} password 
   * @returns {object} { valid: boolean, message: string }
   */
  validatePassword (password) {
    if (password.length < 6) {
      return { valid: false, message: '密码长度至少6个字符' }
    }
    if (password.length > 20) {
      return { valid: false, message: '密码长度不能超过20个字符' }
    }
    // 可选：要求包含字母和数字
    // if (!/(?=.*[a-zA-Z])(?=.*\d)/.test(password)) {
    //   return { valid: false, message: '密码必须包含字母和数字' }
    // }
    return { valid: true, message: '密码强度合格' }
  },

  /**
   * 验证邮箱
   * @param {string} email 
   * @returns {boolean}
   */
  isValidEmail (email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  },

  /**
   * 验证手机号
   * @param {string} phone 
   * @returns {boolean}
   */
  isValidPhone (phone) {
    return /^1[3-9]\d{9}$/.test(phone)
  },

  /**
   * 验证数值范围
   * @param {number} value 
   * @param {number} min 
   * @param {number} max 
   * @returns {boolean}
   */
  isInRange (value, min, max) {
    return value >= min && value <= max
  }
}

/**
 * CSRF Token 管理
 * 防止跨站请求伪造攻击
 */
export const CSRFToken = {
  /**
   * 生成 CSRF Token
   * @returns {string}
   */
  generate () {
    return Math.random().toString(36).substring(2) + Date.now().toString(36)
  },

  /**
   * 保存 CSRF Token
   * @param {string} token 
   */
  set (token) {
    sessionStorage.setItem('csrf_token', token)
  },

  /**
   * 获取 CSRF Token
   * @returns {string|null}
   */
  get () {
    return sessionStorage.getItem('csrf_token')
  },

  /**
   * 删除 CSRF Token
   */
  remove () {
    sessionStorage.removeItem('csrf_token')
  }
}

/**
 * 安全的数据清理
 * 在保存到 localStorage 前清理用户输入
 */
export function sanitizeData (data) {
  if (typeof data === 'string') {
    return cleanXSS(data)
  }

  if (Array.isArray(data)) {
    return data.map(item => sanitizeData(item))
  }

  if (typeof data === 'object' && data !== null) {
    const sanitized = {}
    for (const key in data) {
      sanitized[key] = sanitizeData(data[key])
    }
    return sanitized
  }

  return data
}

/**
 * 防抖函数
 * 防止暴力破解和 DDoS 攻击
 */
export function debounce (func, wait = 300) {
  let timeout
  return function executedFunction (...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

/**
 * 节流函数
 * 限制请求频率
 */
export function throttle (func, limit = 1000) {
  let inThrottle
  return function (...args) {
    if (!inThrottle) {
      func.apply(this, args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}

export default {
  TokenStorage,
  UserInfoStorage,
  InputValidator,
  CSRFToken,
  sanitizeData,
  debounce,
  throttle
}
