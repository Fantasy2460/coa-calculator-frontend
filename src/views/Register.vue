<template>
  <div class="register-container">
    <TornadoBackground />

    <div class="register-card">
      <div class="card-border"></div>
      <div class="corner corner-tl"></div>
      <div class="corner corner-tr"></div>
      <div class="corner corner-bl"></div>
      <div class="corner corner-br"></div>

      <div class="card-header">
        <div class="logo-icon"></div>
        <h2>NEW USER REGISTRATION</h2>
        <p class="subtitle">CREATE SYSTEM ACCESS ACCOUNT</p>
      </div>

      <el-form :model="form" :rules="rules" ref="formRef" class="tech-form">
        <el-form-item prop="userName">
          <div class="input-label"><span class="label-id">01</span> USER_ID</div>
          <el-input v-model="form.userName" placeholder="请输入用户名" class="tech-input">
            <template #prefix><span class="input-prefix">></span></template>
          </el-input>
        </el-form-item>

        <el-form-item prop="nickName">
          <div class="input-label"><span class="label-id">02</span> DISPLAY_NAME</div>
          <el-input v-model="form.nickName" placeholder="请输入昵称（可选）" class="tech-input">
            <template #prefix><span class="input-prefix">></span></template>
          </el-input>
        </el-form-item>

        <el-form-item prop="password">
          <div class="input-label"><span class="label-id">03</span> PASSCODE</div>
          <el-input v-model="form.password" type="password" placeholder="请输入密码" show-password class="tech-input">
            <template #prefix><span class="input-prefix">></span></template>
          </el-input>
        </el-form-item>

        <el-form-item prop="confirmPassword">
          <div class="input-label"><span class="label-id">04</span> CONFIRM_PASSCODE</div>
          <el-input v-model="form.confirmPassword" type="password" placeholder="请确认密码" show-password class="tech-input">
            <template #prefix><span class="input-prefix">></span></template>
          </el-input>
        </el-form-item>

        <el-form-item prop="email">
          <div class="input-label"><span class="label-id">05</span> EMAIL</div>
          <el-input v-model="form.email" placeholder="请输入邮箱（可选）" class="tech-input">
            <template #prefix><span class="input-prefix">></span></template>
          </el-input>
        </el-form-item>

        <el-form-item prop="phoneNumber">
          <div class="input-label"><span class="label-id">06</span> MOBILE</div>
          <el-input v-model="form.phoneNumber" placeholder="请输入手机号（可选）" class="tech-input">
            <template #prefix><span class="input-prefix">></span></template>
          </el-input>
        </el-form-item>

        <el-form-item>
          <button class="tech-button" @click="handleRegister" :disabled="loading">
            <span class="btn-glow"></span>
            <span class="btn-text">{{ loading ? 'PROCESSING...' : 'CREATE ACCOUNT' }}</span>
          </button>
        </el-form-item>
      </el-form>

      <div class="login-link">
        <span class="dash">——</span>
        已有账号？<router-link to="/login">返回登录</router-link>
        <span class="dash">——</span>
      </div>

      <div class="system-status">
        <span class="status-dot"></span>
        <span class="status-text">SYSTEM ONLINE</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { register } from '../api'
import TornadoBackground from '../components/TornadoBackground.vue'
import { TokenStorage, UserInfoStorage } from '../utils/security'

const router = useRouter()
const formRef = ref(null)
const loading = ref(false)

const form = reactive({
  userName: '',
  nickName: '',
  password: '',
  confirmPassword: '',
  email: '',
  phoneNumber: ''
})

const validateConfirmPassword = (rule, value, callback) => {
  if (value !== form.password) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const rules = {
  userName: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }, { min: 6, message: '密码至少6位', trigger: 'blur' }],
  confirmPassword: [{ required: true, message: '请确认密码', trigger: 'blur' }, { validator: validateConfirmPassword, trigger: 'blur' }]
}

const handleRegister = async () => {
  await formRef.value.validate()
  loading.value = true
  try {
    const res = await register(form)
    TokenStorage.set(res.data.token)
    UserInfoStorage.set(res.data)
    ElMessage.success('注册成功')
    router.push('/home')
  } catch (e) {
    ElMessage.error(e.response?.data?.message || '注册失败')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.register-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: #020408;
  position: relative;
  overflow: hidden;
  padding: 20px;
  font-family: 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif;
}

.register-card {
  position: relative;
  width: 460px;
  padding: 40px 40px 32px;
  background: rgba(10, 18, 30, 0.65);
  border-radius: 4px;
  backdrop-filter: blur(16px);
  box-shadow:
    0 0 0 1px rgba(0, 240, 255, 0.08),
    0 20px 60px rgba(0, 0, 0, 0.6),
    0 0 40px rgba(0, 160, 255, 0.08);
  z-index: 10;
  overflow: hidden;
}

.card-border {
  position: absolute;
  inset: 0;
  border-radius: 4px;
  padding: 1px;
  background: linear-gradient(
    135deg,
    rgba(0, 240, 255, 0.35) 0%,
    rgba(0, 120, 255, 0.12) 50%,
    rgba(0, 240, 255, 0.35) 100%
  );
  -webkit-mask:
    linear-gradient(#fff 0 0) content-box,
    linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  pointer-events: none;
}

.corner {
  position: absolute;
  width: 14px;
  height: 14px;
  border-color: #00f0ff;
  border-style: solid;
  pointer-events: none;
  opacity: 0.7;
}
.corner-tl { top: 10px; left: 10px; border-width: 2px 0 0 2px; }
.corner-tr { top: 10px; right: 10px; border-width: 2px 2px 0 0; }
.corner-bl { bottom: 10px; left: 10px; border-width: 0 0 2px 2px; }
.corner-br { bottom: 10px; right: 10px; border-width: 0 2px 2px 0; }

.card-header { text-align: center; margin-bottom: 26px; }
.logo-icon {
  width: 48px; height: 48px; margin: 0 auto 14px;
  background: linear-gradient(135deg, #00f0ff 0%, #0080ff 100%);
  border-radius: 8px;
  box-shadow: 0 0 20px rgba(0, 240, 255, 0.35);
  position: relative;
}
.logo-icon::after {
  content: ''; position: absolute; inset: 8px;
  border: 2px solid rgba(2, 4, 8, 0.8); border-radius: 3px;
}

h2 { margin: 0; font-size: 20px; font-weight: 600; letter-spacing: 2px; color: #e6f7ff; text-shadow: 0 0 18px rgba(0, 240, 255, 0.35); }
.subtitle { margin: 6px 0 0; font-size: 11px; letter-spacing: 3px; color: rgba(0, 240, 255, 0.55); font-weight: 500; }

.tech-form :deep(.el-form-item) { margin-bottom: 16px; }
.input-label { font-size: 10px; letter-spacing: 1.5px; color: rgba(150, 200, 255, 0.7); margin-bottom: 6px; display: flex; align-items: center; gap: 6px; }
.label-id { color: #00f0ff; font-weight: 600; font-size: 9px; opacity: 0.85; }

.tech-input :deep(.el-input__wrapper) {
  --el-input-bg-color: rgba(0, 20, 40, 0.55) !important;
  --el-input-border-color: rgba(0, 160, 255, 0.25) !important;
  --el-input-hover-border-color: rgba(0, 240, 255, 0.5) !important;
  --el-input-focus-border-color: #00f0ff !important;
  background-color: rgba(0, 20, 40, 0.55) !important;
  box-shadow: inset 0 0 0 1px rgba(0, 160, 255, 0.25) !important;
  border-radius: 4px;
  padding: 0 12px;
  transition: all 0.25s ease;
}

.tech-input :deep(.el-input__inner) {
  color: #dff6ff;
  height: 42px;
  font-size: 14px;
  letter-spacing: 0.5px;
  background: transparent !important;
  box-shadow: none !important;
}

.tech-input :deep(.el-input__inner::placeholder) {
  color: rgba(120, 170, 210, 0.45);
}

.tech-input :deep(.el-input__wrapper:hover),
.tech-input :deep(.el-input__wrapper.is-focus) {
  --el-input-bg-color: rgba(0, 30, 55, 0.65) !important;
  background-color: rgba(0, 30, 55, 0.65) !important;
  box-shadow: inset 0 0 0 1px rgba(0, 240, 255, 0.5), 0 0 14px rgba(0, 160, 255, 0.18) !important;
}

.tech-input :deep(.el-input__prefix),
.tech-input :deep(.el-input__suffix) {
  color: #00f0ff;
}

.tech-input :deep(.el-input__icon) {
  color: #00f0ff;
}

.tech-input :deep(.el-input__inner:-webkit-autofill),
.tech-input :deep(.el-input__inner:-webkit-autofill:hover),
.tech-input :deep(.el-input__inner:-webkit-autofill:focus) {
  -webkit-box-shadow: 0 0 0 1000px rgba(0, 20, 40, 0.55) inset !important;
  -webkit-text-fill-color: #dff6ff !important;
  caret-color: #dff6ff !important;
  transition: background-color 5000s ease-in-out 0s !important;
}

.input-prefix { color: #00f0ff; font-weight: 700; font-size: 12px; margin-right: 4px; opacity: 0.8; }

.tech-button {
  position: relative; width: 100%; height: 44px; margin-top: 4px;
  border: none; border-radius: 4px;
  background: linear-gradient(90deg, rgba(0, 240, 255, 0.12) 0%, rgba(0, 160, 255, 0.08) 100%);
  color: #00f0ff; font-size: 13px; font-weight: 600; letter-spacing: 2px;
  cursor: pointer; overflow: hidden; transition: all 0.25s ease;
  box-shadow: 0 0 0 1px rgba(0, 240, 255, 0.25);
}
.tech-button:hover:not(:disabled) {
  background: linear-gradient(90deg, rgba(0, 240, 255, 0.22) 0%, rgba(0, 160, 255, 0.14) 100%);
  box-shadow: 0 0 0 1px rgba(0, 240, 255, 0.5), 0 0 24px rgba(0, 240, 255, 0.2);
  transform: translateY(-1px);
}
.tech-button:disabled { opacity: 0.6; cursor: not-allowed; }
.btn-glow {
  position: absolute; top: 0; left: -100%; width: 100%; height: 100%;
  background: linear-gradient(90deg, transparent 0%, rgba(0, 240, 255, 0.18) 50%, transparent 100%);
  animation: shimmer 2.5s infinite;
}
@keyframes shimmer { 0% { left: -100%; } 100% { left: 100%; } }
.btn-text { position: relative; z-index: 1; }

.login-link {
  text-align: center; margin-top: 16px; font-size: 12px;
  color: rgba(150, 190, 230, 0.6);
  display: flex; align-items: center; justify-content: center; gap: 10px;
}
.dash { color: rgba(0, 240, 255, 0.25); letter-spacing: 2px; }
.login-link a { color: #00f0ff; text-decoration: none; font-weight: 500; transition: all 0.2s; }
.login-link a:hover { text-shadow: 0 0 10px rgba(0, 240, 255, 0.5); }

.system-status {
  position: absolute; bottom: 14px; right: 18px;
  display: flex; align-items: center; gap: 6px;
  font-size: 9px; letter-spacing: 1px; color: rgba(120, 200, 120, 0.8);
}
.status-dot { width: 6px; height: 6px; background: #00ff88; border-radius: 50%; box-shadow: 0 0 6px #00ff88; animation: pulse 1.6s infinite; }
@keyframes pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.5; transform: scale(0.85); } }
.status-text { opacity: 0.85; }
</style>