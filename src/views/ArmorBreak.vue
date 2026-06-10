<template>
  <div class="page-container">
    <!-- 右上角退出登录 -->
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
      <div class="menu-item active">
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
      <div class="menu-item" @click="router.push('/home')">
        <span class="menu-icon">🏠</span>
        <span>首页</span>
      </div>
    </div>

    <!-- 主内容区 -->
    <div class="main-content">
      <h2 class="page-title">破防提升计算面板</h2>
      
      <div class="compare-container">
        <!-- 左侧：当前属性 -->
        <div class="compare-panel before-panel">
          <div class="panel-header">
            <h3>当前属性</h3>
          </div>
          <div class="total-attributes">
            <TemplateSelector
              :getAttrsData="getAttrsData"
              :applyTemplate="applyTemplate"
            />
            <div class="attr-grid">
              <div class="attr-item" v-for="(value, key) in baseAttrs" :key="key">
                <span class="attr-label">{{ attrLabels[key] }}</span>
                <div class="attr-input-wrapper">
                  <el-input-number v-model="baseAttrs[key]" :controls="false" size="small" class="attr-input" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 中间：属性变化和提升率 -->
        <div class="compare-arrow">
          <div class="arrow-icon">→</div>
          <div class="diff-panel">
            <h4>属性提升值</h4>
            <div class="diff-item" v-for="(value, key) in diffAttrs" :key="key">
              <span class="diff-label">{{ attrLabels[key] }}</span>
              <div class="diff-input-wrapper">
                <el-input-number v-model="diffAttrs[key]" :controls="false" size="small" class="diff-input" />
              </div>
            </div>
          </div>
          <div class="boost-panel">
            <h4>总提升率</h4>
            <span class="boost-value" :class="{ positive: totalBoostRate > 0, negative: totalBoostRate < 0 }">
              {{ totalBoostRate > 0 ? '+' : '' }}{{ totalBoostRate }}%
            </span>
          </div>
        </div>

        <!-- 右侧：提升后属性 -->
        <div class="compare-panel after-panel">
          <div class="panel-header">
            <h3>提升后属性</h3>
          </div>
          <div class="total-attributes">
            <div class="attr-grid">
              <div class="attr-item" v-for="(value, key) in afterAttrs" :key="key">
                <span class="attr-label">{{ attrLabels[key] }}</span>
                <div class="attr-input-wrapper">
                  <el-input-number v-model="afterAttrs[key]" :controls="false" size="small" class="attr-input after-input" @change="onAfterAttrChange(key)" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { logout } from '../api'
import TemplateSelector from '../components/TemplateSelector.vue'
import { TokenStorage, UserInfoStorage } from '../utils/security'

const CACHE_KEY = 'armor_break_calculator_cache'
const saveToCache = (data) => { try { localStorage.setItem(CACHE_KEY, JSON.stringify(data)) } catch (e) {} }
const loadFromCache = () => { try { const c = localStorage.getItem(CACHE_KEY); return c ? JSON.parse(c) : null } catch (e) { return null } }

const router = useRouter()
const userInfo = ref({})

const attrLabels = {
  attack: '攻击力',
  armorBreakAttack: '破防攻击力',
  divineArmorBreak: '神格破防',
  divineArmorBreakBonus: '神格破防增伤',
  penetration: '穿透',
  enemyDefense: '敌人防御力',
  enemyReduction: '敌人减免'
}

// 当前属性
const baseAttrs = ref({
  attack: 0, armorBreakAttack: 0, divineArmorBreak: 0, divineArmorBreakBonus: 0,
  penetration: 0, enemyDefense: 0, enemyReduction: 0
})

// 属性提升值
const diffAttrs = ref({
  attack: 0, armorBreakAttack: 0, divineArmorBreak: 0, divineArmorBreakBonus: 0,
  penetration: 0, enemyDefense: 0, enemyReduction: 0
})

// 提升后属性（可编辑）
const afterAttrs = ref({
  attack: 0, armorBreakAttack: 0, divineArmorBreak: 0, divineArmorBreakBonus: 0,
  penetration: 0, enemyDefense: 0, enemyReduction: 0
})

// 获取当前属性数据（用于保存/更新模板）
const getAttrsData = () => ({
  physicalAttack: baseAttrs.value.attack,
  armorBreakAttack: baseAttrs.value.armorBreakAttack,
  divineArmorBreak: baseAttrs.value.divineArmorBreak,
  divineArmorBreakBonus: baseAttrs.value.divineArmorBreakBonus,
  penetration: baseAttrs.value.penetration,
  enemyDefense: baseAttrs.value.enemyDefense,
  enemyReduction: baseAttrs.value.enemyReduction
})

// 应用模板数据
const applyTemplate = (tpl) => {
  baseAttrs.value.attack = tpl.physicalAttack || 0
  baseAttrs.value.armorBreakAttack = tpl.armorBreakAttack || 0
  baseAttrs.value.divineArmorBreak = tpl.divineArmorBreak || 0
  baseAttrs.value.divineArmorBreakBonus = tpl.divineArmorBreakBonus || 0
  baseAttrs.value.penetration = tpl.penetration || 0
  baseAttrs.value.enemyDefense = tpl.enemyDefense || 0
  baseAttrs.value.enemyReduction = tpl.enemyReduction || 0
}

// 当右侧提升后属性变化时，更新中间差值
const onAfterAttrChange = (key) => {
  diffAttrs.value[key] = afterAttrs.value[key] - baseAttrs.value[key]
}

// 监听基础属性变化，同步更新提升后属性
watch(baseAttrs, (newVal) => {
  Object.keys(newVal).forEach(key => {
    afterAttrs.value[key] = newVal[key] + diffAttrs.value[key]
  })
}, { deep: true })

// 监听差值变化，同步更新提升后属性
watch(diffAttrs, (newVal) => {
  Object.keys(newVal).forEach(key => {
    afterAttrs.value[key] = baseAttrs.value[key] + newVal[key]
  })
}, { deep: true })

// 计算有效攻击值
const calcEffectiveAttack = (attack, armorBreakAttack, divineArmorBreak, divineArmorBreakBonus, penetration, enemyDefense, enemyReduction) => {
  const actualDefense = enemyDefense * (100 - penetration) / 100
  const defenseReductionRate = (actualDefense / (actualDefense + 4000)) * 100
  const actualDivineArmorBreak = divineArmorBreak * (100 + divineArmorBreakBonus) / 100
  const totalArmorBreakAttack = armorBreakAttack + actualDivineArmorBreak
  return (attack * (100 - defenseReductionRate) / 100 + totalArmorBreakAttack) * (100 - enemyReduction) / 100
}

// 总提升率计算
const totalBoostRate = computed(() => {
  const { attack, armorBreakAttack, divineArmorBreak, divineArmorBreakBonus, penetration, enemyDefense, enemyReduction } = baseAttrs.value
  const after = afterAttrs.value
  const beforeEffective = calcEffectiveAttack(attack, armorBreakAttack, divineArmorBreak, divineArmorBreakBonus, penetration, enemyDefense, enemyReduction)
  const afterEffective = calcEffectiveAttack(after.attack, after.armorBreakAttack, after.divineArmorBreak, after.divineArmorBreakBonus, after.penetration, after.enemyDefense, after.enemyReduction)
  if (beforeEffective === 0) return 0
  return (((afterEffective / beforeEffective) - 1) * 100).toFixed(2)
})

onMounted(() => {
  const info = UserInfoStorage.get()
  if (info) userInfo.value = info
  const cached = loadFromCache()
  if (cached) {
    if (cached.baseAttrs) Object.assign(baseAttrs.value, cached.baseAttrs)
    if (cached.diffAttrs) Object.assign(diffAttrs.value, cached.diffAttrs)
    if (cached.afterAttrs) Object.assign(afterAttrs.value, cached.afterAttrs)
  }
})

watch([baseAttrs, diffAttrs, afterAttrs], () => {
  saveToCache({ baseAttrs: baseAttrs.value, diffAttrs: diffAttrs.value, afterAttrs: afterAttrs.value })
}, { deep: true })

const handleLogout = async () => {
  try { await logout() } catch (e) {}
  TokenStorage.remove()
  UserInfoStorage.remove()
  ElMessage.success('已退出登录')
  router.push('/login')
}
</script>


<style scoped>
.page-container { min-height: 100vh; background: #020408; position: relative; font-family: 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif; }
.top-bar { position: fixed; top: 0; right: 0; padding: 15px 25px; display: flex; align-items: center; gap: 15px; z-index: 100; }
.user-name { color: rgba(200, 230, 255, 0.9); font-size: 14px; letter-spacing: 0.5px; }
.tech-button-sm { height: 30px; padding: 0 14px; border: none; border-radius: 4px; background: linear-gradient(90deg, rgba(0, 240, 255, 0.12) 0%, rgba(0, 160, 255, 0.08) 100%); color: #00f0ff; font-size: 12px; font-weight: 500; letter-spacing: 1px; cursor: pointer; transition: all 0.25s ease; box-shadow: 0 0 0 1px rgba(0, 240, 255, 0.25); }
.tech-button-sm:hover { background: linear-gradient(90deg, rgba(0, 240, 255, 0.22) 0%, rgba(0, 160, 255, 0.14) 100%); box-shadow: 0 0 0 1px rgba(0, 240, 255, 0.5), 0 0 16px rgba(0, 240, 255, 0.2); }
.side-menu { position: fixed; left: 0; top: 0; width: 130px; height: 100vh; background: rgba(6, 12, 20, 0.75); backdrop-filter: blur(10px); padding-top: 60px; z-index: 99; border-right: 1px solid rgba(0, 160, 255, 0.12); }
.menu-item { display: flex; flex-direction: column; align-items: center; padding: 18px 10px; color: rgba(150, 190, 230, 0.7); cursor: pointer; transition: all 0.25s ease; border-left: 3px solid transparent; font-size: 12px; letter-spacing: 0.5px; }
.menu-item:hover { color: #e6f7ff; background: rgba(0, 240, 255, 0.08); }
.menu-item.active { color: #00f0ff; background: rgba(0, 240, 255, 0.1); border-left-color: #00f0ff; text-shadow: 0 0 10px rgba(0, 240, 255, 0.35); }
.menu-icon { font-size: 22px; margin-bottom: 6px; }
.main-content { margin-left: 130px; padding: 50px 30px 20px; min-height: 100vh; }
.page-title { color: #e6f7ff; text-align: center; margin-bottom: 30px; font-size: 20px; letter-spacing: 2px; text-shadow: 0 0 18px rgba(0, 240, 255, 0.35); font-weight: 600; }
.compare-container { display: flex; justify-content: center; align-items: flex-start; gap: 30px; }
.compare-panel { background: rgba(10, 18, 30, 0.6); border: 1px solid rgba(0, 160, 255, 0.18); border-radius: 8px; padding: 20px; width: 320px; backdrop-filter: blur(6px); }
.compare-panel h3 { color: #e6f7ff; text-align: center; margin: 0; font-size: 15px; }
.panel-header { display: flex; justify-content: center; align-items: center; margin-bottom: 15px; }
.before-panel h3 { color: #ff6b6b; }
.after-panel h3 { color: #51cf66; }
.total-attributes { background: rgba(0, 20, 40, 0.35); border: 1px solid rgba(0, 160, 255, 0.1); border-radius: 6px; padding: 15px; }
.attr-grid { display: flex; flex-direction: column; gap: 10px; }
.attr-item { display: flex; justify-content: space-between; align-items: center; padding: 8px 12px; background: rgba(0, 30, 55, 0.25); border-radius: 4px; }
.attr-label { color: rgba(150, 190, 230, 0.8); font-size: 13px; flex-shrink: 0; }
.attr-input { width: 100px; flex-shrink: 0; }
.attr-input-wrapper { display: flex; align-items: center; min-width: 100px; justify-content: flex-end; }
.attr-input :deep(.el-input__wrapper) { background: rgba(0, 20, 40, 0.55) !important; box-shadow: none !important; border: 1px solid rgba(0, 160, 255, 0.2); border-radius: 4px; }
.attr-input :deep(.el-input__wrapper):hover { border-color: rgba(0, 240, 255, 0.45); }
.attr-input :deep(.el-input__wrapper.is-focus) { border-color: #00f0ff !important; }
.attr-input :deep(.el-input__inner) { background: transparent !important; color: #e6f7ff !important; text-align: right; height: 28px; font-size: 13px; }
.after-input :deep(.el-input__inner) { color: #51cf66 !important; }
.compare-arrow { display: flex; flex-direction: column; align-items: center; padding-top: 30px; }
.arrow-icon { font-size: 32px; color: #00f0ff; margin-bottom: 15px; text-shadow: 0 0 12px rgba(0, 240, 255, 0.4); }
.diff-panel { background: rgba(10, 18, 30, 0.6); border: 1px solid rgba(0, 160, 255, 0.18); border-radius: 8px; padding: 15px; width: 200px; backdrop-filter: blur(6px); }
.diff-panel h4 { color: #00f0ff; text-align: center; margin-bottom: 12px; font-size: 13px; letter-spacing: 1px; }
.diff-item { display: flex; justify-content: space-between; align-items: center; padding: 6px 0; font-size: 12px; }
.diff-label { color: rgba(150, 190, 230, 0.7); }
.diff-input-wrapper { display: flex; align-items: center; }
.diff-input { width: 80px; }
.diff-input :deep(.el-input__wrapper) { background: rgba(0, 20, 40, 0.55) !important; box-shadow: none !important; border: 1px solid rgba(0, 160, 255, 0.2); border-radius: 4px; }
.diff-input :deep(.el-input__wrapper):hover { border-color: rgba(0, 240, 255, 0.45); }
.diff-input :deep(.el-input__wrapper.is-focus) { border-color: #00f0ff !important; }
.diff-input :deep(.el-input__inner) { background: transparent !important; color: #51cf66 !important; text-align: right; height: 24px; font-size: 12px; }
.boost-panel { background: rgba(10, 18, 30, 0.6); border: 1px solid rgba(0, 160, 255, 0.18); border-radius: 8px; padding: 15px; width: 200px; margin-top: 15px; text-align: center; backdrop-filter: blur(6px); }
.boost-panel h4 { color: #00f0ff; margin-bottom: 8px; font-size: 13px; letter-spacing: 1px; }
.boost-value { font-size: 22px; font-weight: bold; color: #e6f7ff; }
.boost-value.positive { color: #51cf66; }
.boost-value.negative { color: #ff6b6b; }
</style>
