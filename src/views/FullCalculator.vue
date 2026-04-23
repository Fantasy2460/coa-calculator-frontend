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
      <div class="menu-item" @click="router.push('/armor-break')">
        <span class="menu-icon">🛡</span>
        <span>破防计算</span>
      </div>
      <div class="menu-item active">
        <span class="menu-icon">📊</span>
        <span>综合计算</span>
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
      <h2 class="page-title">属性综合计算面板</h2>
      
      <!-- 职业类型选择 -->
      <div class="options-bar">
        <div class="option-group">
          <span class="option-label">职业类型：</span>
          <el-radio-group v-model="jobType" size="small">
            <el-radio-button label="physical">物理职业</el-radio-button>
            <el-radio-button label="magic">魔法职业</el-radio-button>
          </el-radio-group>
        </div>
        <el-checkbox v-model="mineWarMode" class="mode-checkbox">
          <span class="checkbox-label">⛏️ 矿战模式</span>
        </el-checkbox>
        <el-checkbox v-if="mineWarMode" v-model="selfAnomalyMode" class="mode-checkbox">
          <span class="checkbox-label">👻 自异常</span>
        </el-checkbox>
        <el-button type="warning" size="small" @click="clearAll">🗑️ 一键清空</el-button>
      </div>
      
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
            <div class="attr-search">
              <el-input v-model="attrSearch" placeholder="搜索属性" size="small" clearable :prefix-icon="Search" />
            </div>
            <div class="attr-section">
              <div class="section-title">基础属性</div>
              <div class="attr-grid">
                <div class="attr-item" v-for="key in filterKeys(basicAttrKeys)" :key="key">
                  <span class="attr-label">{{ attrLabels[key] }}</span>
                  <el-input-number v-model="baseAttrs[key]" :controls="false" size="small" class="attr-input" />
                </div>
              </div>
            </div>
            <div class="attr-section">
              <div class="section-title">伤害乘区</div>
              <div class="attr-grid">
                <div class="attr-item" v-for="key in filterKeys(damageAttrKeys)" :key="key">
                  <span class="attr-label">{{ attrLabels[key] }}</span>
                  <el-input-number v-model="baseAttrs[key]" :controls="false" size="small" class="attr-input" />
                </div>
              </div>
            </div>
            <div class="attr-section">
              <div class="section-title">破防属性</div>
              <div class="attr-grid">
                <div class="attr-item" v-for="key in filterKeys(armorBreakAttrKeys)" :key="key">
                  <span class="attr-label">{{ attrLabels[key] }}</span>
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
            <div class="attr-search">
              <el-input v-model="attrSearch" placeholder="搜索属性" size="small" clearable :prefix-icon="Search" />
            </div>
            <div class="diff-section">
              <div class="diff-item" v-for="key in filterKeys([...basicAttrKeys, ...damageAttrKeys, ...armorBreakAttrKeys])" :key="key">
                <span class="diff-label">{{ attrLabels[key] }}</span>
                <el-input-number v-model="diffAttrs[key]" :controls="false" size="small" class="diff-input" :min="-999999" />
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
            <div class="attr-search">
              <el-input v-model="attrSearch" placeholder="搜索属性" size="small" clearable :prefix-icon="Search" />
            </div>
            <div class="attr-section">
              <div class="section-title">基础属性</div>
              <div class="attr-grid">
                <div class="attr-item" v-for="key in basicAttrKeys" :key="key">
                  <span class="attr-label">{{ attrLabels[key] }}</span>
                  <el-input-number v-model="afterAttrs[key]" :controls="false" size="small" class="attr-input after-input" @change="onAfterAttrChange(key)" />
                </div>
              </div>
            </div>
            <div class="attr-section">
              <div class="section-title">伤害乘区</div>
              <div class="attr-grid">
                <div class="attr-item" v-for="key in filterKeys(damageAttrKeys)" :key="key">
                  <span class="attr-label">{{ attrLabels[key] }}</span>
                  <el-input-number v-model="afterAttrs[key]" :controls="false" size="small" class="attr-input after-input" @change="onAfterAttrChange(key)" />
                </div>
              </div>
            </div>
            <div class="attr-section">
              <div class="section-title">破防属性</div>
              <div class="attr-grid">
                <div class="attr-item" v-for="key in filterKeys(armorBreakAttrKeys)" :key="key">
                  <span class="attr-label">{{ attrLabels[key] }}</span>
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
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import { logout } from '../api'
import TemplateSelector from '../components/TemplateSelector.vue'
import { TokenStorage, UserInfoStorage } from '../utils/security'

const CACHE_KEY = 'full_calculator_cache'
const saveToCache = (data) => { try { localStorage.setItem(CACHE_KEY, JSON.stringify(data)) } catch (e) {} }
const loadFromCache = () => { try { const c = localStorage.getItem(CACHE_KEY); return c ? JSON.parse(c) : null } catch (e) { return null } }

const router = useRouter()
const userInfo = ref({})
const jobType = ref('physical')
const mineWarMode = ref(false)
const selfAnomalyMode = ref(false)

// 属性标签
const attrLabels = {
  // 基础属性
  physicalAttack: '物理攻击',
  magicAttack: '魔法攻击',
  health: '生命值',
  strength: '力量',
  intelligence: '智力',
  agility: '敏捷',
  spirit: '精神',
  constitution: '体质',
  attackSpeed: '攻速',
  physicalDefense: '物理防御',
  magicDefense: '魔法防御',
  // 伤害乘区
  attributeEnhance: '属性强化',
  attributeStrength: '属性强度',
  criticalRate: '暴击率',
  physicalCritRate: '物理暴击率',
  magicCritRate: '魔法暴击率',
  criticalDamage: '暴击伤害',
  skillDamage: '技能伤害',
  damageIncrease: '伤害提升',
  emblemDamageIncrease: '徽记增伤',
  guildDamageIncrease: '冒险团增伤',
  circuitDamageIncrease: '回路增伤',
  petDamageIncrease: '宠物增伤',
  costumeDamageIncrease: '装扮增伤',
  additionalDamage: '附加伤害',
  allAttributeDamage: '全属性伤害',
  bossSuppression: 'Boss克制',
  anomalySuppression: '异常克制',
  cooldownReduction: '冷却速度',
  // 破防属性
  armorBreakAttack: '破防攻击力',
  divineArmorBreak: '神格破防',
  divineArmorBreakBonus: '神格破防增伤',
  penetration: '穿透',
  enemyDefense: '敌人防御力',
  enemyReduction: '敌人减免'
}

// 属性分组
const basicAttrKeys = ['physicalAttack', 'magicAttack', 'health', 'strength', 'intelligence', 'agility', 'spirit', 'constitution', 'attackSpeed', 'physicalDefense', 'magicDefense']
const damageAttrKeys = ['attributeEnhance', 'attributeStrength', 'criticalRate', 'physicalCritRate', 'magicCritRate', 'criticalDamage', 'skillDamage', 'damageIncrease', 'emblemDamageIncrease', 'guildDamageIncrease', 'circuitDamageIncrease', 'petDamageIncrease', 'costumeDamageIncrease', 'additionalDamage', 'allAttributeDamage', 'bossSuppression', 'anomalySuppression', 'cooldownReduction']
const armorBreakAttrKeys = ['armorBreakAttack', 'divineArmorBreak', 'divineArmorBreakBonus', 'penetration', 'enemyDefense', 'enemyReduction']

// 创建初始属性对象
const createAttrs = () => {
  const attrs = {}
  ;[...basicAttrKeys, ...damageAttrKeys, ...armorBreakAttrKeys].forEach(k => attrs[k] = 0)
  return attrs
}

const baseAttrs = ref(createAttrs())
const diffAttrs = ref(createAttrs())
const afterAttrs = ref(createAttrs())

// 属性搜索关键词
const attrSearch = ref('')

// 过滤属性键
const filterKeys = (keys) => {
  if (!attrSearch.value) return keys
  const kw = attrSearch.value.toLowerCase()
  return keys.filter(k => attrLabels[k]?.toLowerCase().includes(kw))
}

// 一键清空所有属性
const clearAll = () => {
  Object.keys(baseAttrs.value).forEach(k => baseAttrs.value[k] = 0)
  Object.keys(diffAttrs.value).forEach(k => diffAttrs.value[k] = 0)
  Object.keys(afterAttrs.value).forEach(k => afterAttrs.value[k] = 0)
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

// 各属性的本底值
const baseValues = {
  attributeEnhance: 220,
  attributeStrength: 220,
  criticalDamage: 100,
  skillDamage: 100,
  damageIncrease: 100,
  emblemDamageIncrease: 100,
  guildDamageIncrease: 100,
  circuitDamageIncrease: 100,
  petDamageIncrease: 100,
  costumeDamageIncrease: 100,
  additionalDamage: 100,
  allAttributeDamage: 100,
  criticalRate: 100,
  cooldownReduction: 100,
}

// 计算单个属性的提升率
const calcAttrBoostRate = (base, oldValue, diff) => {
  if (diff === 0) return 1
  return (base + oldValue + diff) / (base + oldValue)
}

// 计算暴击率的提升率（需要和暴击伤害联动）
const calcCritRateBoostRate = (critRate, critDamage, critRateDiff) => {
  if (critRateDiff === 0) return 1
  const oldCritRate = Math.min(100, critRate)
  const newCritRate = Math.min(100, critRate + critRateDiff)
  const oldExpected = oldCritRate * (100 + critDamage) + (100 - oldCritRate) * 100
  const newExpected = newCritRate * (100 + critDamage) + (100 - newCritRate) * 100
  return newExpected / oldExpected
}

// 计算有效攻击值（破防模块）
const calcEffectiveAttack = (attack, armorBreakAttack, divineArmorBreak, divineArmorBreakBonus, penetration, enemyDefense, enemyReduction) => {
  const actualDefense = enemyDefense * (100 - penetration) / 100
  const defenseReductionRate = (actualDefense / (actualDefense + 3000)) * 100
  const actualDivineArmorBreak = divineArmorBreak * (100 + divineArmorBreakBonus) / 100
  const totalArmorBreakAttack = armorBreakAttack + actualDivineArmorBreak
  return (attack * (100 - defenseReductionRate) / 100 + totalArmorBreakAttack) * (100 - enemyReduction) / 100
}

// 总提升率计算
const totalBoostRate = computed(() => {
  const base = baseAttrs.value
  const after = afterAttrs.value
  const diff = diffAttrs.value
  let rate = 1

  // 1. 属性强化/属性强度乘区
  if (diff.attributeEnhance !== 0) {
    rate *= calcAttrBoostRate(baseValues.attributeEnhance, base.attributeEnhance, diff.attributeEnhance)
  }
  if (diff.attributeStrength !== 0) {
    rate *= calcAttrBoostRate(baseValues.attributeStrength, base.attributeStrength, diff.attributeStrength)
  }

  // 2. 暴击伤害乘区
  if (diff.criticalDamage !== 0) {
    rate *= calcAttrBoostRate(baseValues.criticalDamage, base.criticalDamage, diff.criticalDamage)
  }

  // 3. 技能伤害乘区
  if (diff.skillDamage !== 0) {
    rate *= calcAttrBoostRate(baseValues.skillDamage, base.skillDamage, diff.skillDamage)
  }

  // 4. 伤害提升乘区
  if (diff.damageIncrease !== 0) {
    rate *= calcAttrBoostRate(baseValues.damageIncrease, base.damageIncrease, diff.damageIncrease)
  }

  // 5. 徽记增伤乘区
  if (diff.emblemDamageIncrease !== 0) {
    rate *= calcAttrBoostRate(baseValues.emblemDamageIncrease, base.emblemDamageIncrease, diff.emblemDamageIncrease)
  }

  // 5.1 冒险团增伤乘区
  if (diff.guildDamageIncrease !== 0) {
    rate *= calcAttrBoostRate(baseValues.guildDamageIncrease, base.guildDamageIncrease, diff.guildDamageIncrease)
  }

  // 5.1a 回路增伤乘区
  if (diff.circuitDamageIncrease !== 0) {
    rate *= calcAttrBoostRate(baseValues.circuitDamageIncrease, base.circuitDamageIncrease, diff.circuitDamageIncrease)
  }

  // 5.1b 宠物增伤乘区
  if (diff.petDamageIncrease !== 0) {
    rate *= calcAttrBoostRate(baseValues.petDamageIncrease, base.petDamageIncrease, diff.petDamageIncrease)
  }

  // 5.2 装扮增伤乘区
  if (diff.costumeDamageIncrease !== 0) {
    rate *= calcAttrBoostRate(baseValues.costumeDamageIncrease, base.costumeDamageIncrease, diff.costumeDamageIncrease)
  }

  // 5.3 附加伤害乘区
  if (diff.additionalDamage !== 0) {
    rate *= calcAttrBoostRate(baseValues.additionalDamage, base.additionalDamage, diff.additionalDamage)
  }

  // 5.4 全属性伤害乘区
  if (diff.allAttributeDamage !== 0) {
    rate *= calcAttrBoostRate(baseValues.allAttributeDamage, base.allAttributeDamage, diff.allAttributeDamage)
  }

  // 6. 暴击率乘区（需要结合暴击伤害计算）
  // 敏捷变化量换算为物理暴击率：物理暴击率变化 = 敏捷变化 / 200
  // 精神变化量换算为魔法暴击率：魔法暴击率变化 = 精神变化 / 200
  const agilityDiffToCrit = diff.agility / 200
  const spiritDiffToCrit = diff.spirit / 200
  
  let beforeSpecialCrit, effectiveCritRateDiff
  if (jobType.value === 'physical') {
    beforeSpecialCrit = base.physicalCritRate
    effectiveCritRateDiff = diff.criticalRate + diff.physicalCritRate + agilityDiffToCrit
  } else {
    beforeSpecialCrit = base.magicCritRate
    effectiveCritRateDiff = diff.criticalRate + diff.magicCritRate + spiritDiffToCrit
  }
  
  const beforeEffectiveCritRate = base.criticalRate + beforeSpecialCrit
  if (effectiveCritRateDiff !== 0) {
    rate *= calcCritRateBoostRate(beforeEffectiveCritRate, base.criticalDamage, effectiveCritRateDiff)
  }

  // 7. Boss克制和异常克制乘区
  if (mineWarMode.value) {
    // 矿战模式：只有勾选自异常时，异常克制才参与计算
    if (selfAnomalyMode.value && diff.anomalySuppression !== 0) {
      const before = base.anomalySuppression + 100
      const after = base.anomalySuppression + 100 + diff.anomalySuppression
      rate *= after / before
    }
  } else {
    // 非矿战模式：boss克制和异常克制合并为一个乘区
    const suppressionOld = base.bossSuppression + base.anomalySuppression
    const suppressionDiff = diff.bossSuppression + diff.anomalySuppression
    if (suppressionDiff !== 0) {
      const before = suppressionOld + 100
      const after = suppressionOld + 100 + suppressionDiff
      rate *= after / before
    }
  }

  // 8. 破防乘区
  const attack = jobType.value === 'physical' ? base.physicalAttack : base.magicAttack
  const attackAfter = jobType.value === 'physical' ? after.physicalAttack : after.magicAttack
  
  const beforeEffective = calcEffectiveAttack(attack, base.armorBreakAttack, base.divineArmorBreak, base.divineArmorBreakBonus, base.penetration, base.enemyDefense, base.enemyReduction)
  const afterEffective = calcEffectiveAttack(attackAfter, after.armorBreakAttack, after.divineArmorBreak, after.divineArmorBreakBonus, after.penetration, after.enemyDefense, after.enemyReduction)
  
  if (beforeEffective > 0 && afterEffective !== beforeEffective) {
    rate *= afterEffective / beforeEffective
  }

  return ((rate - 1) * 100).toFixed(2)
})

// 获取当前属性数据（用于保存/更新模板）
const getAttrsData = () => ({ ...baseAttrs.value })

// 应用模板数据
const applyTemplate = (tpl) => {
  Object.keys(baseAttrs.value).forEach(key => {
    baseAttrs.value[key] = tpl[key] || 0
  })
}

onMounted(() => {
  const info = UserInfoStorage.get()
  if (info) userInfo.value = info
  const cached = loadFromCache()
  if (cached) {
    if (cached.baseAttrs) Object.assign(baseAttrs.value, cached.baseAttrs)
    if (cached.diffAttrs) Object.assign(diffAttrs.value, cached.diffAttrs)
    if (cached.afterAttrs) Object.assign(afterAttrs.value, cached.afterAttrs)
    if (cached.jobType) jobType.value = cached.jobType
    if (cached.mineWarMode !== undefined) mineWarMode.value = cached.mineWarMode
    if (cached.selfAnomalyMode !== undefined) selfAnomalyMode.value = cached.selfAnomalyMode
  }
})

watch([baseAttrs, diffAttrs, afterAttrs, jobType, mineWarMode, selfAnomalyMode], () => {
  saveToCache({
    baseAttrs: baseAttrs.value,
    diffAttrs: diffAttrs.value,
    afterAttrs: afterAttrs.value,
    jobType: jobType.value,
    mineWarMode: mineWarMode.value,
    selfAnomalyMode: selfAnomalyMode.value
  })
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
.page-title { color: #e6f7ff; text-align: center; margin-bottom: 15px; font-size: 20px; letter-spacing: 2px; text-shadow: 0 0 18px rgba(0, 240, 255, 0.35); font-weight: 600; }

.options-bar { display: flex; justify-content: center; align-items: center; gap: 20px; margin-bottom: 20px; flex-wrap: wrap; }
.option-group { display: flex; align-items: center; gap: 10px; }
.option-label { color: #e6f7ff; font-size: 14px; }
.options-bar :deep(.el-radio-button__inner) { background: rgba(10, 18, 30, 0.6); border-color: rgba(0, 160, 255, 0.25); color: rgba(150, 190, 230, 0.8); }
.options-bar :deep(.el-radio-button__original-radio:checked + .el-radio-button__inner) { background: linear-gradient(135deg, rgba(0, 240, 255, 0.9) 0%, rgba(0, 160, 255, 0.9) 100%); border-color: #00f0ff; color: #020408; font-weight: bold; }
.options-bar :deep(.el-radio-button__inner:hover) { color: #00f0ff; }
.mode-checkbox { background: rgba(10, 18, 30, 0.55); padding: 8px 16px; border-radius: 6px; border: 1px solid rgba(0, 160, 255, 0.2); }
.mode-checkbox :deep(.el-checkbox__label) { color: #e6f7ff; }
.mode-checkbox :deep(.el-checkbox__input.is-checked + .el-checkbox__label) { color: #00f0ff; }
.checkbox-label { font-size: 14px; }

.compare-container { display: flex; justify-content: center; align-items: flex-start; gap: 20px; }
.compare-panel { background: rgba(10, 18, 30, 0.6); border: 1px solid rgba(0, 160, 255, 0.18); border-radius: 8px; padding: 15px; width: 350px; max-height: 80vh; overflow-y: auto; backdrop-filter: blur(6px); }
.compare-panel h3 { color: #e6f7ff; text-align: center; margin: 0; font-size: 15px; }
.panel-header { display: flex; justify-content: center; align-items: center; margin-bottom: 15px; }
.before-panel h3 { color: #ff6b6b; }
.after-panel h3 { color: #51cf66; }

.total-attributes { background: rgba(0, 20, 40, 0.35); border: 1px solid rgba(0, 160, 255, 0.1); border-radius: 6px; padding: 10px; }
.attr-search { margin-bottom: 8px; }
.attr-search :deep(.el-input__wrapper) { background: rgba(0, 20, 40, 0.55); box-shadow: none; border: 1px solid rgba(0, 160, 255, 0.2); border-radius: 4px; }
.attr-search :deep(.el-input__wrapper:hover) { border-color: rgba(0, 240, 255, 0.45); }
.attr-search :deep(.el-input__inner) { background: transparent; color: #e6f7ff; }
.attr-section { margin-bottom: 15px; }
.section-title { color: #00f0ff; font-size: 13px; margin-bottom: 8px; padding-bottom: 5px; border-bottom: 1px solid rgba(0, 160, 255, 0.25); letter-spacing: 0.5px; }
.attr-grid { display: flex; flex-direction: column; gap: 6px; }
.attr-item { display: flex; justify-content: space-between; align-items: center; padding: 5px 8px; background: rgba(0, 30, 55, 0.25); border-radius: 4px; }
.attr-label { color: rgba(150, 190, 230, 0.8); font-size: 12px; flex-shrink: 0; }
.attr-input { width: 90px; flex-shrink: 0; }
.attr-input :deep(.el-input__wrapper) { background: rgba(0, 20, 40, 0.55) !important; box-shadow: none !important; border: 1px solid rgba(0, 160, 255, 0.2); border-radius: 4px; }
.attr-input :deep(.el-input__wrapper):hover { border-color: rgba(0, 240, 255, 0.45); }
.attr-input :deep(.el-input__wrapper.is-focus) { border-color: #00f0ff !important; }
.attr-input :deep(.el-input__inner) { background: transparent !important; color: #e6f7ff !important; text-align: right; height: 26px; font-size: 12px; }
.after-input :deep(.el-input__inner) { color: #51cf66 !important; }

.compare-arrow { display: flex; flex-direction: column; align-items: center; padding-top: 30px; }
.arrow-icon { font-size: 32px; color: #00f0ff; margin-bottom: 15px; text-shadow: 0 0 12px rgba(0, 240, 255, 0.4); }
.diff-panel { background: rgba(10, 18, 30, 0.6); border: 1px solid rgba(0, 160, 255, 0.18); border-radius: 8px; padding: 12px; width: 180px; max-height: 60vh; overflow-y: auto; backdrop-filter: blur(6px); }
.diff-panel h4 { color: #00f0ff; text-align: center; margin-bottom: 6px; font-size: 13px; letter-spacing: 1px; }
.diff-panel .attr-search { margin-bottom: 6px; }
.diff-section { display: flex; flex-direction: column; gap: 4px; }
.diff-item { display: flex; justify-content: space-between; align-items: center; padding: 4px 0; font-size: 11px; }
.diff-label { color: rgba(150, 190, 230, 0.7); font-size: 11px; }
.diff-input { width: 70px; }
.diff-input :deep(.el-input__wrapper) { background: rgba(0, 20, 40, 0.55) !important; box-shadow: none !important; border: 1px solid rgba(0, 160, 255, 0.2); border-radius: 4px; }
.diff-input :deep(.el-input__wrapper):hover { border-color: rgba(0, 240, 255, 0.45); }
.diff-input :deep(.el-input__wrapper.is-focus) { border-color: #00f0ff !important; }
.diff-input :deep(.el-input__inner) { background: transparent !important; color: #51cf66 !important; text-align: right; height: 22px; font-size: 11px; }

.boost-panel { background: rgba(10, 18, 30, 0.6); border: 1px solid rgba(0, 160, 255, 0.18); border-radius: 8px; padding: 15px; width: 180px; margin-top: 15px; text-align: center; backdrop-filter: blur(6px); }
.boost-panel h4 { color: #00f0ff; margin-bottom: 8px; font-size: 13px; letter-spacing: 1px; }
.boost-value { font-size: 22px; font-weight: bold; color: #e6f7ff; }
.boost-value.positive { color: #51cf66; }
.boost-value.negative { color: #ff6b6b; }

/* 滚动条样式 */
.compare-panel::-webkit-scrollbar, .diff-panel::-webkit-scrollbar { width: 6px; }
.compare-panel::-webkit-scrollbar-track, .diff-panel::-webkit-scrollbar-track { background: rgba(0, 20, 40, 0.4); border-radius: 3px; }
.compare-panel::-webkit-scrollbar-thumb, .diff-panel::-webkit-scrollbar-thumb { background: rgba(0, 160, 255, 0.3); border-radius: 3px; }
.compare-panel::-webkit-scrollbar-thumb:hover, .diff-panel::-webkit-scrollbar-thumb:hover { background: rgba(0, 240, 255, 0.5); }
</style>
