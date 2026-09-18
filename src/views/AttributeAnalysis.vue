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
        <div class="option-group">
          <span class="option-label">视图：</span>
          <el-radio-group v-model="viewMode" size="small">
            <el-radio-button label="rank">性价比排名</el-radio-button>
            <el-radio-button label="curve">递减曲线</el-radio-button>
          </el-radio-group>
        </div>
        <div class="option-group" v-if="viewMode === 'curve'">
          <span class="option-label">属性：</span>
          <el-select v-model="selectedAttrKey" size="small" placeholder="选择属性" style="width:140px">
            <el-option v-for="item in enabledAttrs" :key="item.key" :label="item.label" :value="item.key" />
          </el-select>
        </div>
        <div class="option-group" v-if="viewMode === 'curve'">
          <span class="option-label">纵轴：</span>
          <el-radio-group v-model="curveMode" size="small">
            <el-radio-button label="marginal">每步增益%</el-radio-button>
            <el-radio-button label="cumulative">累积提升%</el-radio-button>
          </el-radio-group>
        </div>
      </div>

      <!-- 输入区域（三栏） -->
      <div class="input-row">
        <!-- 当前属性 -->
        <div class="input-panel">
          <div class="panel-header">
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
                  <span class="config-label">步长(难度)</span>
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
import { calcTotalDamage, rankAttributesByGain, DIFFICULTY_PACKAGES } from '../utils/damageCalc'
import * as echarts from 'echarts'

const CACHE_KEY = 'attribute_analysis_cache'
const saveToCache = (data) => { try { localStorage.setItem(CACHE_KEY, JSON.stringify(data)) } catch (e) {} }
const loadFromCache = () => { try { const c = localStorage.getItem(CACHE_KEY); return c ? JSON.parse(c) : null } catch (e) { return null } }

const router = useRouter()
const userInfo = ref({})
const jobType = ref('physical')
const mineWarMode = ref(false)
const selfAnomalyMode = ref(false)
const viewMode = ref('rank')          // 'rank' 性价比排名 | 'curve' 递减曲线
const selectedAttrKey = ref(null)     // 副视图选中的属性
const curveMode = ref('marginal')     // 'marginal' 每步增益 | 'cumulative' 累积提升
const chartRef = ref(null)
let chartInstance = null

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

const basicAttrKeys = ['physicalAttack', 'magicAttack', 'health', 'strength', 'intelligence', 'agility', 'spirit', 'constitution', 'attackSpeed', 'physicalDefense', 'magicDefense']
const damageAttrKeys = ['attributeEnhance', 'attributeStrength', 'criticalRate', 'physicalCritRate', 'magicCritRate', 'criticalDamage', 'skillDamage', 'damageIncrease', 'emblemDamageIncrease', 'guildDamageIncrease', 'circuitDamageIncrease', 'petDamageIncrease', 'costumeDamageIncrease', 'additionalDamage', 'allAttributeDamage', 'bossSuppression', 'anomalySuppression', 'cooldownReduction']
const armorBreakAttrKeys = ['armorBreakAttack', 'divineArmorBreak', 'divineArmorBreakBonus', 'penetration']
const enemyAttrKeys = ['enemyDefense', 'enemyReduction']

const createAttrs = () => {
  const attrs = {}
  ;[...basicAttrKeys, ...damageAttrKeys, ...armorBreakAttrKeys, ...enemyAttrKeys].forEach(k => attrs[k] = 0)
  return attrs
}
const baseAttrs = ref(createAttrs())

const attrSearch = ref('')
const filterKeys = (keys) => {
  if (!attrSearch.value) return keys
  const kw = attrSearch.value.toLowerCase()
  return keys.filter(k => attrLabels[k]?.toLowerCase().includes(kw))
}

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

const analysisState = reactive({})
analyzableAttrs.forEach(item => {
  // 获取难度链内的属性默认勾选，且步长预设为「1 难度单位」的获取量（见 damageCalc.js DIFFICULTY_PACKAGES）
  const inDifficulty = DIFFICULTY_PACKAGES[item.key] !== undefined
  analysisState[item.key] = {
    enabled: inDifficulty,
    step: inDifficulty ? DIFFICULTY_PACKAGES[item.key] : item.defaultStep,
    start: 0,
    end: item.defaultEnd
  }
})

const clearAll = () => {
  Object.keys(baseAttrs.value).forEach(k => baseAttrs.value[k] = 0)
}

const getAttrsData = () => ({ ...baseAttrs.value })
const applyTemplate = (tpl) => {
  Object.keys(baseAttrs.value).forEach(key => { baseAttrs.value[key] = tpl[key] || 0 })
}

// 启用的分析属性（步距必须 > 0）
const enabledAttrs = computed(() =>
  analyzableAttrs
    .filter(item => analysisState[item.key].enabled && analysisState[item.key].step > 0)
    .map(item => ({ key: item.key, label: item.label, step: analysisState[item.key].step }))
)

// 主视图：性价比排名（每步伤害提升%，降序）
const rankData = computed(() =>
  rankAttributesByGain(baseAttrs.value, enabledAttrs.value, jobType.value, mineWarMode.value, selfAnomalyMode.value)
)

const rankChartOption = computed(() => {
  const data = rankData.value
  if (data.length === 0) {
    return {
      backgroundColor: 'transparent',
      title: {
        text: '请先填入有效面板（至少需要攻击力 / 主属性）；获取难度链内属性已默认勾选并按难度预设步长',
        left: 'center', top: 'center',
        textStyle: { color: 'rgba(150,190,230,0.7)', fontSize: 13, fontWeight: 'normal' }
      }
    }
  }
  const top = data[0]
  const gold = { type: 'linear', x: 0, y: 0, x2: 1, y2: 0, colorStops: [{ offset: 0, color: '#ffd43b' }, { offset: 1, color: '#ff922b' }] }
  const bottomToTop = [...data].reverse() // 最高项置于图表顶部
  return {
    backgroundColor: 'transparent',
    grid: { left: 120, right: 70, top: 20, bottom: 24 },
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(10, 18, 30, 0.92)',
      borderColor: 'rgba(0, 160, 255, 0.3)',
      textStyle: { color: '#e6f7ff', fontSize: 12 },
      formatter: (p) => {
        const r = bottomToTop[p.dataIndex]
        if (!r) return ''
        const gain = r.gainPct > 0 ? `每步 <b>+${r.gainPct.toFixed(2)}%</b> 伤害` : '无收益 / 已封顶'
        let equiv = ''
        if (top && r.gainPct > 0 && r.key !== top.key) {
          equiv = `<div style="margin-top:2px;color:#ff922b;font-size:11px">≈ ${(top.gainPct / r.gainPct).toFixed(2)} 步 ${top.label} 等价</div>`
        }
        return `<div style="margin-bottom:4px">${p.marker} ${r.label} · 步距 ${r.step}</div><div>${gain} · Δ=${Math.round(r.absGain)}</div>${equiv}`
      }
    },
    xAxis: {
      type: 'value',
      name: '每步伤害提升%',
      nameTextStyle: { color: 'rgba(150, 190, 230, 0.6)', fontSize: 11 },
      axisLabel: { color: 'rgba(150, 190, 230, 0.7)', fontSize: 10, formatter: '{value}%' },
      axisLine: { lineStyle: { color: 'rgba(0, 160, 255, 0.25)' } },
      splitLine: { lineStyle: { color: 'rgba(0, 160, 255, 0.08)' } }
    },
    yAxis: {
      type: 'category',
      data: bottomToTop.map(r => `${r.label} ·${r.step}`),
      axisLabel: { color: 'rgba(150, 190, 230, 0.8)', fontSize: 11 },
      axisLine: { lineStyle: { color: 'rgba(0, 160, 255, 0.25)' } }
    },
    series: [{
      type: 'bar',
      data: bottomToTop.map(r => {
        const isTop = top && r.key === top.key
        return {
          value: r.gainPct,
          itemStyle: isTop ? { color: gold } : { color: '#4dabf7' },
          label: {
            show: true,
            position: 'right',
            color: isTop ? '#ffd43b' : '#e6f7ff',
            fontSize: 11,
            fontWeight: isTop ? 'bold' : 'normal',
            formatter: isTop ? `推荐 · +${r.gainPct.toFixed(2)}%` : `+${r.gainPct.toFixed(2)}%`
          }
        }
      })
    }]
  }
})

// 副视图：递减曲线（单属性，X 轴 = 真实属性值）
const curveData = computed(() => {
  const key = selectedAttrKey.value
  const item = key ? analyzableAttrs.find(a => a.key === key) : null
  if (!item) return { name: '', data: [], baseValue: 0 }
  const cfg = analysisState[key]
  const baseValue = baseAttrs.value[key] || 0
  const baseDmg = calcTotalDamage(baseAttrs.value, jobType.value, mineWarMode.value, selfAnomalyMode.value)
  if (cfg.step <= 0 || cfg.start >= cfg.end || baseDmg === 0) return { name: item.label, data: [], baseValue }

  const dmgValues = []
  const maxPoints = 500
  for (let x = cfg.start; x <= cfg.end + cfg.step * 0.01 && dmgValues.length < maxPoints; x += cfg.step) {
    const offset = parseFloat(x.toFixed(4))
    const modifiedAttrs = { ...baseAttrs.value, [key]: baseValue + offset }
    const dmg = calcTotalDamage(modifiedAttrs, jobType.value, mineWarMode.value, selfAnomalyMode.value)
    dmgValues.push({ absX: parseFloat((baseValue + offset).toFixed(2)), dmg })
  }

  const points = []
  if (curveMode.value === 'marginal') {
    for (let i = 0; i < dmgValues.length - 1; i++) {
      const prev = dmgValues[i].dmg
      const rate = prev > 0 ? (dmgValues[i + 1].dmg / prev - 1) * 100 : null
      points.push([dmgValues[i].absX, rate === null ? null : parseFloat(rate.toFixed(4))])
    }
  } else {
    for (let i = 0; i < dmgValues.length; i++) {
      const rate = (dmgValues[i].dmg / baseDmg - 1) * 100
      points.push([dmgValues[i].absX, parseFloat(rate.toFixed(2))])
    }
  }
  return { name: item.label, data: points, baseValue }
})

const curveChartOption = computed(() => {
  const cd = curveData.value
  const isMarginal = curveMode.value === 'marginal'
  return {
    backgroundColor: 'transparent',
    grid: { left: 60, right: 30, top: 50, bottom: 40 },
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(10, 18, 30, 0.92)',
      borderColor: 'rgba(0, 160, 255, 0.3)',
      textStyle: { color: '#e6f7ff', fontSize: 12 },
      formatter: (params) => {
        const p = params[0]
        if (!p) return ''
        return `<div style="margin-bottom:4px">${cd.name}: <b>${p.data[0]}</b></div><div>${p.marker} ${isMarginal ? '每步增益' : '累积提升'}: <b>${p.data[1]}%</b></div>`
      }
    },
    xAxis: {
      type: 'value',
      name: `${cd.name} 真实值`,
      nameTextStyle: { color: 'rgba(150, 190, 230, 0.6)', fontSize: 11 },
      axisLabel: { color: 'rgba(150, 190, 230, 0.7)', fontSize: 10 },
      axisLine: { lineStyle: { color: 'rgba(0, 160, 255, 0.25)' } },
      splitLine: { lineStyle: { color: 'rgba(0, 160, 255, 0.08)' } }
    },
    yAxis: {
      type: 'value',
      name: isMarginal ? '每步伤害提升%' : '累积提升率%',
      nameTextStyle: { color: 'rgba(150, 190, 230, 0.6)', fontSize: 11 },
      axisLabel: { color: 'rgba(150, 190, 230, 0.7)', fontSize: 10, formatter: '{value}%' },
      axisLine: { lineStyle: { color: 'rgba(0, 160, 255, 0.25)' } },
      splitLine: { lineStyle: { color: 'rgba(0, 160, 255, 0.08)', type: 'dashed' } }
    },
    series: [{
      name: cd.name,
      type: 'line',
      smooth: true,
      data: cd.data,
      symbolSize: 2,
      lineStyle: { width: 2, color: '#4dabf7' },
      markLine: {
        symbol: 'none',
        silent: true,
        label: { formatter: '当前面板', color: '#ffd43b', fontSize: 11 },
        lineStyle: { color: '#ffd43b', type: 'dashed' },
        data: cd.baseValue ? [{ xAxis: cd.baseValue }] : []
      }
    }]
  }
})

const renderChart = () => {
  if (!chartInstance || !chartRef.value) return
  const option = viewMode.value === 'rank' ? rankChartOption.value : curveChartOption.value
  chartInstance.setOption(option, true)
}

onMounted(() => {
  const info = UserInfoStorage.get()
  if (info) userInfo.value = info

  const cached = loadFromCache()
  if (cached) {
    if (cached.baseAttrs) Object.assign(baseAttrs.value, cached.baseAttrs)
    if (cached.jobType) jobType.value = cached.jobType
    if (cached.mineWarMode !== undefined) mineWarMode.value = cached.mineWarMode
    if (cached.selfAnomalyMode !== undefined) selfAnomalyMode.value = cached.selfAnomalyMode
    if (cached.viewMode) viewMode.value = cached.viewMode
    if (cached.curveMode) curveMode.value = cached.curveMode
    if (cached.selectedAttrKey) selectedAttrKey.value = cached.selectedAttrKey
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

watch([baseAttrs, jobType, mineWarMode, selfAnomalyMode, viewMode, curveMode, selectedAttrKey, () => ({ ...analysisState })], () => {
  saveToCache({
    baseAttrs: baseAttrs.value,
    jobType: jobType.value,
    mineWarMode: mineWarMode.value,
    selfAnomalyMode: selfAnomalyMode.value,
    viewMode: viewMode.value,
    curveMode: curveMode.value,
    selectedAttrKey: selectedAttrKey.value,
    analysisState: { ...analysisState }
  })
  nextTick(renderChart)
}, { deep: true })

// 切到副视图时默认选中第一个启用属性；所选属性被取消勾选则重置
watch([viewMode, enabledAttrs], () => {
  if (viewMode.value !== 'curve') return
  const ok = enabledAttrs.value.some(a => a.key === selectedAttrKey.value)
  if (!ok) selectedAttrKey.value = enabledAttrs.value[0]?.key || null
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

.input-row { display: flex; gap: 15px; margin-bottom: 20px; }
.input-panel { background: rgba(10, 18, 30, 0.6); border: 1px solid rgba(0, 160, 255, 0.18); border-radius: 8px; padding: 12px; backdrop-filter: blur(6px); flex: 1; min-width: 0; }
.input-panel h3 { color: #e6f7ff; text-align: center; margin: 0 0 10px; font-size: 14px; }
.input-panel .panel-header { margin-bottom: 8px; }
.enemy-panel { flex: 0 0 200px; }
.analysis-panel { flex: 1; }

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

.enemy-fields { display: flex; flex-direction: column; gap: 6px; }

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

.chart-container { background: rgba(10, 18, 30, 0.6); border: 1px solid rgba(0, 160, 255, 0.18); border-radius: 8px; height: 400px; backdrop-filter: blur(6px); }

.attr-scroll::-webkit-scrollbar, .analysis-scroll::-webkit-scrollbar { width: 5px; }
.attr-scroll::-webkit-scrollbar-track, .analysis-scroll::-webkit-scrollbar-track { background: rgba(0, 20, 40, 0.4); border-radius: 3px; }
.attr-scroll::-webkit-scrollbar-thumb, .analysis-scroll::-webkit-scrollbar-thumb { background: rgba(0, 160, 255, 0.3); border-radius: 3px; }
</style>
