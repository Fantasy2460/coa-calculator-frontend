# 属性收益分析图表 - 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 新增属性收益分析页面，展示多个属性的伤害收益曲线，悬浮提示显示斜率（边际收益）

**Architecture:** 提取伤害计算逻辑到公共工具函数 `damageCalc.js`，综合计算页和新的收益分析页共用。新页面使用 ECharts 绘制多属性收益对比曲线。

**Tech Stack:** Vue 3 + Element Plus + ECharts

---

## File Structure

| Action | File | Responsibility |
|--------|------|----------------|
| Create | `src/utils/damageCalc.js` | 公共伤害计算函数（从 FullCalculator 提取） |
| Create | `src/views/AttributeAnalysis.vue` | 收益分析页面 |
| Modify | `src/views/FullCalculator.vue` | 重构为使用 damageCalc.js + 新增菜单项 |
| Modify | `src/router/index.js` | 新增 `/analysis` 路由 |
| Modify | `src/views/Home.vue` | 新增菜单项 |
| Modify | `src/views/Equipment.vue` | 新增菜单项 |
| Modify | `src/views/Circuit.vue` | 新增菜单项 |
| Modify | `src/views/ArmorBreak.vue` | 新增菜单项 |

---

### Task 1: 安装 ECharts 依赖

- [ ] **Step 1: 安装 echarts**

```bash
cd e:/workspace/2026/coa-data-calculator-frontend
npm install echarts
```

- [ ] **Step 2: 验证安装成功**

```bash
cat package.json | grep echarts
```

Expected: 输出包含 `"echarts": "^5.x.x"`

---

### Task 2: 创建 `src/utils/damageCalc.js`

**Files:**
- Create: `src/utils/damageCalc.js`

- [ ] **Step 1: 创建 damageCalc.js，提取伤害计算公共逻辑**

从 `FullCalculator.vue` 提取 `BASE_VALUES`、`calcEffectiveAttack`，并新增 `calcTotalDamage` 函数。

```javascript
// src/utils/damageCalc.js

// 各属性的本底值（分母）
export const BASE_VALUES = {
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

// 计算有效攻击值（破防模块）
export const calcEffectiveAttack = (attack, armorBreakAttack, divineArmorBreak, divineArmorBreakBonus, penetration, enemyDefense, enemyReduction) => {
  const actualDefense = enemyDefense * (100 - penetration) / 100
  const defenseReductionRate = (actualDefense / (actualDefense + 4000)) * 100
  const actualDivineArmorBreak = divineArmorBreak * (100 + divineArmorBreakBonus) / 100
  const totalArmorBreakAttack = armorBreakAttack + actualDivineArmorBreak
  return (attack * (100 - defenseReductionRate) / 100 + totalArmorBreakAttack) * (100 - enemyReduction) / 100
}

// 计算单属性提升率
export const calcAttrBoostRate = (base, oldValue, diff) => {
  if (diff === 0) return 1
  return (base + oldValue + diff) / (base + oldValue)
}

// 计算暴击率的提升率
export const calcCritRateBoostRate = (critRate, critDamage, critRateDiff) => {
  if (critRateDiff === 0) return 1
  const oldCritRate = Math.min(100, critRate)
  const newCritRate = Math.min(100, critRate + critRateDiff)
  const oldExpected = oldCritRate * (100 + critDamage) + (100 - oldCritRate) * 100
  const newExpected = newCritRate * (100 + critDamage) + (100 - newCritRate) * 100
  return newExpected / oldExpected
}

/**
 * 计算给定全套属性下的总伤害数值
 * @param {Object} attrs - 全部属性值（含 enemyDefense, enemyReduction）
 * @param {string} jobType - 'physical' | 'magic'
 * @param {boolean} mineWarMode - 是否矿战模式
 * @param {boolean} selfAnomalyMode - 是否自异常（仅矿战模式生效）
 * @returns {number} 总伤害数值
 */
export const calcTotalDamage = (attrs, jobType, mineWarMode, selfAnomalyMode) => {
  const B = BASE_VALUES
  const v = (key) => attrs[key] || 0

  // 1. 攻击力
  const attack = jobType === 'physical' ? v('physicalAttack') : v('magicAttack')

  // 2. 属性强化/属性强度乘区
  const attrEnhanceMult = (B.attributeEnhance + v('attributeEnhance')) / B.attributeEnhance
  const attrStrengthMult = (B.attributeStrength + v('attributeStrength')) / B.attributeStrength

  // 3. 暴击期望乘区
  let critRate
  if (jobType === 'physical') {
    critRate = Math.min(100, v('criticalRate') + v('physicalCritRate') + v('agility') / 200)
  } else {
    critRate = Math.min(100, v('criticalRate') + v('magicCritRate') + v('spirit') / 200)
  }
  const critDamage = v('criticalDamage')
  const critExpected = (critRate * (100 + critDamage) + (100 - critRate) * 100) / 10000

  // 4. 技能伤害乘区
  const skillDmgMult = (B.skillDamage + v('skillDamage')) / B.skillDamage

  // 5. 伤害提升乘区
  const dmgIncreaseMult = (B.damageIncrease + v('damageIncrease')) / B.damageIncrease

  // 6. 各独立增伤乘区
  const emblemMult = (B.emblemDamageIncrease + v('emblemDamageIncrease')) / B.emblemDamageIncrease
  const guildMult = (B.guildDamageIncrease + v('guildDamageIncrease')) / B.guildDamageIncrease
  const circuitMult = (B.circuitDamageIncrease + v('circuitDamageIncrease')) / B.circuitDamageIncrease
  const petMult = (B.petDamageIncrease + v('petDamageIncrease')) / B.petDamageIncrease
  const costumeMult = (B.costumeDamageIncrease + v('costumeDamageIncrease')) / B.costumeDamageIncrease
  const additionalMult = (B.additionalDamage + v('additionalDamage')) / B.additionalDamage
  const allAttrMult = (B.allAttributeDamage + v('allAttributeDamage')) / B.allAttributeDamage

  // 7. 克制乘区
  let suppressionMult = 1
  if (mineWarMode) {
    if (selfAnomalyMode) {
      suppressionMult = (100 + v('anomalySuppression')) / 100
    }
  } else {
    suppressionMult = (100 + v('bossSuppression') + v('anomalySuppression')) / 100
  }

  // 8. 破防乘区（有效攻击力）
  const effectiveAttack = calcEffectiveAttack(
    attack,
    v('armorBreakAttack'),
    v('divineArmorBreak'),
    v('divineArmorBreakBonus'),
    v('penetration'),
    v('enemyDefense'),
    v('enemyReduction')
  )

  return effectiveAttack
    * attrEnhanceMult
    * attrStrengthMult
    * critExpected
    * skillDmgMult
    * dmgIncreaseMult
    * emblemMult
    * guildMult
    * circuitMult
    * petMult
    * costumeMult
    * additionalMult
    * allAttrMult
    * suppressionMult
}
```

- [ ] **Step 2: 提交**

```bash
git add src/utils/damageCalc.js
git commit -m "feat: 提取公共伤害计算函数 damageCalc.js"
```

---

### Task 3: 重构 FullCalculator.vue 使用 damageCalc.js

**Files:**
- Modify: `src/views/FullCalculator.vue`

- [ ] **Step 1: 在 FullCalculator.vue `<script setup>` 顶部添加 import**

在 `import { logout } from '../api'` 之后添加：

```javascript
import { BASE_VALUES, calcEffectiveAttack, calcAttrBoostRate, calcCritRateBoostRate, calcTotalDamage } from '../utils/damageCalc'
```

- [ ] **Step 2: 删除 FullCalculator.vue 中已被提取的重复定义**

删除以下内联定义（已被 `damageCalc.js` 替代）：
- `baseValues` 常量（约第 283-298 行）
- `calcAttrBoostRate` 函数（约第 301-304 行）
- `calcCritRateBoostRate` 函数（约第 307-314 行）
- `calcEffectiveAttack` 函数（约第 317-323 行）

- [ ] **Step 3: 替换 totalBoostRate 计算逻辑**

将 `totalBoostRate` computed（约第 326-441 行）替换为使用 `calcTotalDamage`：

```javascript
const totalBoostRate = computed(() => {
  const baseDmg = calcTotalDamage(baseAttrs.value, jobType.value, mineWarMode.value, selfAnomalyMode.value)
  const afterDmg = calcTotalDamage(afterAttrs.value, jobType.value, mineWarMode.value, selfAnomalyMode.value)
  if (baseDmg === 0) return '0.00'
  return ((afterDmg / baseDmg - 1) * 100).toFixed(2)
})
```

- [ ] **Step 4: 验证综合计算页正常工作**

```bash
cd e:/workspace/2026/coa-data-calculator-frontend
npm run dev
```

在浏览器中访问 `http://localhost:3000/full-calculator`，填入属性值，检查总提升率是否与修改前一致。

- [ ] **Step 5: 提交**

```bash
git add src/views/FullCalculator.vue
git commit -m "refactor: FullCalculator 使用公共 damageCalc.js"
```

---

### Task 4: 创建 `src/views/AttributeAnalysis.vue`

**Files:**
- Create: `src/views/AttributeAnalysis.vue`

- [ ] **Step 1: 创建完整的收益分析页面**

这是核心文件，包含：顶部操作栏、三栏输入（当前属性 / 敌人属性 / 分析设置）、ECharts 图表。

```vue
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
      <div class="menu-item" @click="router.push('/full-calculator')">
        <span class="menu-icon">📊</span>
        <span>综合计算</span>
      </div>
      <div class="menu-item active">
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
      <h2 class="page-title">属性收益分析面板</h2>

      <!-- 顶部操作栏 -->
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

      <!-- 输入区域（三栏） -->
      <div class="input-row">
        <!-- 当前属性 -->
        <div class="input-panel">
          <div class="panel-header">
            <h3>当前属性</h3>
            <TemplateSelector :getAttrsData="getAttrsData" :applyTemplate="applyTemplate" />
          </div>
          <div class="attr-scroll">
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

        <!-- 敌人属性 -->
        <div class="input-panel enemy-panel">
          <div class="panel-header"><h3>敌人属性</h3></div>
          <div class="enemy-fields">
            <div class="attr-item" v-for="key in enemyAttrKeys" :key="key">
              <span class="attr-label">{{ attrLabels[key] }}</span>
              <el-input-number v-model="baseAttrs[key]" :controls="false" size="small" class="attr-input" />
            </div>
          </div>
        </div>

        <!-- 分析属性设置 -->
        <div class="input-panel analysis-panel">
          <div class="panel-header"><h3>分析属性</h3></div>
          <div class="analysis-scroll">
            <div class="analysis-item" v-for="item in analyzableAttrs" :key="item.key">
              <el-checkbox v-model="analysisState[item.key].enabled" class="analysis-check">
                <span class="attr-label">{{ item.label }}</span>
              </el-checkbox>
              <div class="analysis-config" v-if="analysisState[item.key].enabled">
                <div class="config-field">
                  <span class="config-label">步长</span>
                  <el-input-number v-model="analysisState[item.key].step" :controls="false" size="small" :min="0.1" :step="1" class="config-input" />
                </div>
                <div class="config-field">
                  <span class="config-label">范围</span>
                  <el-input-number v-model="analysisState[item.key].start" :controls="false" size="small" class="config-input small" />
                  <span class="config-sep">~</span>
                  <el-input-number v-model="analysisState[item.key].end" :controls="false" size="small" class="config-input small" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 图表区域 -->
      <div class="chart-container" ref="chartRef"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import { logout } from '../api'
import TemplateSelector from '../components/TemplateSelector.vue'
import { TokenStorage, UserInfoStorage } from '../utils/security'
import { calcTotalDamage } from '../utils/damageCalc'
import * as echarts from 'echarts'

const CACHE_KEY = 'attribute_analysis_cache'
const saveToCache = (data) => { try { localStorage.setItem(CACHE_KEY, JSON.stringify(data)) } catch (e) {} }
const loadFromCache = () => { try { const c = localStorage.getItem(CACHE_KEY); return c ? JSON.parse(c) : null } catch (e) { return null } }

const router = useRouter()
const userInfo = ref({})
const jobType = ref('physical')
const mineWarMode = ref(false)
const selfAnomalyMode = ref(false)
const chartRef = ref(null)
let chartInstance = null

// 属性标签（复用 FullCalculator 的定义）
const attrLabels = {
  physicalAttack: '物理攻击', magicAttack: '魔法攻击', health: '生命值',
  strength: '力量', intelligence: '智力', agility: '敏捷', spirit: '精神',
  constitution: '体质', attackSpeed: '攻速', physicalDefense: '物理防御', magicDefense: '魔法防御',
  attributeEnhance: '属性强化', attributeStrength: '属性强度',
  criticalRate: '暴击率', physicalCritRate: '物理暴击率', magicCritRate: '魔法暴击率',
  criticalDamage: '暴击伤害', skillDamage: '技能伤害', damageIncrease: '伤害提升',
  emblemDamageIncrease: '徽记增伤', guildDamageIncrease: '冒险团增伤',
  circuitDamageIncrease: '回路增伤', petDamageIncrease: '宠物增伤',
  costumeDamageIncrease: '装扮增伤', additionalDamage: '附加伤害',
  allAttributeDamage: '全属性伤害', bossSuppression: 'Boss克制', anomalySuppression: '异常克制',
  cooldownReduction: '冷却速度',
  armorBreakAttack: '破防攻击力', divineArmorBreak: '神格破防',
  divineArmorBreakBonus: '神格破防增伤', penetration: '穿透',
  enemyDefense: '敌人防御力', enemyReduction: '敌人减免'
}

// 属性分组
const basicAttrKeys = ['physicalAttack', 'magicAttack', 'health', 'strength', 'intelligence', 'agility', 'spirit', 'constitution', 'attackSpeed', 'physicalDefense', 'magicDefense']
const damageAttrKeys = ['attributeEnhance', 'attributeStrength', 'criticalRate', 'physicalCritRate', 'magicCritRate', 'criticalDamage', 'skillDamage', 'damageIncrease', 'emblemDamageIncrease', 'guildDamageIncrease', 'circuitDamageIncrease', 'petDamageIncrease', 'costumeDamageIncrease', 'additionalDamage', 'allAttributeDamage', 'bossSuppression', 'anomalySuppression', 'cooldownReduction']
const armorBreakAttrKeys = ['armorBreakAttack', 'divineArmorBreak', 'divineArmorBreakBonus', 'penetration']
const enemyAttrKeys = ['enemyDefense', 'enemyReduction']

// 创建初始属性
const createAttrs = () => {
  const attrs = {}
  ;[...basicAttrKeys, ...damageAttrKeys, ...armorBreakAttrKeys, ...enemyAttrKeys].forEach(k => attrs[k] = 0)
  return attrs
}
const baseAttrs = ref(createAttrs())

// 属性搜索
const attrSearch = ref('')
const filterKeys = (keys) => {
  if (!attrSearch.value) return keys
  const kw = attrSearch.value.toLowerCase()
  return keys.filter(k => attrLabels[k]?.toLowerCase().includes(kw))
}

// 可分析属性列表（含默认步长和范围）
const analyzableAttrs = [
  { key: 'physicalAttack', label: '物理攻击', defaultStep: 1000, defaultEnd: 50000 },
  { key: 'magicAttack', label: '魔法攻击', defaultStep: 1000, defaultEnd: 50000 },
  { key: 'attributeEnhance', label: '属性强化', defaultStep: 2, defaultEnd: 100 },
  { key: 'attributeStrength', label: '属性强度', defaultStep: 2, defaultEnd: 100 },
  { key: 'criticalRate', label: '暴击率', defaultStep: 2, defaultEnd: 100 },
  { key: 'physicalCritRate', label: '物理暴击率', defaultStep: 2, defaultEnd: 100 },
  { key: 'magicCritRate', label: '魔法暴击率', defaultStep: 2, defaultEnd: 100 },
  { key: 'criticalDamage', label: '暴击伤害', defaultStep: 2, defaultEnd: 100 },
  { key: 'skillDamage', label: '技能伤害', defaultStep: 1, defaultEnd: 50 },
  { key: 'damageIncrease', label: '伤害提升', defaultStep: 1, defaultEnd: 50 },
  { key: 'emblemDamageIncrease', label: '徽记增伤', defaultStep: 1, defaultEnd: 50 },
  { key: 'guildDamageIncrease', label: '冒险团增伤', defaultStep: 1, defaultEnd: 50 },
  { key: 'circuitDamageIncrease', label: '回路增伤', defaultStep: 1, defaultEnd: 50 },
  { key: 'petDamageIncrease', label: '宠物增伤', defaultStep: 1, defaultEnd: 50 },
  { key: 'costumeDamageIncrease', label: '装扮增伤', defaultStep: 1, defaultEnd: 50 },
  { key: 'additionalDamage', label: '附加伤害', defaultStep: 1, defaultEnd: 50 },
  { key: 'allAttributeDamage', label: '全属性伤害', defaultStep: 1, defaultEnd: 50 },
  { key: 'bossSuppression', label: 'Boss克制', defaultStep: 2, defaultEnd: 100 },
  { key: 'anomalySuppression', label: '异常克制', defaultStep: 2, defaultEnd: 100 },
  { key: 'armorBreakAttack', label: '破防攻击力', defaultStep: 1000, defaultEnd: 50000 },
  { key: 'divineArmorBreak', label: '神格破防', defaultStep: 1000, defaultEnd: 50000 },
  { key: 'divineArmorBreakBonus', label: '神格破防增伤', defaultStep: 1, defaultEnd: 50 },
  { key: 'penetration', label: '穿透', defaultStep: 1, defaultEnd: 100 },
]

// 分析状态（每个可分析属性：enabled, step, start, end）
const analysisState = reactive({})
analyzableAttrs.forEach(item => {
  analysisState[item.key] = { enabled: false, step: item.defaultStep, start: 0, end: item.defaultEnd }
})

// 一键清空
const clearAll = () => {
  Object.keys(baseAttrs.value).forEach(k => baseAttrs.value[k] = 0)
}

// 模板操作
const getAttrsData = () => ({ ...baseAttrs.value })
const applyTemplate = (tpl) => {
  Object.keys(baseAttrs.value).forEach(key => { baseAttrs.value[key] = tpl[key] || 0 })
}

// 图表颜色
const chartColors = ['#ff6b6b', '#4dabf7', '#51cf66', '#ffd43b', '#cc5de8', '#ff922b', '#20c997', '#f06595', '#74c0fc', '#a9e34b']

// 计算图表数据
const chartData = computed(() => {
  const baseDmg = calcTotalDamage(baseAttrs.value, jobType.value, mineWarMode.value, selfAnomalyMode.value)
  if (baseDmg === 0) return []

  const enabledAttrs = analyzableAttrs.filter(item => analysisState[item.key].enabled)
  return enabledAttrs.map(item => {
    const cfg = analysisState[item.key]
    const points = []
    const slopes = []

    for (let x = cfg.start; x <= cfg.end + cfg.step * 0.01; x += cfg.step) {
      const roundedX = parseFloat(x.toFixed(4))
      const modifiedAttrs = { ...baseAttrs.value }
      modifiedAttrs[item.key] = (modifiedAttrs[item.key] || 0) + roundedX
      const dmg = calcTotalDamage(modifiedAttrs, jobType.value, mineWarMode.value, selfAnomalyMode.value)
      const boostRate = parseFloat(((dmg / baseDmg - 1) * 100).toFixed(2))
      points.push([roundedX, boostRate])
    }

    for (let i = 0; i < points.length; i++) {
      if (i < points.length - 1) {
        slopes.push(parseFloat(((points[i + 1][1] - points[i][1]) / cfg.step).toFixed(4)))
      } else {
        slopes.push(slopes.length > 0 ? slopes[slopes.length - 1] : 0)
      }
    }

    return { name: item.label, key: item.key, data: points, slopes, step: cfg.step }
  })
})

// ECharts 配置
const chartOption = computed(() => ({
  backgroundColor: 'transparent',
  color: chartColors,
  tooltip: {
    trigger: 'axis',
    backgroundColor: 'rgba(10, 18, 30, 0.92)',
    borderColor: 'rgba(0, 160, 255, 0.3)',
    textStyle: { color: '#e6f7ff', fontSize: 12 },
    formatter: (params) => {
      let html = `<div style="margin-bottom:4px;color:rgba(150,190,230,0.8)">属性增量: ${params[0].data[0]}</div>`
      params.forEach(p => {
        const series = chartData.value.find(s => s.name === p.seriesName)
        const idx = p.dataIndex
        const slope = series ? series.slopes[idx] : 0
        html += `<div style="margin:2px 0">${p.marker} ${p.seriesName}: <b>${p.data[1]}%</b></div>`
        html += `<div style="margin-left:18px;color:#51cf66;font-size:11px">斜率: ${slope}% / 点</div>`
      })
      return html
    }
  },
  legend: {
    data: chartData.value.map(s => s.name),
    textStyle: { color: 'rgba(150, 190, 230, 0.8)', fontSize: 11 },
    top: 10
  },
  grid: { left: 60, right: 30, top: 50, bottom: 40 },
  xAxis: {
    type: 'value',
    name: '属性增量',
    nameTextStyle: { color: 'rgba(150, 190, 230, 0.6)', fontSize: 11 },
    axisLine: { lineStyle: { color: 'rgba(0, 160, 255, 0.25)' } },
    axisLabel: { color: 'rgba(150, 190, 230, 0.7)', fontSize: 10 },
    splitLine: { lineStyle: { color: 'rgba(0, 160, 255, 0.08)' } }
  },
  yAxis: {
    type: 'value',
    name: '伤害提升率(%)',
    nameTextStyle: { color: 'rgba(150, 190, 230, 0.6)', fontSize: 11 },
    axisLine: { lineStyle: { color: 'rgba(0, 160, 255, 0.25)' } },
    axisLabel: { color: 'rgba(150, 190, 230, 0.7)', fontSize: 10, formatter: '{value}%' },
    splitLine: { lineStyle: { color: 'rgba(0, 160, 255, 0.08)', type: 'dashed' } }
  },
  series: chartData.value.map(s => ({
    name: s.name,
    type: 'line',
    smooth: true,
    data: s.data,
    symbolSize: 2,
    lineStyle: { width: 2 }
  }))
}))

// 渲染图表
const renderChart = () => {
  if (!chartInstance || !chartRef.value) return
  chartInstance.setOption(chartOption.value, true)
}

// 初始化和监听
onMounted(() => {
  const info = UserInfoStorage.get()
  if (info) userInfo.value = info

  const cached = loadFromCache()
  if (cached) {
    if (cached.baseAttrs) Object.assign(baseAttrs.value, cached.baseAttrs)
    if (cached.jobType) jobType.value = cached.jobType
    if (cached.mineWarMode !== undefined) mineWarMode.value = cached.mineWarMode
    if (cached.selfAnomalyMode !== undefined) selfAnomalyMode.value = cached.selfAnomalyMode
    if (cached.analysisState) {
      Object.keys(cached.analysisState).forEach(key => {
        if (analysisState[key]) Object.assign(analysisState[key], cached.analysisState[key])
      })
    }
  }

  nextTick(() => {
    if (chartRef.value) {
      chartInstance = echarts.init(chartRef.value)
      renderChart()
    }
  })

  window.addEventListener('resize', handleResize)
})

const handleResize = () => { chartInstance?.resize() }
onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  chartInstance?.dispose()
})

watch([baseAttrs, jobType, mineWarMode, selfAnomalyMode, () => ({ ...analysisState })], () => {
  saveToCache({
    baseAttrs: baseAttrs.value,
    jobType: jobType.value,
    mineWarMode: mineWarMode.value,
    selfAnomalyMode: selfAnomalyMode.value,
    analysisState: { ...analysisState }
  })
  nextTick(renderChart)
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

/* 三栏输入 */
.input-row { display: flex; gap: 15px; margin-bottom: 20px; }
.input-panel { background: rgba(10, 18, 30, 0.6); border: 1px solid rgba(0, 160, 255, 0.18); border-radius: 8px; padding: 12px; backdrop-filter: blur(6px); flex: 1; min-width: 0; }
.input-panel h3 { color: #e6f7ff; text-align: center; margin: 0 0 10px; font-size: 14px; }
.input-panel .panel-header { margin-bottom: 8px; }
.enemy-panel { flex: 0 0 200px; }
.analysis-panel { flex: 1; }
.input-panel.before-panel h3 { color: #ff6b6b; }

.attr-scroll { max-height: 45vh; overflow-y: auto; background: rgba(0, 20, 40, 0.35); border: 1px solid rgba(0, 160, 255, 0.1); border-radius: 6px; padding: 8px; }
.attr-search { margin-bottom: 6px; }
.attr-search :deep(.el-input__wrapper) { background: rgba(0, 20, 40, 0.55); box-shadow: none; border: 1px solid rgba(0, 160, 255, 0.2); border-radius: 4px; }
.attr-search :deep(.el-input__wrapper:hover) { border-color: rgba(0, 240, 255, 0.45); }
.attr-search :deep(.el-input__inner) { background: transparent; color: #e6f7ff; }
.attr-section { margin-bottom: 10px; }
.section-title { color: #00f0ff; font-size: 12px; margin-bottom: 6px; padding-bottom: 4px; border-bottom: 1px solid rgba(0, 160, 255, 0.25); }
.attr-grid { display: flex; flex-direction: column; gap: 4px; }
.attr-item { display: flex; justify-content: space-between; align-items: center; padding: 4px 6px; background: rgba(0, 30, 55, 0.25); border-radius: 4px; }
.attr-label { color: rgba(150, 190, 230, 0.8); font-size: 12px; flex-shrink: 0; }
.attr-input { width: 80px; flex-shrink: 0; }
.attr-input :deep(.el-input__wrapper) { background: rgba(0, 20, 40, 0.55) !important; box-shadow: none !important; border: 1px solid rgba(0, 160, 255, 0.2); border-radius: 4px; }
.attr-input :deep(.el-input__wrapper):hover { border-color: rgba(0, 240, 255, 0.45); }
.attr-input :deep(.el-input__wrapper.is-focus) { border-color: #00f0ff !important; }
.attr-input :deep(.el-input__inner) { background: transparent !important; color: #e6f7ff !important; text-align: right; height: 24px; font-size: 11px; }

/* 敌人属性 */
.enemy-fields { display: flex; flex-direction: column; gap: 6px; }

/* 分析属性 */
.analysis-scroll { max-height: 45vh; overflow-y: auto; }
.analysis-item { background: rgba(0, 30, 55, 0.25); border-radius: 4px; padding: 6px 8px; margin-bottom: 4px; }
.analysis-check :deep(.el-checkbox__label) { color: rgba(150, 190, 230, 0.8); font-size: 12px; }
.analysis-check :deep(.el-checkbox__input.is-checked + .el-checkbox__label) { color: #51cf66; }
.analysis-config { display: flex; gap: 8px; margin-top: 6px; align-items: center; flex-wrap: wrap; }
.config-field { display: flex; align-items: center; gap: 4px; }
.config-label { color: rgba(150, 190, 230, 0.6); font-size: 11px; }
.config-input { width: 60px; }
.config-input.small { width: 50px; }
.config-input :deep(.el-input__wrapper) { background: rgba(0, 20, 40, 0.55) !important; box-shadow: none !important; border: 1px solid rgba(0, 160, 255, 0.2); border-radius: 4px; }
.config-input :deep(.el-input__inner) { background: transparent !important; color: #e6f7ff !important; text-align: center; height: 22px; font-size: 11px; }
.config-sep { color: rgba(150, 190, 230, 0.5); }

/* 图表 */
.chart-container { background: rgba(10, 18, 30, 0.6); border: 1px solid rgba(0, 160, 255, 0.18); border-radius: 8px; height: 400px; backdrop-filter: blur(6px); }

/* 滚动条 */
.attr-scroll::-webkit-scrollbar, .analysis-scroll::-webkit-scrollbar { width: 5px; }
.attr-scroll::-webkit-scrollbar-track, .analysis-scroll::-webkit-scrollbar-track { background: rgba(0, 20, 40, 0.4); border-radius: 3px; }
.attr-scroll::-webkit-scrollbar-thumb, .analysis-scroll::-webkit-scrollbar-thumb { background: rgba(0, 160, 255, 0.3); border-radius: 3px; }
</style>
```

- [ ] **Step 2: 提交**

```bash
git add src/views/AttributeAnalysis.vue
git commit -m "feat: 新增属性收益分析页面 AttributeAnalysis.vue"
```

---

### Task 5: 更新路由和认证守卫

**Files:**
- Modify: `src/router/index.js`

- [ ] **Step 1: 添加 import 和路由配置**

在 `src/router/index.js` 中：

在 import 区域（第 8 行 `import FullCalculator` 后面）添加：
```javascript
import AttributeAnalysis from '../views/AttributeAnalysis.vue'
```

在 routes 数组中（`/full-calculator` 路由后面）添加：
```javascript
  { path: '/analysis', name: 'AttributeAnalysis', component: AttributeAnalysis },
```

在 `protectedRoutes` 数组（第 31 行）中添加 `'/analysis'`：
```javascript
const protectedRoutes = ['/home', '/equipment', '/circuit', '/armor-break', '/full-calculator', '/admin', '/analysis']
```

- [ ] **Step 2: 提交**

```bash
git add src/router/index.js
git commit -m "feat: 新增 /analysis 路由和认证守卫"
```

---

### Task 6: 在所有页面添加「收益分析」菜单项

**Files:**
- Modify: `src/views/Home.vue`
- Modify: `src/views/Equipment.vue`
- Modify: `src/views/Circuit.vue`
- Modify: `src/views/ArmorBreak.vue`
- Modify: `src/views/FullCalculator.vue`

每个页面的 `side-menu` 中，在「综合计算」菜单项之后、「管理后台」菜单项之前，添加：

```html
      <div class="menu-item" @click="router.push('/analysis')">
        <span class="menu-icon">📈</span>
        <span>收益分析</span>
      </div>
```

**具体插入位置（每个文件）：**

- `Home.vue`: 第 28 行之后（综合计算菜单项后面）
- `Equipment.vue`: 找到「综合计算」菜单项，在其后插入
- `Circuit.vue`: 找到「综合计算」菜单项，在其后插入
- `ArmorBreak.vue`: 第 25 行之后（综合计算菜单项后面）
- `FullCalculator.vue`: 第 25 行之后（综合计算菜单项后面）

- [ ] **Step 3: 提交**

```bash
git add src/views/Home.vue src/views/Equipment.vue src/views/Circuit.vue src/views/ArmorBreak.vue src/views/FullCalculator.vue
git commit -m "feat: 所有页面添加收益分析菜单项"
```

---

### Task 7: 集成验证

- [ ] **Step 1: 启动开发服务器**

```bash
cd e:/workspace/2026/coa-data-calculator-frontend
npm run dev
```

- [ ] **Step 2: 验证以下功能**

1. 访问 `http://localhost:3000/analysis`，确认页面正常加载
2. 左侧菜单「收益分析」高亮，点击其他菜单可正常跳转
3. 从其他页面点击「收益分析」菜单可跳转到 `/analysis`
4. 填入当前属性（物理攻击 30000、暴击伤害 280、技能伤害 120、属性强化 45）
5. 填入敌人属性（敌人防御力 5000、敌人减免 10）
6. 勾选「暴击伤害」（步长 2、范围 0~100）和「技能伤害」（步长 1、范围 0~50）
7. 确认图表显示两条曲线
8. 鼠标悬浮图表，确认 tooltip 显示数值和斜率
9. 刷新页面，确认属性数据从缓存恢复
10. 访问综合计算页 `/full-calculator`，填入属性确认总提升率计算正常

- [ ] **Step 3: 全部验证通过后，最终提交**

```bash
git add -A
git commit -m "feat: 属性收益分析图表功能完成"
```
