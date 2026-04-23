<template>
  <div class="app-container">
    <router-view />
    <!-- AI聊天组件 -->
    <AiChat />
  </div>
</template>

<script setup>
import AiChat from './components/AiChat.vue'
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}
body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
}
.app-container {
  position: relative;
  width: 100%;
  min-height: 100vh;
}
</style>
