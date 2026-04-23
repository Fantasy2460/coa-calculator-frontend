<template>
  <div class="ai-chat-container" ref="chatContainer">
    <!-- 悬浮聊天按钮 -->
    <div 
      class="ai-chat-button"
      @click="toggleChat"
      :class="{ active: isChatOpen }"
    >
      <!-- 使用简单文本替代图标 -->
      <span class="chat-icon">💬</span>
    </div>

    <!-- 聊天窗口 -->
    <div 
      class="ai-chat-window"
      :class="{ open: isChatOpen }"
    >
      <!-- 聊天头部 -->
      <div class="ai-chat-header">
        <div class="header-left">
          <span class="header-icon">💬</span>
          <span>AI 助手</span>
        </div>
        <div class="header-right">
          <span 
            class="close-button"
            @click="toggleChat"
          >
            ✕
          </span>
        </div>
      </div>

      <!-- 聊天内容区域 -->
      <div class="ai-chat-messages" ref="messagesContainer">
        <div 
          v-for="(message, index) in messages" 
          :key="index"
          class="message"
          :class="message.role"
        >
          <div class="message-avatar">
            <span class="avatar-icon">
              {{ message.role === 'user' ? '👤' : '🤖' }}
            </span>
          </div>
          <div class="message-content">
            <div class="message-text" v-html="message.content"></div>
          </div>
        </div>
      </div>

      <!-- 输入区域 -->
      <div class="ai-chat-input-area">
        <div class="input-wrapper">
          <input
            v-model="inputMessage"
            placeholder="输入您的问题..."
            class="chat-input"
            @keyup.enter="sendMessage"
            :disabled="isSending"
          />
          <button 
            class="send-button"
            @click="sendMessage"
            :disabled="isSending"
          >
            {{ isSending ? '发送中...' : '发送' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import api from '../api' // 修复：使用默认导入，不是命名导入

// 状态管理
const isChatOpen = ref(false)
const messages = ref([
  {
    role: 'ai',
    content: '你好！我是你的AI助手，有什么可以帮助你的吗？'
  }
])
const inputMessage = ref('')
const isSending = ref(false)
const messagesContainer = ref(null)

// 切换聊天窗口
const toggleChat = () => {
  isChatOpen.value = !isChatOpen.value
}

// 发送消息
const sendMessage = async () => {
  if (!inputMessage.value.trim() || isSending.value) return

  // 添加用户消息
  const userMessage = {
    role: 'user',
    content: inputMessage.value.trim()
  }
  messages.value.push(userMessage)
  const currentInput = inputMessage.value.trim()
  inputMessage.value = ''

  // 滚动到底部
  scrollToBottom()

  try {
    isSending.value = true
    
    // 调用AI接口
    const response = await api.post('/ai/chat', {
      prompt: currentInput
    })

    // 添加AI回复
    const aiMessage = {
      role: 'ai',
      content: response.data
    }
    messages.value.push(aiMessage)
  } catch (error) {
    console.error('AI请求失败:', error)
    // 添加错误消息
    const errorMessage = {
      role: 'ai',
      content: '抱歉，AI请求失败，请稍后重试。\n\n错误信息：' + (error.response?.data || error.message)
    }
    messages.value.push(errorMessage)
  } finally {
    isSending.value = false
    // 滚动到底部
    scrollToBottom()
  }
}

// 滚动到底部
const scrollToBottom = () => {
  setTimeout(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
  }, 100)
}

// 监听消息变化，自动滚动到底部
watch(messages, () => {
  scrollToBottom()
}, { deep: true })
</script>

<style scoped>
.ai-chat-container {
  position: fixed;
  bottom: 20px;
  right: 20px;
  z-index: 1000;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

/* 悬浮按钮样式 */
.ai-chat-button {
  width: 60px;
  height: 60px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
  transition: all 0.3s ease;
  color: white;
  position: relative;
  z-index: 1001;
}

.ai-chat-button:hover {
  transform: scale(1.1);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
}

.ai-chat-button.active {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  transform: scale(1.1);
}

/* 聊天窗口样式 */
.ai-chat-window {
  position: absolute;
  bottom: 80px;
  right: 0;
  width: 350px;
  max-height: 500px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.3s ease;
  z-index: 1000;
  pointer-events: none;
}

.ai-chat-window.open {
  opacity: 1;
  transform: translateY(0);
  pointer-events: auto;
}

/* 聊天头部 */
.ai-chat-header {
  padding: 16px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 12px 12px 0 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
}

.header-right {
  display: flex;
  align-items: center;
}

.close-button {
  cursor: pointer;
  transition: all 0.2s ease;
}

.close-button:hover {
  transform: scale(1.1);
  color: #ff4d4f;
}

/* 聊天内容区域 */
.ai-chat-messages {
  flex: 1;
  padding: 16px;
  overflow-y: auto;
  max-height: 350px;
  background: #f8f9fa;
}

/* 消息样式 */
.message {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
  animation: messageSlide 0.3s ease;
}

@keyframes messageSlide {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.message-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.message.user .message-avatar {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.message.ai .message-avatar {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  color: white;
}

.message-content {
  flex: 1;
}

.message-text {
  padding: 12px 16px;
  border-radius: 18px;
  line-height: 1.5;
  font-size: 14px;
  word-wrap: break-word;
}

.message.user .message-text {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-bottom-right-radius: 4px;
}

.message.ai .message-text {
  background: white;
  color: #333;
  border: 1px solid #e0e0e0;
  border-bottom-left-radius: 4px;
}

/* 输入区域 */
.ai-chat-input-area {
  padding: 16px;
  background: white;
  border-radius: 0 0 12px 12px;
  border-top: 1px solid #e0e0e0;
}

/* 输入框容器 */
.input-wrapper {
  display: flex;
  gap: 8px;
  align-items: center;
}

/* 聊天输入框 */
.chat-input {
  flex: 1;
  padding: 10px 14px;
  border: 1px solid #dcdfe6;
  border-radius: 20px;
  font-size: 14px;
  outline: none;
  transition: all 0.2s ease;
}

.chat-input:focus {
  border-color: #667eea;
  box-shadow: 0 0 0 2px rgba(102, 126, 234, 0.2);
}

.chat-input:disabled {
  background-color: #f5f7fa;
  cursor: not-allowed;
}

/* 发送按钮 */
.send-button {
  padding: 10px 18px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.send-button:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.send-button:active {
  transform: translateY(0);
}

.send-button:disabled {
  background: #c0c4cc;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

/* 图标样式 */
.chat-icon, .header-icon, .close-button, .avatar-icon {
  font-size: 20px;
  line-height: 1;
}

.header-icon {
  margin-right: 8px;
}

/* 滚动条样式 */
.ai-chat-messages::-webkit-scrollbar {
  width: 6px;
}

.ai-chat-messages::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.ai-chat-messages::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.ai-chat-messages::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>