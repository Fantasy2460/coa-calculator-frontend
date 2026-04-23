import axios from 'axios'
import { TokenStorage } from '../utils/security'

// 判断是否为外网访问，如果是则使用公网后端地址
// const isExternal = window.location.hostname.includes('cpolar.top')
const baseURL =
  // isExternal
  // ? 'https://5de88032.r35.cpolar.top/coa/data/calculator'
  // :
  '/coa/data/calculator'

const api = axios.create({
  baseURL,
  timeout: 10000
})

api.interceptors.request.use(config => {
  const token = TokenStorage.get()
  if (token) {
    config.headers['Authorization'] = 'Bearer ' + token
  }
  return config
})

// 响应拦截器：处理token失效自动跳转登录
api.interceptors.response.use(
  response => response,
  error => {
    // 检查是否是认证失败（后端重启导致token失效）
    if (error.response) {
      const data = error.response.data
      // 检查错误信息是否包含 UNAUTHORIZED
      if (data && (String(data).includes('UNAUTHORIZED') || String(data.message || '').includes('UNAUTHORIZED'))) {
        // 清除本地存储的token和用户信息
        TokenStorage.remove()
        sessionStorage.removeItem('userInfo')
        localStorage.removeItem('userInfo')
        // 跳转到登录页
        window.location.href = '/login'
        return Promise.reject(new Error('登录已过期，请重新登录'))
      }
    }
    return Promise.reject(error)
  }
)

export const login = (data) => api.post('/login', data)
export const register = (data) => api.post('/register', data)
export const logout = () => api.post('/logout')

// 徽记相关
export const getEmblemList = (data) => api.post('/emblem/list', data)
export const addEmblem = (data) => api.post('/emblem/add', data)
export const uploadEmblemImage = (recId, file) => {
  const formData = new FormData()
  formData.append('file', file)
  return api.post(`/emblem/uploadImage/${recId}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

// 属性模板相关（徽记和回路共享模板）
export const getTemplateList = () => api.get('/template/list')
export const saveTemplate = (data) => api.post('/template/save', data)
export const updateTemplate = (data) => api.post('/template/update', data)
export const deleteTemplate = (id) => api.delete(`/template/delete/${id}`)

// 回路相关
export const getCircuitList = (data) => api.post('/circuit/list', data)
export const addCircuit = (data) => api.post('/circuit/add', data)
export const uploadCircuitImage = (recId, file) => {
  const formData = new FormData()
  formData.append('file', file)
  return api.post(`/circuit/uploadImage/${recId}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

export default api
