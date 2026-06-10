<template>
  <div class="page-container">
    <!-- 右上角退出登录 -->
    <div class="top-bar">
      <span class="user-name">{{ userInfo.nickName || userInfo.userName }}</span>
      <el-button type="danger" size="small" @click="handleLogout">退出登录</el-button>
    </div>

    <!-- 左侧菜单 -->
    <div class="side-menu">
      <div class="menu-item active">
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
      <div class="menu-item" @click="router.push('/home')">
        <span class="menu-icon">🏠</span>
        <span>首页</span>
      </div>
    </div>

    <!-- 主内容区 -->
    <div class="main-content">
      <h2 class="page-title">徽记提升计算面板</h2>
      
      <div class="mode-options">
        <el-checkbox v-model="mineWarMode" class="mine-war-checkbox">
          <span class="checkbox-label">⛏️ 矿战模式</span>
          <span class="checkbox-tip">（徽记属性减半）</span>
        </el-checkbox>
        <el-checkbox v-if="mineWarMode" v-model="selfAnomalyMode" class="mine-war-checkbox">
          <span class="checkbox-label">👻 自异常</span>
          <span class="checkbox-tip">（异常克制参与计算）</span>
        </el-checkbox>
      </div>
      
      <div class="compare-container">
        <!-- 左侧：替换前 -->
        <div class="compare-panel before-panel">
          <div class="panel-header">
            <h3>替换前</h3>
            <el-button type="text" size="small" class="clear-btn" @click="clearEmblems('before')">清空徽记</el-button>
          </div>
          <div class="equipment-columns">
            <div class="equipment-column">
              <div 
                v-for="(slot, index) in beforeLeftSlots" 
                :key="'before-left-' + index"
                class="equipment-slot"
              >
                <el-tooltip 
                  v-if="slot.emblem" 
                  placement="right" 
                  :show-after="300"
                  popper-class="emblem-tooltip"
                >
                  <template #content>
                    <div class="tooltip-content">
                      <div class="tooltip-name">{{ slot.emblem.emblemName }}</div>
                      <div class="tooltip-stats">
                        <span v-if="slot.emblem.attributeStrength">属性强度 +{{ slot.emblem.attributeStrength }}</span>
                        <span v-if="slot.emblem.criticalDamage">暴击伤害 +{{ slot.emblem.criticalDamage }}</span>
                        <span v-if="slot.emblem.skillDamage">技能伤害 +{{ slot.emblem.skillDamage }}</span>
                        <span v-if="slot.emblem.bossSuppression">Boss克制 +{{ slot.emblem.bossSuppression }}</span>
                        <span v-if="slot.emblem.anomalySuppression">异常克制 +{{ slot.emblem.anomalySuppression }}</span>
                        <span v-if="slot.emblem.damageIncrease">伤害提升 +{{ slot.emblem.damageIncrease }}</span>
                        <span v-if="slot.emblem.criticalRate">暴击率 +{{ slot.emblem.criticalRate }}</span>
                        <span v-if="slot.emblem.cooldownReduction">冷却速度 +{{ slot.emblem.cooldownReduction }}</span>
                        <span v-if="slot.emblem.emblemDamageIncrease">徽记增伤 +{{ slot.emblem.emblemDamageIncrease }}%</span>
                      </div>
                    </div>
                  </template>
                  <div class="slot-content has-emblem" @click="openEmblemDialog('before', 'left', index)">
                    <img v-if="slot.emblem?.imageUrl" :src="slot.emblem.imageUrl" class="emblem-img" />
                    <span class="remove-btn" @click.stop="removeEmblem('before', 'left', index)">×</span>
                  </div>
                </el-tooltip>
                <div v-else class="slot-content" @click="openEmblemDialog('before', 'left', index)">
                  <span class="slot-icon">+</span>
                </div>
                <span class="slot-name">{{ slot.name }}</span>
              </div>
            </div>
            <div class="equipment-column">
              <div 
                v-for="(slot, index) in beforeRightSlots" 
                :key="'before-right-' + index"
                class="equipment-slot"
              >
                <el-tooltip 
                  v-if="slot.emblem" 
                  placement="left" 
                  :show-after="300"
                  popper-class="emblem-tooltip"
                >
                  <template #content>
                    <div class="tooltip-content">
                      <div class="tooltip-name">{{ slot.emblem.emblemName }}</div>
                      <div class="tooltip-stats">
                        <span v-if="slot.emblem.attributeStrength">属性强度 +{{ slot.emblem.attributeStrength }}</span>
                        <span v-if="slot.emblem.criticalDamage">暴击伤害 +{{ slot.emblem.criticalDamage }}</span>
                        <span v-if="slot.emblem.skillDamage">技能伤害 +{{ slot.emblem.skillDamage }}</span>
                        <span v-if="slot.emblem.bossSuppression">Boss克制 +{{ slot.emblem.bossSuppression }}</span>
                        <span v-if="slot.emblem.anomalySuppression">异常克制 +{{ slot.emblem.anomalySuppression }}</span>
                        <span v-if="slot.emblem.damageIncrease">伤害提升 +{{ slot.emblem.damageIncrease }}</span>
                        <span v-if="slot.emblem.criticalRate">暴击率 +{{ slot.emblem.criticalRate }}</span>
                        <span v-if="slot.emblem.cooldownReduction">冷却速度 +{{ slot.emblem.cooldownReduction }}</span>
                        <span v-if="slot.emblem.emblemDamageIncrease">徽记增伤 +{{ slot.emblem.emblemDamageIncrease }}%</span>
                      </div>
                    </div>
                  </template>
                  <div class="slot-content has-emblem" @click="openEmblemDialog('before', 'right', index)">
                    <img v-if="slot.emblem?.imageUrl" :src="slot.emblem.imageUrl" class="emblem-img" />
                    <span class="remove-btn" @click.stop="removeEmblem('before', 'right', index)">×</span>
                  </div>
                </el-tooltip>
                <div v-else class="slot-content" @click="openEmblemDialog('before', 'right', index)">
                  <span class="slot-icon">+</span>
                </div>
                <span class="slot-name">{{ slot.name }}</span>
              </div>
            </div>
          </div>
          <div class="total-attributes">
            <h4>总属性（可编辑）</h4>
            <TemplateSelector
              :getAttrsData="getAttrsData"
              :applyTemplate="applyTemplate"
            />
            <div class="attr-search">
              <el-input v-model="attrSearch" placeholder="搜索属性" size="small" clearable :prefix-icon="Search" />
            </div>
            <div class="attr-grid">
              <div class="attr-item" v-for="(value, key) in filteredBaseAttrs" :key="key">
                <span class="attr-label">{{ attrLabels[key] }}</span>
                <div class="attr-input-wrapper">
                  <el-input-number
                    v-model="baseAttrs[key]"
                    :controls="false"
                    size="small"
                    class="attr-input"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 中间：对比箭头和差值 -->
        <div class="compare-arrow">
          <div class="arrow-icon">→</div>
          <div class="diff-panel">
            <h4>属性变化</h4>
            <div class="diff-item" v-for="(diff, key) in attrDiff" :key="key">
              <span class="diff-label">{{ attrLabels[key] }}</span>
              <span class="diff-value" :class="{ positive: diff > 0, negative: diff < 0 }">
                {{ diff > 0 ? '+' : '' }}{{ formatNumber(diff) }}{{ key === 'emblemDamageIncrease' ? '%' : '' }}
              </span>
            </div>
          </div>
          <div class="boost-panel">
            <h4>总提升率</h4>
            <span class="boost-value" :class="{ positive: totalBoostRate > 0, negative: totalBoostRate < 0 }">
              {{ totalBoostRate > 0 ? '+' : '' }}{{ totalBoostRate }}%
            </span>
          </div>
        </div>

        <!-- 右侧：替换后 -->
        <div class="compare-panel after-panel">
          <div class="panel-header">
            <h3>替换后</h3>
            <el-button type="text" size="small" class="clear-btn" @click="clearEmblems('after')">清空徽记</el-button>
          </div>
          <div class="equipment-columns">
            <div class="equipment-column">
              <div 
                v-for="(slot, index) in afterLeftSlots" 
                :key="'after-left-' + index"
                class="equipment-slot"
              >
                <el-tooltip 
                  v-if="slot.emblem" 
                  placement="right" 
                  :show-after="300"
                  popper-class="emblem-tooltip"
                >
                  <template #content>
                    <div class="tooltip-content">
                      <div class="tooltip-name">{{ slot.emblem.emblemName }}</div>
                      <div class="tooltip-stats">
                        <span v-if="slot.emblem.attributeStrength">属性强度 +{{ slot.emblem.attributeStrength }}</span>
                        <span v-if="slot.emblem.criticalDamage">暴击伤害 +{{ slot.emblem.criticalDamage }}</span>
                        <span v-if="slot.emblem.skillDamage">技能伤害 +{{ slot.emblem.skillDamage }}</span>
                        <span v-if="slot.emblem.bossSuppression">Boss克制 +{{ slot.emblem.bossSuppression }}</span>
                        <span v-if="slot.emblem.anomalySuppression">异常克制 +{{ slot.emblem.anomalySuppression }}</span>
                        <span v-if="slot.emblem.damageIncrease">伤害提升 +{{ slot.emblem.damageIncrease }}</span>
                        <span v-if="slot.emblem.criticalRate">暴击率 +{{ slot.emblem.criticalRate }}</span>
                        <span v-if="slot.emblem.cooldownReduction">冷却速度 +{{ slot.emblem.cooldownReduction }}</span>
                        <span v-if="slot.emblem.emblemDamageIncrease">徽记增伤 +{{ slot.emblem.emblemDamageIncrease }}%</span>
                      </div>
                    </div>
                  </template>
                  <div class="slot-content has-emblem" @click="openEmblemDialog('after', 'left', index)">
                    <img v-if="slot.emblem?.imageUrl" :src="slot.emblem.imageUrl" class="emblem-img" />
                    <span class="remove-btn" @click.stop="removeEmblem('after', 'left', index)">×</span>
                  </div>
                </el-tooltip>
                <div v-else class="slot-content" @click="openEmblemDialog('after', 'left', index)">
                  <span class="slot-icon">+</span>
                </div>
                <span class="slot-name">{{ slot.name }}</span>
              </div>
            </div>
            <div class="equipment-column">
              <div 
                v-for="(slot, index) in afterRightSlots" 
                :key="'after-right-' + index"
                class="equipment-slot"
              >
                <el-tooltip 
                  v-if="slot.emblem" 
                  placement="left" 
                  :show-after="300"
                  popper-class="emblem-tooltip"
                >
                  <template #content>
                    <div class="tooltip-content">
                      <div class="tooltip-name">{{ slot.emblem.emblemName }}</div>
                      <div class="tooltip-stats">
                        <span v-if="slot.emblem.attributeStrength">属性强度 +{{ slot.emblem.attributeStrength }}</span>
                        <span v-if="slot.emblem.criticalDamage">暴击伤害 +{{ slot.emblem.criticalDamage }}</span>
                        <span v-if="slot.emblem.skillDamage">技能伤害 +{{ slot.emblem.skillDamage }}</span>
                        <span v-if="slot.emblem.bossSuppression">Boss克制 +{{ slot.emblem.bossSuppression }}</span>
                        <span v-if="slot.emblem.anomalySuppression">异常克制 +{{ slot.emblem.anomalySuppression }}</span>
                        <span v-if="slot.emblem.damageIncrease">伤害提升 +{{ slot.emblem.damageIncrease }}</span>
                        <span v-if="slot.emblem.criticalRate">暴击率 +{{ slot.emblem.criticalRate }}</span>
                        <span v-if="slot.emblem.cooldownReduction">冷却速度 +{{ slot.emblem.cooldownReduction }}</span>
                        <span v-if="slot.emblem.emblemDamageIncrease">徽记增伤 +{{ slot.emblem.emblemDamageIncrease }}%</span>
                      </div>
                    </div>
                  </template>
                  <div class="slot-content has-emblem" @click="openEmblemDialog('after', 'right', index)">
                    <img v-if="slot.emblem?.imageUrl" :src="slot.emblem.imageUrl" class="emblem-img" />
                    <span class="remove-btn" @click.stop="removeEmblem('after', 'right', index)">×</span>
                  </div>
                </el-tooltip>
                <div v-else class="slot-content" @click="openEmblemDialog('after', 'right', index)">
                  <span class="slot-icon">+</span>
                </div>
                <span class="slot-name">{{ slot.name }}</span>
              </div>
            </div>
          </div>
          <div class="total-attributes">
            <h4>总属性</h4>
            <div class="attr-search">
              <el-input v-model="attrSearch" placeholder="搜索属性" size="small" clearable :prefix-icon="Search" />
            </div>
            <div class="attr-grid">
              <div class="attr-item" v-for="(value, key) in filteredAfterTotalAttrs" :key="key">
                <span class="attr-label">{{ attrLabels[key] }}</span>
                <span class="attr-value">{{ formatNumber(value) }}{{ key === 'emblemDamageIncrease' ? '%' : '' }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 徽记选择弹窗 -->
    <el-dialog v-model="dialogVisible" title="选择徽记" width="700px">
      <div class="emblem-list" v-loading="loading">
        <div 
          v-for="emblem in emblemList" 
          :key="emblem.recId"
          class="emblem-option"
          @click="selectEmblem(emblem)"
        >
          <img v-if="emblem.imageUrl" :src="emblem.imageUrl" class="emblem-thumb" />
          <div v-else class="emblem-placeholder"></div>
          <div class="emblem-info">
            <span class="emblem-name">{{ emblem.emblemName }}</span>
            <div class="emblem-stats">
              <span v-if="emblem.attributeStrength">属性强度 +{{ emblem.attributeStrength }}</span>
              <span v-if="emblem.criticalDamage">暴击伤害 +{{ emblem.criticalDamage }}</span>
              <span v-if="emblem.skillDamage">技能伤害 +{{ emblem.skillDamage }}</span>
              <span v-if="emblem.bossSuppression">Boss克制 +{{ emblem.bossSuppression }}</span>
              <span v-if="emblem.anomalySuppression">异常克制 +{{ emblem.anomalySuppression }}</span>
              <span v-if="emblem.damageIncrease">伤害提升 +{{ emblem.damageIncrease }}</span>
              <span v-if="emblem.criticalRate">暴击率 +{{ emblem.criticalRate }}</span>
              <span v-if="emblem.cooldownReduction">冷却速度 +{{ emblem.cooldownReduction }}</span>
              <span v-if="emblem.emblemDamageIncrease">徽记增伤 +{{ emblem.emblemDamageIncrease }}%</span>
            </div>
          </div>
        </div>
        <div v-if="emblemList.length === 0 && !loading" class="empty-tip">暂无该部位徽记</div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import { logout, getEmblemList } from '../api'
import TemplateSelector from '../components/TemplateSelector.vue'
import { TokenStorage, UserInfoStorage } from '../utils/security'

// 本地缓存key
const CACHE_KEY = 'equipment_calculator_cache'

// 保存数据到本地缓存
const saveToCache = (data) => {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(data))
  } catch (e) {
    console.error('保存缓存失败', e)
  }
}

// 从本地缓存加载数据
const loadFromCache = () => {
  try {
    const cached = localStorage.getItem(CACHE_KEY)
    return cached ? JSON.parse(cached) : null
  } catch (e) {
    console.error('加载缓存失败', e)
    return null
  }
}

const router = useRouter()
const dialogVisible = ref(false)
const userInfo = ref({})
const loading = ref(false)

const currentPanel = ref('before')
const currentColumn = ref('left')
const currentIndex = ref(0)

// 属性搜索关键词
const attrSearch = ref('')

// 矿战模式
const mineWarMode = ref(false)
// 自异常模式（矿战模式下，是否计算异常克制）
const selfAnomalyMode = ref(false)

// 格式化数字，整数不显示小数点，小数保留2位
const formatNumber = (num) => {
  if (Number.isInteger(num)) return num
  return parseFloat(num.toFixed(2))
}

const attrLabels = {
  attributeStrength: '属性强度',
  criticalDamage: '暴击伤害',
  skillDamage: '技能伤害',
  bossSuppression: 'Boss克制',
  anomalySuppression: '异常克制',
  damageIncrease: '伤害提升',
  criticalRate: '暴击率',
  cooldownReduction: '冷却速度',
  emblemDamageIncrease: '徽记增伤',
  guildDamageIncrease: '冒险团增伤',
  circuitDamageIncrease: '回路增伤',
  petDamageIncrease: '宠物增伤',
  allAttributeDamage: '全属性伤害',
}

const createSlots = () => ({
  left: [
    { name: '头盔', emblem: null, emblemPart: '1' },
    { name: '胸甲', emblem: null, emblemPart: '2' },
    { name: '手套', emblem: null, emblemPart: '3' },
    { name: '腿甲', emblem: null, emblemPart: '4' },
    { name: '鞋子', emblem: null, emblemPart: '5' },
    { name: '护符', emblem: null, emblemPart: '6' },
  ],
  right: [
    { name: '武器', emblem: null, emblemPart: '7' },
    { name: '项链', emblem: null, emblemPart: '8' },
    { name: '护腕', emblem: null, emblemPart: '9' },
    { name: '戒指', emblem: null, emblemPart: '10' },
    { name: '印章', emblem: null, emblemPart: '11' },
    { name: '秘宝', emblem: null, emblemPart: '12' },
  ]
})

const beforeLeftSlots = ref(createSlots().left)
const beforeRightSlots = ref(createSlots().right)
const afterLeftSlots = ref(createSlots().left.map(s => ({ ...s })))
const afterRightSlots = ref(createSlots().right.map(s => ({ ...s })))

const emblemList = ref([])

// 替换前的基础属性（可编辑）
const baseAttrs = ref({
  attributeStrength: 0,
  criticalDamage: 0,
  skillDamage: 0,
  bossSuppression: 0,
  anomalySuppression: 0,
  damageIncrease: 0,
  criticalRate: 0,
  cooldownReduction: 0,
  emblemDamageIncrease: 0,
  guildDamageIncrease: 0,
  circuitDamageIncrease: 0,
  petDamageIncrease: 0,
  allAttributeDamage: 0,
})

// 计算徽记属性变化值（替换后徽记 - 替换前徽记）
// 矿战模式下徽记属性减半
const calcEmblemDiff = () => {
  const keys = Object.keys(attrLabels)
  const beforeEmblemAttrs = {}
  const afterEmblemAttrs = {}
  keys.forEach(k => {
    beforeEmblemAttrs[k] = 0
    afterEmblemAttrs[k] = 0
  })
  
  // 矿战模式系数：开启时为0.5，否则为1
  const mineWarFactor = mineWarMode.value ? 0.5 : 1
  
  ;[...beforeLeftSlots.value, ...beforeRightSlots.value].forEach(slot => {
    if (slot.emblem) {
      keys.forEach(k => {
        beforeEmblemAttrs[k] += (slot.emblem[k] || 0) * mineWarFactor
      })
    }
  })
  
  ;[...afterLeftSlots.value, ...afterRightSlots.value].forEach(slot => {
    if (slot.emblem) {
      keys.forEach(k => {
        afterEmblemAttrs[k] += (slot.emblem[k] || 0) * mineWarFactor
      })
    }
  })
  
  const diff = {}
  keys.forEach(k => {
    diff[k] = afterEmblemAttrs[k] - beforeEmblemAttrs[k]
  })
  return diff
}

// 替换后总属性 = 基础属性 + 徽记变化值
const afterTotalAttrs = computed(() => {
  const emblemDiff = calcEmblemDiff()
  const keys = Object.keys(attrLabels)
  const result = {}
  keys.forEach(k => {
    result[k] = baseAttrs.value[k] + emblemDiff[k]
  })
  return result
})

// 属性变化值
const attrDiff = computed(() => {
  return calcEmblemDiff()
})

// 过滤后的基础属性（用于搜索）
const filteredBaseAttrs = computed(() => {
  const keys = Object.keys(baseAttrs.value)
  if (!attrSearch.value) {
    return Object.fromEntries(keys.map(k => [k, baseAttrs.value[k]]))
  }
  const kw = attrSearch.value.toLowerCase()
  return Object.fromEntries(
    keys
      .filter(k => attrLabels[k]?.toLowerCase().includes(kw))
      .map(k => [k, baseAttrs.value[k]])
  )
})

// 过滤后的提升后属性（用于搜索）
const filteredAfterTotalAttrs = computed(() => {
  const keys = Object.keys(afterTotalAttrs.value)
  if (!attrSearch.value) {
    return Object.fromEntries(keys.map(k => [k, afterTotalAttrs.value[k]]))
  }
  const kw = attrSearch.value.toLowerCase()
  return Object.fromEntries(
    keys
      .filter(k => attrLabels[k]?.toLowerCase().includes(kw))
      .map(k => [k, afterTotalAttrs.value[k]])
  )
})

// 各属性的本底值
const baseValues = {
  attributeStrength: 220,
  criticalDamage: 100,
  skillDamage: 100,
  damageIncrease: 100,
  criticalRate: 100,
  cooldownReduction: 100,
  emblemDamageIncrease: 100,
  guildDamageIncrease: 100,
  circuitDamageIncrease: 100,
  petDamageIncrease: 100,
  allAttributeDamage: 100,
}

// 计算单个属性的提升率: (本底 + 旧属性 + 变化值) / (本底 + 旧属性)
const calcAttrBoostRate = (base, oldValue, diff) => {
  if (diff === 0) return 1 // 无变化返回1（不影响乘积）
  const before = base + oldValue
  const after = base + oldValue + diff
  return after / before
}

// 计算暴击率的提升率
// 公式: (min(100,x+z)*(100+y) + (100-min(100,x+z))*100) / (min(100,x)*(100+y) + (100-min(100,x))*100)
// x = 暴击率, y = 暴击伤害, z = 暴击率变化值
const calcCritRateBoostRate = (critRate, critDamage, critRateDiff) => {
  if (critRateDiff === 0) return 1
  
  const oldCritRate = Math.min(100, critRate)
  const newCritRate = Math.min(100, critRate + critRateDiff)
  
  // 旧期望伤害 = 暴击概率 * (100 + 暴击伤害) + 非暴击概率 * 100
  const oldExpected = oldCritRate * (100 + critDamage) + (100 - oldCritRate) * 100
  // 新期望伤害
  const newExpected = newCritRate * (100 + critDamage) + (100 - newCritRate) * 100
  
  return newExpected / oldExpected
}

// 计算总提升率（所有非0变化的属性提升率相乘）
// boss克制和异常克制属于同一乘区，需要合并计算
const totalBoostRate = computed(() => {
  const diff = calcEmblemDiff()
  let rate = 1
  
  // 普通属性单独计算（冷却速度暂不参与提升率计算，暴击率单独计算）
  const normalAttrs = ['attributeStrength', 'criticalDamage', 'skillDamage', 'damageIncrease', 'emblemDamageIncrease', 'guildDamageIncrease', 'circuitDamageIncrease', 'petDamageIncrease', 'allAttributeDamage']
  normalAttrs.forEach(k => {
    if (diff[k] !== 0) {
      rate *= calcAttrBoostRate(baseValues[k], baseAttrs.value[k], diff[k])
    }
  })
  
  // 暴击率单独计算，需要结合暴击伤害
  if (diff.criticalRate !== 0) {
    const critRate = baseAttrs.value.criticalRate
    const critDamage = baseAttrs.value.criticalDamage
    rate *= calcCritRateBoostRate(critRate, critDamage, diff.criticalRate)
  }
  
  // boss克制和异常克制的处理
  // 矿战模式下：boss克制不参与计算，异常克制只有勾选自异常才参与
  // 非矿战模式：boss克制和异常克制合并为一个乘区
  if (mineWarMode.value) {
    // 矿战模式：只有勾选自异常时，异常克制才参与计算
    if (selfAnomalyMode.value && diff.anomalySuppression !== 0) {
      const before = baseAttrs.value.anomalySuppression + 100
      const after = baseAttrs.value.anomalySuppression + 100 + diff.anomalySuppression
      rate *= after / before
    }
  } else {
    // 非矿战模式：boss克制和异常克制合并为一个乘区
    // c = boss克制 + 异常克制（旧值）
    // x = boss克制变化 + 异常克制变化
    // 提升率 = (c + 100 + x) / (c + 100)
    const suppressionOld = baseAttrs.value.bossSuppression + baseAttrs.value.anomalySuppression
    const suppressionDiff = diff.bossSuppression + diff.anomalySuppression
    if (suppressionDiff !== 0) {
      const before = suppressionOld + 100
      const after = suppressionOld + 100 + suppressionDiff
      rate *= after / before
    }
  }
  
  // 转换为百分比提升（减1后乘100）
  return ((rate - 1) * 100).toFixed(2)
})

onMounted(() => {
  const info = UserInfoStorage.get()
  if (info) userInfo.value = info

  // 从缓存恢复数据
  const cached = loadFromCache()
  if (cached) {
    if (cached.baseAttrs) {
      Object.assign(baseAttrs.value, cached.baseAttrs)
    }
    if (cached.beforeLeftSlots) {
      beforeLeftSlots.value.forEach((slot, i) => {
        slot.emblem = cached.beforeLeftSlots[i]?.emblem || null
      })
    }
    if (cached.beforeRightSlots) {
      beforeRightSlots.value.forEach((slot, i) => {
        slot.emblem = cached.beforeRightSlots[i]?.emblem || null
      })
    }
    if (cached.afterLeftSlots) {
      afterLeftSlots.value.forEach((slot, i) => {
        slot.emblem = cached.afterLeftSlots[i]?.emblem || null
      })
    }
    if (cached.afterRightSlots) {
      afterRightSlots.value.forEach((slot, i) => {
        slot.emblem = cached.afterRightSlots[i]?.emblem || null
      })
    }
  }
})

// 监听数据变化，自动保存到缓存
watch(
  [baseAttrs, beforeLeftSlots, beforeRightSlots, afterLeftSlots, afterRightSlots],
  () => {
    saveToCache({
      baseAttrs: baseAttrs.value,
      beforeLeftSlots: beforeLeftSlots.value.map(s => ({ emblem: s.emblem })),
      beforeRightSlots: beforeRightSlots.value.map(s => ({ emblem: s.emblem })),
      afterLeftSlots: afterLeftSlots.value.map(s => ({ emblem: s.emblem })),
      afterRightSlots: afterRightSlots.value.map(s => ({ emblem: s.emblem })),
    })
  },
  { deep: true }
)

// 获取当前属性数据（用于保存/更新模板）
const getAttrsData = () => ({ ...baseAttrs.value })

// 应用模板数据
const applyTemplate = (tpl) => {
  Object.keys(baseAttrs.value).forEach(key => {
    baseAttrs.value[key] = tpl[key] || 0
  })
}

const handleLogout = async () => {
  try { await logout() } catch (e) {}
  TokenStorage.remove()
  UserInfoStorage.remove()
  ElMessage.success('已退出登录')
  router.push('/login')
}

const openEmblemDialog = async (panel, column, index) => {
  currentPanel.value = panel
  currentColumn.value = column
  currentIndex.value = index
  
  const slots = panel === 'before' 
    ? (column === 'left' ? beforeLeftSlots.value : beforeRightSlots.value)
    : (column === 'left' ? afterLeftSlots.value : afterRightSlots.value)
  
  const emblemPart = slots[index].emblemPart
  
  loading.value = true
  dialogVisible.value = true
  try {
    const res = await getEmblemList({ emblemPart })
    emblemList.value = res.data || []
  } catch (e) {
    ElMessage.error('获取徽记列表失败')
    emblemList.value = []
  } finally {
    loading.value = false
  }
}

const selectEmblem = (emblem) => {
  const slots = currentPanel.value === 'before'
    ? (currentColumn.value === 'left' ? beforeLeftSlots.value : beforeRightSlots.value)
    : (currentColumn.value === 'left' ? afterLeftSlots.value : afterRightSlots.value)
  
  slots[currentIndex.value].emblem = emblem
  dialogVisible.value = false
}

// 删除已选择的徽记
const removeEmblem = (panel, column, index) => {
  const slots = panel === 'before'
    ? (column === 'left' ? beforeLeftSlots.value : beforeRightSlots.value)
    : (column === 'left' ? afterLeftSlots.value : afterRightSlots.value)
  
  slots[index].emblem = null
}

// 清空所有徽记
const clearEmblems = (panel) => {
  if (panel === 'before') {
    beforeLeftSlots.value.forEach(slot => slot.emblem = null)
    beforeRightSlots.value.forEach(slot => slot.emblem = null)
  } else {
    afterLeftSlots.value.forEach(slot => slot.emblem = null)
    afterRightSlots.value.forEach(slot => slot.emblem = null)
  }
}
</script>

<style scoped>
.page-container {
  min-height: 100vh;
  background: #020408;
  position: relative;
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

.user-name { color: rgba(200, 230, 255, 0.9); font-size: 14px; letter-spacing: 0.5px; }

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

.menu-item:hover { color: #e6f7ff; background: rgba(0, 240, 255, 0.08); }
.menu-item.active { color: #00f0ff; background: rgba(0, 240, 255, 0.1); border-left-color: #00f0ff; text-shadow: 0 0 10px rgba(0, 240, 255, 0.35); }
.menu-icon { font-size: 22px; margin-bottom: 6px; }

.main-content {
  margin-left: 130px;
  padding: 50px 30px 20px;
  min-height: 100vh;
}

.page-title {
  color: #e6f7ff;
  text-align: center;
  margin-bottom: 15px;
  font-size: 20px;
  letter-spacing: 2px;
  text-shadow: 0 0 18px rgba(0, 240, 255, 0.35);
  font-weight: 600;
}

.mode-options {
  display: flex;
  justify-content: center;
  margin-bottom: 15px;
  gap: 12px;
}

.mine-war-checkbox {
  background: rgba(10, 18, 30, 0.55);
  padding: 8px 16px;
  border-radius: 6px;
  border: 1px solid rgba(0, 160, 255, 0.2);
}

.mine-war-checkbox :deep(.el-checkbox__label) {
  color: #e6f7ff;
  display: flex;
  align-items: center;
  gap: 4px;
}

.mine-war-checkbox :deep(.el-checkbox__input.is-checked + .el-checkbox__label) {
  color: #00f0ff;
}

.checkbox-label { font-size: 14px; }
.checkbox-tip { font-size: 12px; color: rgba(150, 190, 230, 0.6); }

.compare-container {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  gap: 20px;
}

.compare-panel {
  background: rgba(10, 18, 30, 0.6);
  border: 1px solid rgba(0, 160, 255, 0.18);
  border-radius: 8px;
  padding: 15px;
  width: 380px;
  backdrop-filter: blur(6px);
}

.compare-panel h3 {
  color: #e6f7ff;
  text-align: center;
  margin: 0;
  font-size: 15px;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.clear-btn {
  color: rgba(150, 190, 230, 0.7);
  font-size: 12px;
  padding: 0;
  background: transparent;
  border: none;
  cursor: pointer;
}
.clear-btn:hover { color: #ff6b6b; }

.before-panel h3 { color: #ff6b6b; }
.after-panel h3 { color: #51cf66; }

.equipment-columns { display: flex; gap: 15px; margin-bottom: 10px; justify-content: center; }
.equipment-column { display: flex; flex-direction: column; gap: 6px; }

.equipment-slot {
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
}

.slot-content {
  width: 45px;
  height: 45px;
  background: linear-gradient(135deg, rgba(30, 45, 65, 0.8) 0%, rgba(10, 18, 30, 0.9) 100%);
  border: 2px solid rgba(0, 160, 255, 0.25);
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.25s ease;
  position: relative;
}

.slot-content:hover { border-color: rgba(0, 240, 255, 0.6); box-shadow: 0 0 10px rgba(0, 160, 255, 0.25); }
.slot-content.has-emblem { border-color: #f59e0b; }
.slot-icon { font-size: 16px; color: rgba(150, 190, 230, 0.5); }
.emblem-img { width: 40px; height: 40px; object-fit: cover; border-radius: 4px; }
.slot-name { color: rgba(150, 190, 230, 0.7); font-size: 9px; margin-top: 2px; }

.remove-btn {
  position: absolute;
  top: -6px;
  right: -6px;
  width: 16px;
  height: 16px;
  background: #ff4d4f;
  color: #fff;
  border-radius: 50%;
  font-size: 12px;
  line-height: 16px;
  text-align: center;
  cursor: pointer;
  opacity: 0;
  transition: opacity 0.2s;
}

.slot-content:hover .remove-btn { opacity: 1; }
.remove-btn:hover { background: #e04040; }

.total-attributes {
  background: rgba(0, 20, 40, 0.35);
  border: 1px solid rgba(0, 160, 255, 0.1);
  border-radius: 6px;
  padding: 10px;
}

.total-attributes h4 {
  color: #00f0ff;
  font-size: 12px;
  margin-bottom: 8px;
  text-align: center;
  letter-spacing: 1px;
}

.attr-search { margin-bottom: 8px; }
.attr-search :deep(.el-input__wrapper) { background: rgba(0, 20, 40, 0.55); box-shadow: none; border: 1px solid rgba(0, 160, 255, 0.2); border-radius: 4px; }
.attr-search :deep(.el-input__wrapper:hover) { border-color: rgba(0, 240, 255, 0.45); }
.attr-search :deep(.el-input__inner) { background: transparent; color: #e6f7ff; }
.attr-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; }

.attr-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 8px;
  background: rgba(0, 30, 55, 0.25);
  border-radius: 4px;
}

.attr-label { color: rgba(150, 190, 230, 0.8); font-size: 11px; flex-shrink: 0; }
.attr-value { color: #e6f7ff; font-size: 12px; font-weight: bold; min-width: 70px; text-align: right; }

.attr-input { width: 60px; flex-shrink: 0; }
.attr-input-wrapper {
  display: flex;
  align-items: center;
  min-width: 80px;
  justify-content: flex-end;
}
.attr-input :deep(.el-input__wrapper) {
  background: rgba(0, 20, 40, 0.55) !important;
  box-shadow: none !important;
  border: 1px solid rgba(0, 160, 255, 0.2);
  border-radius: 4px;
}
.attr-input :deep(.el-input__wrapper):hover { border-color: rgba(0, 240, 255, 0.45); }
.attr-input :deep(.el-input__wrapper.is-focus) { border-color: #00f0ff !important; }
.attr-input :deep(.el-input__inner) {
  background: transparent !important;
  color: #e6f7ff !important;
  text-align: right;
  height: 24px;
  font-size: 12px;
}
.attr-suffix { color: #e6f7ff; font-size: 12px; margin-left: 4px; width: 12px; }

.compare-arrow {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 60px;
}

.arrow-icon { font-size: 32px; color: #00f0ff; margin-bottom: 10px; text-shadow: 0 0 12px rgba(0, 240, 255, 0.4); }

.diff-panel {
  background: rgba(10, 18, 30, 0.6);
  border: 1px solid rgba(0, 160, 255, 0.18);
  border-radius: 8px;
  padding: 10px;
  width: 140px;
  backdrop-filter: blur(6px);
}

.diff-panel h4 {
  color: #00f0ff;
  text-align: center;
  margin-bottom: 8px;
  font-size: 12px;
  letter-spacing: 1px;
}

.diff-item {
  display: flex;
  justify-content: space-between;
  padding: 3px 0;
  font-size: 10px;
}

.diff-label { color: rgba(150, 190, 230, 0.7); }
.diff-value { font-weight: bold; }
.diff-value.positive { color: #51cf66; }
.diff-value.negative { color: #ff6b6b; }

.boost-panel {
  background: rgba(10, 18, 30, 0.6);
  border: 1px solid rgba(0, 160, 255, 0.18);
  border-radius: 8px;
  padding: 10px;
  width: 140px;
  margin-top: 10px;
  text-align: center;
  backdrop-filter: blur(6px);
}

.boost-panel h4 {
  color: #00f0ff;
  margin-bottom: 6px;
  font-size: 12px;
  letter-spacing: 1px;
}

.boost-value { font-size: 18px; font-weight: bold; color: #e6f7ff; }
.boost-value.positive { color: #51cf66; }
.boost-value.negative { color: #ff6b6b; }

.emblem-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 450px;
  overflow-y: auto;
}

.emblem-option {
  display: flex;
  align-items: center;
  padding: 12px;
  background: rgba(10, 18, 30, 0.5);
  border: 1px solid rgba(0, 160, 255, 0.15);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.25s ease;
  gap: 15px;
}

.emblem-option:hover { border-color: rgba(0, 240, 255, 0.45); background: rgba(0, 160, 255, 0.1); }

.emblem-thumb {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 6px;
  flex-shrink: 0;
}

.emblem-placeholder {
  width: 60px;
  height: 60px;
  background: rgba(0, 20, 40, 0.5);
  border: 1px dashed rgba(0, 160, 255, 0.25);
  border-radius: 6px;
  flex-shrink: 0;
}

.emblem-info { flex: 1; display: flex; flex-direction: column; gap: 6px; }
.emblem-info .emblem-name { font-size: 15px; font-weight: bold; color: #e6f7ff; }
.emblem-stats { display: flex; flex-wrap: wrap; gap: 8px; }
.emblem-stats span { font-size: 12px; color: rgba(200, 230, 255, 0.85); background: rgba(0, 60, 100, 0.35); padding: 2px 8px; border-radius: 4px; }
.empty-tip { text-align: center; color: rgba(150, 190, 230, 0.6); padding: 40px 0; }

/* Dialog dark theme overrides */
:deep(.el-dialog) {
  background: rgba(10, 18, 30, 0.95);
  border: 1px solid rgba(0, 160, 255, 0.25);
  border-radius: 8px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.7), 0 0 40px rgba(0, 160, 255, 0.1);
}
:deep(.el-dialog__title) { color: #e6f7ff; letter-spacing: 1px; }
:deep(.el-dialog__headerbtn .el-dialog__close) { color: rgba(150, 190, 230, 0.7); }
:deep(.el-dialog__headerbtn:hover .el-dialog__close) { color: #00f0ff; }
:deep(.el-dialog__body) { color: #e6f7ff; }
</style>

<style>
/* 全局tooltip样式 */
.emblem-tooltip {
  background: rgba(6, 12, 20, 0.95) !important;
  border: 1px solid #00f0ff !important;
  border-radius: 6px !important;
  padding: 0 !important;
  box-shadow: 0 0 20px rgba(0, 160, 255, 0.25) !important;
}

.emblem-tooltip .el-popper__arrow::before {
  background: rgba(6, 12, 20, 0.95) !important;
  border-color: #00f0ff !important;
}

.tooltip-content { padding: 10px 12px; }
.tooltip-name { font-size: 14px; font-weight: bold; color: #00f0ff; margin-bottom: 8px; text-align: center; letter-spacing: 0.5px; }
.tooltip-stats { display: flex; flex-direction: column; gap: 4px; }
.tooltip-stats span { font-size: 12px; color: #51cf66; }
</style>
