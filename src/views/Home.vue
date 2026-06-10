<template>
  <div class="home-container">
    <TornadoBackground />

    <!-- 右上角用户信息 -->
    <div class="top-bar">
      <span class="user-name">{{ userInfo.nickName || userInfo.userName }}</span>
      <button class="tech-button-sm" @click="handleLogout">退出系统</button>
    </div>

    <!-- 左侧菜单 -->
    <div class="side-menu">
      <div class="menu-item" @click="router.push('/equipment')">
        <span class="menu-icon">⚔</span>
        <span>徽记计算</span>
      </div>
      <div class="menu-item" @click="router.push('/circuit')">
        <span class="menu-icon">🔄</span>
        <span>回路计算</span>
      </div>
      <div class="menu-item" @click="router.push('/armor-break')">
        <span class="menu-icon">🛡</span>
        <span>破防计算</span>
      </div>
      <div class="menu-item" @click="router.push('/full-calculator')">
        <span class="menu-icon">📊</span>
        <span>综合计算</span>
      </div>
      <div class="menu-item" @click="router.push('/analysis')">
        <span class="menu-icon">📈</span>
        <span>收益分析</span>
      </div>
      <div v-if="userInfo.isAdmin === 1" class="menu-item" @click="router.push('/admin')">
        <span class="menu-icon">⚙</span>
        <span>管理后台</span>
      </div>
      <div class="menu-item active">
        <span class="menu-icon">🏠</span>
        <span>首页</span>
      </div>
    </div>

    <!-- 主内容 -->
    <div class="home-content">
      <h1 class="title">CoA DATA CALCULATOR</h1>
      <p class="subtitle">SELECT MODULE TO INITIALIZE</p>

      <div class="module-grid">
        <div class="module-card" @click="router.push('/equipment')">
          <span class="module-icon">⚔</span>
          <h3>徽记计算</h3>
          <p>计算徽记替换后的属性提升率</p>
        </div>

        <div class="module-card" @click="router.push('/circuit')">
          <span class="module-icon">🔄</span>
          <h3>回路计算</h3>
          <p>计算回路替换后的属性提升率</p>
        </div>

        <div class="module-card" @click="router.push('/armor-break')">
          <span class="module-icon">🛡</span>
          <h3>破防计算</h3>
          <p>计算破防属性变化的伤害提升</p>
        </div>

        <div class="module-card" @click="router.push('/full-calculator')">
          <span class="module-icon">📊</span>
          <h3>综合计算</h3>
          <p>综合所有乘区的属性提升计算</p>
        </div>

        <div v-if="userInfo.isAdmin === 1" class="module-card admin-card" @click="router.push('/admin')">
          <span class="module-icon">⚙</span>
          <h3>管理后台</h3>
          <p>管理徽记和回路数据</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { logout } from '../api'
import TornadoBackground from '../components/TornadoBackground.vue'
import { TokenStorage, UserInfoStorage } from '../utils/security'

const router = useRouter()
const userInfo = ref({})

onMounted(() => {
  const info = UserInfoStorage.get()
  if (info) userInfo.value = info
})

const handleLogout = async () => {
  try { await logout() } catch (e) {}
  TokenStorage.remove()
  UserInfoStorage.remove()
  ElMessage.success('已退出登录')
  router.push('/login')
}
</script>

<style scoped>
.home-container {
  min-height: 100vh;
  background: #020408;
  position: relative;
  overflow: hidden;
  font-family: 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif;
}

.top-bar {
  position: fixed;
  top: 0;
  right: 0;
  padding: 15px 25px;
  display: flex;
  align-items: center;
  gap: 15px;
  z-index: 100;
}

.user-name {
  color: rgba(200, 230, 255, 0.9);
  font-size: 14px;
  letter-spacing: 0.5px;
}

.tech-button-sm {
  height: 30px;
  padding: 0 14px;
  border: none;
  border-radius: 4px;
  background: linear-gradient(90deg, rgba(0, 240, 255, 0.12) 0%, rgba(0, 160, 255, 0.08) 100%);
  color: #00f0ff;
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 1px;
  cursor: pointer;
  transition: all 0.25s ease;
  box-shadow: 0 0 0 1px rgba(0, 240, 255, 0.25);
}
.tech-button-sm:hover {
  background: linear-gradient(90deg, rgba(0, 240, 255, 0.22) 0%, rgba(0, 160, 255, 0.14) 100%);
  box-shadow: 0 0 0 1px rgba(0, 240, 255, 0.5), 0 0 16px rgba(0, 240, 255, 0.2);
}

.side-menu {
  position: fixed;
  left: 0;
  top: 0;
  width: 130px;
  height: 100vh;
  background: rgba(6, 12, 20, 0.75);
  backdrop-filter: blur(10px);
  padding-top: 60px;
  z-index: 99;
  border-right: 1px solid rgba(0, 160, 255, 0.12);
}

.menu-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 18px 10px;
  color: rgba(150, 190, 230, 0.7);
  cursor: pointer;
  transition: all 0.25s ease;
  border-left: 3px solid transparent;
  font-size: 12px;
  letter-spacing: 0.5px;
}

.menu-item:hover {
  color: #e6f7ff;
  background: rgba(0, 240, 255, 0.08);
}

.menu-item.active {
  color: #00f0ff;
  background: rgba(0, 240, 255, 0.1);
  border-left-color: #00f0ff;
  text-shadow: 0 0 10px rgba(0, 240, 255, 0.35);
}

.menu-icon {
  font-size: 22px;
  margin-bottom: 6px;
}

.home-content {
  position: relative;
  z-index: 10;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 60px 20px 20px;
  margin-left: 130px;
}

.title {
  color: #e6f7ff;
  font-size: 36px;
  margin-bottom: 10px;
  letter-spacing: 3px;
  text-shadow: 0 0 30px rgba(0, 240, 255, 0.45);
  font-weight: 600;
}

.subtitle {
  color: rgba(0, 240, 255, 0.55);
  font-size: 13px;
  letter-spacing: 4px;
  margin-bottom: 50px;
  font-weight: 500;
}

.module-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 24px;
  max-width: 1000px;
  width: 100%;
}

.module-card {
  background: rgba(10, 18, 30, 0.6);
  border: 1px solid rgba(0, 160, 255, 0.18);
  border-radius: 8px;
  padding: 32px 20px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  backdrop-filter: blur(6px);
}

.module-card:hover {
  border-color: rgba(0, 240, 255, 0.5);
  box-shadow: 0 0 24px rgba(0, 160, 255, 0.2), inset 0 0 20px rgba(0, 240, 255, 0.05);
  transform: translateY(-4px);
}

.module-card.admin-card {
  border-color: rgba(255, 100, 100, 0.25);
}

.module-card.admin-card:hover {
  border-color: rgba(255, 100, 100, 0.6);
  box-shadow: 0 0 24px rgba(255, 80, 80, 0.2), inset 0 0 20px rgba(255, 100, 100, 0.05);
}

.module-icon {
  font-size: 44px;
  display: block;
  margin-bottom: 14px;
}

.module-card h3 {
  color: #e6f7ff;
  font-size: 17px;
  margin-bottom: 10px;
  letter-spacing: 1px;
}

.module-card p {
  color: rgba(150, 190, 230, 0.7);
  font-size: 12px;
  line-height: 1.5;
}
</style>
