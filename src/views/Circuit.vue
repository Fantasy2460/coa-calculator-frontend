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
      <div class="menu-item active">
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
      <h2 class="page-title">回路提升计算面板</h2>
      
      <!-- 职业类型选择 -->
      <div class="job-type-selector">
        <span class="job-type-label">职业类型：</span>
        <el-radio-group v-model="jobType" size="small">
          <el-radio-button label="physical">物理职业</el-radio-button>
          <el-radio-button label="magic">魔法职业</el-radio-button>
        </el-radio-group>
      </div>
      
      <div class="compare-container">
        <!-- 左侧：替换前 -->
        <div class="compare-panel before-panel">
          <div class="panel-header">
            <h3>替换前</h3>
            <el-button type="text" size="small" class="clear-btn" @click="clearCircuits('before')">清空回路</el-button>
          </div>
          <div class="equipment-columns">
            <div class="equipment-column">
              <div v-for="(slot, index) in beforeLeftSlots" :key="'before-left-' + index" class="equipment-slot">
                <el-tooltip 
                  v-if="slot.circuit" 
                  placement="right" 
                  :show-after="300"
                  popper-class="circuit-tooltip"
                >
                  <template #content>
                    <div class="tooltip-content">
                      <div class="tooltip-name">{{ slot.circuit.circuitName }}</div>
                      <div class="tooltip-stats">
                        <span v-if="slot.circuit.mainAttributeType">主属性: {{ circuitAttrLabels[slot.circuit.mainAttributeType] }} +{{ slot.circuit.mainAttributeValue }}</span>
                        <span v-if="slot.circuit.subAttribute1Type">{{ circuitAttrLabels[slot.circuit.subAttribute1Type] }} +{{ slot.circuit.subAttribute1Value }}</span>
                        <span v-if="slot.circuit.subAttribute2Type">{{ circuitAttrLabels[slot.circuit.subAttribute2Type] }} +{{ slot.circuit.subAttribute2Value }}</span>
                        <span v-if="slot.circuit.subAttribute3Type">{{ circuitAttrLabels[slot.circuit.subAttribute3Type] }} +{{ slot.circuit.subAttribute3Value }}</span>
                        <span v-if="slot.circuit.subAttribute4Type">{{ circuitAttrLabels[slot.circuit.subAttribute4Type] }} +{{ slot.circuit.subAttribute4Value }}</span>
                        <span v-if="slot.circuit.btAttribute1Type" class="bt-attr">{{ circuitAttrLabels[slot.circuit.btAttribute1Type] }} +{{ slot.circuit.btAttribute1Value }}</span>
                        <span v-if="slot.circuit.btAttribute2Type" class="bt-attr">{{ circuitAttrLabels[slot.circuit.btAttribute2Type] }} +{{ slot.circuit.btAttribute2Value }}</span>
                        <span v-if="slot.circuit.btAttribute3Type" class="bt-attr">{{ circuitAttrLabels[slot.circuit.btAttribute3Type] }} +{{ slot.circuit.btAttribute3Value }}</span>
                        <span v-if="slot.circuit.btAttribute4Type" class="bt-attr">{{ circuitAttrLabels[slot.circuit.btAttribute4Type] }} +{{ slot.circuit.btAttribute4Value }}</span>
                      </div>
                    </div>
                  </template>
                  <div class="slot-content has-circuit" @click="openCircuitDialog('before', 'left', index)">
                    <img v-if="slot.circuit?.imageUrl" :src="slot.circuit.imageUrl" class="circuit-img" />
                    <span class="remove-btn" @click.stop="removeCircuit('before', 'left', index)">×</span>
                  </div>
                </el-tooltip>
                <div v-else class="slot-content" @click="openCircuitDialog('before', 'left', index)">
                  <span class="slot-icon">+</span>
                </div>
                <span class="slot-name">{{ slot.name }}</span>
              </div>
            </div>
            <div class="equipment-column">
              <div v-for="(slot, index) in beforeRightSlots" :key="'before-right-' + index" class="equipment-slot">
                <el-tooltip 
                  v-if="slot.circuit" 
                  placement="left" 
                  :show-after="300"
                  popper-class="circuit-tooltip"
                >
                  <template #content>
                    <div class="tooltip-content">
                      <div class="tooltip-name">{{ slot.circuit.circuitName }}</div>
                      <div class="tooltip-stats">
                        <span v-if="slot.circuit.mainAttributeType">主属性: {{ circuitAttrLabels[slot.circuit.mainAttributeType] }} +{{ slot.circuit.mainAttributeValue }}</span>
                        <span v-if="slot.circuit.subAttribute1Type">{{ circuitAttrLabels[slot.circuit.subAttribute1Type] }} +{{ slot.circuit.subAttribute1Value }}</span>
                        <span v-if="slot.circuit.subAttribute2Type">{{ circuitAttrLabels[slot.circuit.subAttribute2Type] }} +{{ slot.circuit.subAttribute2Value }}</span>
                        <span v-if="slot.circuit.subAttribute3Type">{{ circuitAttrLabels[slot.circuit.subAttribute3Type] }} +{{ slot.circuit.subAttribute3Value }}</span>
                        <span v-if="slot.circuit.subAttribute4Type">{{ circuitAttrLabels[slot.circuit.subAttribute4Type] }} +{{ slot.circuit.subAttribute4Value }}</span>
                        <span v-if="slot.circuit.btAttribute1Type" class="bt-attr">{{ circuitAttrLabels[slot.circuit.btAttribute1Type] }} +{{ slot.circuit.btAttribute1Value }}</span>
                        <span v-if="slot.circuit.btAttribute2Type" class="bt-attr">{{ circuitAttrLabels[slot.circuit.btAttribute2Type] }} +{{ slot.circuit.btAttribute2Value }}</span>
                        <span v-if="slot.circuit.btAttribute3Type" class="bt-attr">{{ circuitAttrLabels[slot.circuit.btAttribute3Type] }} +{{ slot.circuit.btAttribute3Value }}</span>
                        <span v-if="slot.circuit.btAttribute4Type" class="bt-attr">{{ circuitAttrLabels[slot.circuit.btAttribute4Type] }} +{{ slot.circuit.btAttribute4Value }}</span>
                      </div>
                    </div>
                  </template>
                  <div class="slot-content has-circuit" @click="openCircuitDialog('before', 'right', index)">
                    <img v-if="slot.circuit?.imageUrl" :src="slot.circuit.imageUrl" class="circuit-img" />
                    <span class="remove-btn" @click.stop="removeCircuit('before', 'right', index)">×</span>
                  </div>
                </el-tooltip>
                <div v-else class="slot-content" @click="openCircuitDialog('before', 'right', index)">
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
                  <el-input-number v-model="baseAttrs[key]" :controls="false" size="small" class="attr-input" />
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
                {{ diff > 0 ? '+' : '' }}{{ diff }}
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
            <el-button type="text" size="small" class="clear-btn" @click="clearCircuits('after')">清空回路</el-button>
          </div>
          <div class="equipment-columns">
            <div class="equipment-column">
              <div v-for="(slot, index) in afterLeftSlots" :key="'after-left-' + index" class="equipment-slot">
                <el-tooltip 
                  v-if="slot.circuit" 
                  placement="right" 
                  :show-after="300"
                  popper-class="circuit-tooltip"
                >
                  <template #content>
                    <div class="tooltip-content">
                      <div class="tooltip-name">{{ slot.circuit.circuitName }}</div>
                      <div class="tooltip-stats">
                        <span v-if="slot.circuit.mainAttributeType">主属性: {{ circuitAttrLabels[slot.circuit.mainAttributeType] }} +{{ slot.circuit.mainAttributeValue }}</span>
                        <span v-if="slot.circuit.subAttribute1Type">{{ circuitAttrLabels[slot.circuit.subAttribute1Type] }} +{{ slot.circuit.subAttribute1Value }}</span>
                        <span v-if="slot.circuit.subAttribute2Type">{{ circuitAttrLabels[slot.circuit.subAttribute2Type] }} +{{ slot.circuit.subAttribute2Value }}</span>
                        <span v-if="slot.circuit.subAttribute3Type">{{ circuitAttrLabels[slot.circuit.subAttribute3Type] }} +{{ slot.circuit.subAttribute3Value }}</span>
                        <span v-if="slot.circuit.subAttribute4Type">{{ circuitAttrLabels[slot.circuit.subAttribute4Type] }} +{{ slot.circuit.subAttribute4Value }}</span>
                        <span v-if="slot.circuit.btAttribute1Type" class="bt-attr">{{ circuitAttrLabels[slot.circuit.btAttribute1Type] }} +{{ slot.circuit.btAttribute1Value }}</span>
                        <span v-if="slot.circuit.btAttribute2Type" class="bt-attr">{{ circuitAttrLabels[slot.circuit.btAttribute2Type] }} +{{ slot.circuit.btAttribute2Value }}</span>
                        <span v-if="slot.circuit.btAttribute3Type" class="bt-attr">{{ circuitAttrLabels[slot.circuit.btAttribute3Type] }} +{{ slot.circuit.btAttribute3Value }}</span>
                        <span v-if="slot.circuit.btAttribute4Type" class="bt-attr">{{ circuitAttrLabels[slot.circuit.btAttribute4Type] }} +{{ slot.circuit.btAttribute4Value }}</span>
                      </div>
                    </div>
                  </template>
                  <div class="slot-content has-circuit" @click="openCircuitDialog('after', 'left', index)">
                    <img v-if="slot.circuit?.imageUrl" :src="slot.circuit.imageUrl" class="circuit-img" />
                    <span class="remove-btn" @click.stop="removeCircuit('after', 'left', index)">×</span>
                  </div>
                </el-tooltip>
                <div v-else class="slot-content" @click="openCircuitDialog('after', 'left', index)">
                  <span class="slot-icon">+</span>
                </div>
                <span class="slot-name">{{ slot.name }}</span>
              </div>
            </div>
            <div class="equipment-column">
              <div v-for="(slot, index) in afterRightSlots" :key="'after-right-' + index" class="equipment-slot">
                <el-tooltip 
                  v-if="slot.circuit" 
                  placement="left" 
                  :show-after="300"
                  popper-class="circuit-tooltip"
                >
                  <template #content>
                    <div class="tooltip-content">
                      <div class="tooltip-name">{{ slot.circuit.circuitName }}</div>
                      <div class="tooltip-stats">
                        <span v-if="slot.circuit.mainAttributeType">主属性: {{ circuitAttrLabels[slot.circuit.mainAttributeType] }} +{{ slot.circuit.mainAttributeValue }}</span>
                        <span v-if="slot.circuit.subAttribute1Type">{{ circuitAttrLabels[slot.circuit.subAttribute1Type] }} +{{ slot.circuit.subAttribute1Value }}</span>
                        <span v-if="slot.circuit.subAttribute2Type">{{ circuitAttrLabels[slot.circuit.subAttribute2Type] }} +{{ slot.circuit.subAttribute2Value }}</span>
                        <span v-if="slot.circuit.subAttribute3Type">{{ circuitAttrLabels[slot.circuit.subAttribute3Type] }} +{{ slot.circuit.subAttribute3Value }}</span>
                        <span v-if="slot.circuit.subAttribute4Type">{{ circuitAttrLabels[slot.circuit.subAttribute4Type] }} +{{ slot.circuit.subAttribute4Value }}</span>
                        <span v-if="slot.circuit.btAttribute1Type" class="bt-attr">{{ circuitAttrLabels[slot.circuit.btAttribute1Type] }} +{{ slot.circuit.btAttribute1Value }}</span>
                        <span v-if="slot.circuit.btAttribute2Type" class="bt-attr">{{ circuitAttrLabels[slot.circuit.btAttribute2Type] }} +{{ slot.circuit.btAttribute2Value }}</span>
                        <span v-if="slot.circuit.btAttribute3Type" class="bt-attr">{{ circuitAttrLabels[slot.circuit.btAttribute3Type] }} +{{ slot.circuit.btAttribute3Value }}</span>
                        <span v-if="slot.circuit.btAttribute4Type" class="bt-attr">{{ circuitAttrLabels[slot.circuit.btAttribute4Type] }} +{{ slot.circuit.btAttribute4Value }}</span>
                      </div>
                    </div>
                  </template>
                  <div class="slot-content has-circuit" @click="openCircuitDialog('after', 'right', index)">
                    <img v-if="slot.circuit?.imageUrl" :src="slot.circuit.imageUrl" class="circuit-img" />
                    <span class="remove-btn" @click.stop="removeCircuit('after', 'right', index)">×</span>
                  </div>
                </el-tooltip>
                <div v-else class="slot-content" @click="openCircuitDialog('after', 'right', index)">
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
                <span class="attr-value">{{ value }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 回路选择弹窗 -->
    <el-dialog v-model="dialogVisible" title="选择回路" width="700px">
      <div class="circuit-list" v-loading="loading">
        <div v-for="circuit in circuitList" :key="circuit.recId" class="circuit-option">
          <img v-if="circuit.imageUrl" :src="circuit.imageUrl" class="circuit-thumb" />
          <div v-else class="circuit-placeholder"></div>
          <div class="circuit-info">
            <div class="circuit-header">
              <span class="circuit-name">{{ circuit.circuitName }}</span>
              <span v-if="circuit.circuitCode" class="circuit-tag">初始</span>
              <span v-else class="circuit-tag user-tag">自定义</span>
            </div>
            <div class="circuit-stats">
              <span class="main-attr" v-if="circuit.mainAttributeType">
                主属性: {{ attrTypeLabels[circuit.mainAttributeType] }} +{{ circuit.mainAttributeValue }}
              </span>
              <span v-if="circuit.subAttribute1Type">{{ attrTypeLabels[circuit.subAttribute1Type] }} +{{ circuit.subAttribute1Value }}</span>
              <span v-if="circuit.subAttribute2Type">{{ attrTypeLabels[circuit.subAttribute2Type] }} +{{ circuit.subAttribute2Value }}</span>
              <span v-if="circuit.subAttribute3Type">{{ attrTypeLabels[circuit.subAttribute3Type] }} +{{ circuit.subAttribute3Value }}</span>
              <span v-if="circuit.subAttribute4Type">{{ attrTypeLabels[circuit.subAttribute4Type] }} +{{ circuit.subAttribute4Value }}</span>
              <span v-if="circuit.btAttribute1Type" class="bt-attr">{{ attrTypeLabels[circuit.btAttribute1Type] }} +{{ circuit.btAttribute1Value }}</span>
              <span v-if="circuit.btAttribute2Type" class="bt-attr">{{ attrTypeLabels[circuit.btAttribute2Type] }} +{{ circuit.btAttribute2Value }}</span>
              <span v-if="circuit.btAttribute3Type" class="bt-attr">{{ attrTypeLabels[circuit.btAttribute3Type] }} +{{ circuit.btAttribute3Value }}</span>
              <span v-if="circuit.btAttribute4Type" class="bt-attr">{{ attrTypeLabels[circuit.btAttribute4Type] }} +{{ circuit.btAttribute4Value }}</span>
            </div>
          </div>
          <div class="circuit-actions">
            <el-button v-if="circuit.circuitCode" type="primary" size="small" @click="openEditDialog(circuit)">自定义</el-button>
            <el-button type="success" size="small" @click="selectCircuit(circuit)">选择</el-button>
          </div>
        </div>
        <div v-if="circuitList.length === 0 && !loading" class="empty-tip">暂无该部位回路</div>
      </div>
    </el-dialog>

    <!-- 副属性编辑弹窗 -->
    <el-dialog v-model="editDialogVisible" title="自定义回路属性" width="500px">
      <div class="edit-circuit-info">
        <img v-if="editCircuit.imageUrl" :src="editCircuit.imageUrl" class="edit-circuit-img" />
        <div>
          <div class="edit-circuit-name">{{ editCircuit.circuitName }}</div>
          <div class="edit-main-attr" v-if="editCircuit.mainAttributeType">
            主属性: {{ attrTypeLabels[editCircuit.mainAttributeType] }} +{{ editCircuit.mainAttributeValue }}
          </div>
        </div>
      </div>
      <el-divider>副属性设置</el-divider>
      <el-form label-width="80px">
        <el-row :gutter="10" v-for="i in 4" :key="'sub-' + i">
          <el-col :span="14">
            <el-form-item :label="'副属性' + i">
              <el-select v-model="editForm['subAttribute' + i + 'Type']" placeholder="选择属性" clearable filterable>
                <el-option v-for="(label, key) in subAttrTypeLabels" :key="key" :label="label" :value="key" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="10">
            <el-form-item label="数值">
              <el-input-number v-model="editForm['subAttribute' + i + 'Value']" :min="0" size="small" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-divider>突破属性设置</el-divider>
      <el-form label-width="80px">
        <el-row :gutter="10" v-for="i in 4" :key="'bt-' + i">
          <el-col :span="14">
            <el-form-item :label="'突破属性' + i">
              <el-select v-model="editForm['btAttribute' + i + 'Type']" placeholder="选择属性" clearable filterable>
                <el-option v-for="(label, key) in btAttrTypeLabels" :key="key" :label="label" :value="key" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="10">
            <el-form-item label="数值">
              <el-input-number v-model="editForm['btAttribute' + i + 'Value']" :min="0" size="small" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveCustomCircuit" :loading="saving">保存并选择</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import { logout, getCircuitList, addCircuit } from '../api'
import TemplateSelector from '../components/TemplateSelector.vue'
import { TokenStorage, UserInfoStorage } from '../utils/security'

const CACHE_KEY = 'circuit_calculator_cache'
const saveToCache = (data) => { try { localStorage.setItem(CACHE_KEY, JSON.stringify(data)) } catch (e) {} }
const loadFromCache = () => { try { const c = localStorage.getItem(CACHE_KEY); return c ? JSON.parse(c) : null } catch (e) { return null } }

const router = useRouter()
const dialogVisible = ref(false)
const editDialogVisible = ref(false)
const loading = ref(false)
const saving = ref(false)
const userInfo = ref({})
const currentPanel = ref('before')
const currentColumn = ref('left')
const currentIndex = ref(0)
const editCircuit = ref({})
const editForm = reactive({
  subAttribute1Type: '', subAttribute1Value: 0,
  subAttribute2Type: '', subAttribute2Value: 0,
  subAttribute3Type: '', subAttribute3Value: 0,
  subAttribute4Type: '', subAttribute4Value: 0,
  btAttribute1Type: '', btAttribute1Value: 0,
  btAttribute2Type: '', btAttribute2Value: 0,
  btAttribute3Type: '', btAttribute3Value: 0,
  btAttribute4Type: '', btAttribute4Value: 0,
})

// 职业类型：physical 物理职业，magic 魔法职业
const jobType = ref('physical')

const attrLabels = {
  attack: '攻击力', attributeEnhance: '属性强化', critRate: '暴击率',
  physicalCritRate: '物理暴击率', magicCritRate: '魔法暴击率', hp: '生命值',
  skillDamage: '技能伤害', critDamage: '暴击伤害', strength: '力量',
  intelligence: '智力', agility: '敏捷', spirit: '精神', cooldownSpeed: '冷却速度',
  attackSpeed: '攻速', constitution: '体质', physicalDefense: '物理防御', magicDefense: '魔法防御',
  guildDamageIncrease: '冒险团增伤', circuitDamageIncrease: '回路增伤', petDamageIncrease: '宠物增伤',
  allAttributeDamage: '全属性伤害'
}

const attrTypeLabels = attrLabels
const circuitAttrLabels = attrLabels

const btExcludedKeys = ['additionalDamage', 'petDamageIncrease', 'emblemDamageIncrease', 'guildDamageIncrease']
const btAttrTypeLabels = Object.fromEntries(
  Object.entries(attrTypeLabels).filter(([key]) => !btExcludedKeys.includes(key))
)

const subAttrTypeLabels = Object.fromEntries(
  Object.entries(attrLabels).filter(([k]) => k !== 'allAttributeDamage')
)

const createSlots = () => ({
  left: [
    { name: '头盔', circuit: null, circuitPart: '1' },
    { name: '胸甲', circuit: null, circuitPart: '2' },
    { name: '手套', circuit: null, circuitPart: '3' },
    { name: '腿甲', circuit: null, circuitPart: '4' },
    { name: '鞋子', circuit: null, circuitPart: '5' },
    { name: '护符', circuit: null, circuitPart: '6' },
  ],
  right: [
    { name: '武器', circuit: null, circuitPart: '7' },
    { name: '项链', circuit: null, circuitPart: '8' },
    { name: '护腕', circuit: null, circuitPart: '9' },
    { name: '戒指', circuit: null, circuitPart: '10' },
    { name: '印章', circuit: null, circuitPart: '11' },
    { name: '秘宝', circuit: null, circuitPart: '12' },
  ]
})

const beforeLeftSlots = ref(createSlots().left)
const beforeRightSlots = ref(createSlots().right)
const afterLeftSlots = ref(createSlots().left.map(s => ({ ...s })))
const afterRightSlots = ref(createSlots().right.map(s => ({ ...s })))
const circuitList = ref([])

const baseAttrs = ref({
  attack: 0, attributeEnhance: 0, critRate: 0, physicalCritRate: 0, magicCritRate: 0,
  hp: 0, skillDamage: 0, critDamage: 0, strength: 0, intelligence: 0,
  agility: 0, spirit: 0, cooldownSpeed: 0,
  attackSpeed: 0, constitution: 0, physicalDefense: 0, magicDefense: 0,
  guildDamageIncrease: 0, circuitDamageIncrease: 0, petDamageIncrease: 0,
  allAttributeDamage: 0
})

// 从回路中提取属性值
const getCircuitAttrValue = (circuit, attrType) => {
  if (!circuit) return 0
  if (circuit.mainAttributeType === attrType) return circuit.mainAttributeValue || 0
  if (circuit.subAttribute1Type === attrType) return circuit.subAttribute1Value || 0
  if (circuit.subAttribute2Type === attrType) return circuit.subAttribute2Value || 0
  if (circuit.subAttribute3Type === attrType) return circuit.subAttribute3Value || 0
  if (circuit.subAttribute4Type === attrType) return circuit.subAttribute4Value || 0
  if (circuit.btAttribute1Type === attrType) return circuit.btAttribute1Value || 0
  if (circuit.btAttribute2Type === attrType) return circuit.btAttribute2Value || 0
  if (circuit.btAttribute3Type === attrType) return circuit.btAttribute3Value || 0
  if (circuit.btAttribute4Type === attrType) return circuit.btAttribute4Value || 0
  return 0
}

const calcCircuitDiff = () => {
  const keys = Object.keys(attrLabels)
  const beforeAttrs = {}, afterAttrs = {}
  keys.forEach(k => { beforeAttrs[k] = 0; afterAttrs[k] = 0 })
  
  ;[...beforeLeftSlots.value, ...beforeRightSlots.value].forEach(slot => {
    if (slot.circuit) {
      keys.forEach(k => { beforeAttrs[k] += getCircuitAttrValue(slot.circuit, k) })
    }
  })
  ;[...afterLeftSlots.value, ...afterRightSlots.value].forEach(slot => {
    if (slot.circuit) {
      keys.forEach(k => { afterAttrs[k] += getCircuitAttrValue(slot.circuit, k) })
    }
  })
  
  const diff = {}
  keys.forEach(k => { diff[k] = afterAttrs[k] - beforeAttrs[k] })
  return diff
}

const afterTotalAttrs = computed(() => {
  const circuitDiff = calcCircuitDiff()
  const result = {}
  Object.keys(attrLabels).forEach(k => { result[k] = baseAttrs.value[k] + circuitDiff[k] })
  return result
})

const attrDiff = computed(() => calcCircuitDiff())

// 属性搜索关键词
const attrSearch = ref('')

// 过滤后的基础属性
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

// 过滤后的提升后属性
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

const baseValues = { attributeEnhance: 220, critDamage: 100, skillDamage: 100, critRate: 100, cooldownSpeed: 100, guildDamageIncrease: 100, circuitDamageIncrease: 100, petDamageIncrease: 100, allAttributeDamage: 100 }

const calcAttrBoostRate = (base, oldValue, diff) => {
  if (diff === 0) return 1
  return (base + oldValue + diff) / (base + oldValue)
}

// 计算暴击率的提升率（和徽记计算一样，需要和暴击伤害联动）
// 有效暴击率 = 基础暴击率 + max(物理暴击率, 魔法暴击率)，且不能大于100
// 公式: (min(100,x+z)*(100+y) + (100-min(100,x+z))*100) / (min(100,x)*(100+y) + (100-min(100,x))*100)
// x = 有效暴击率, y = 暴击伤害, z = 有效暴击率变化值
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

const totalBoostRate = computed(() => {
  const diff = calcCircuitDiff()
  let rate = 1
  
  // 属性强化、暴击伤害、技能伤害参与提升率计算
  // 攻击力、力量、智力、冷却速度暂不参与提升率计算
  ;['attributeEnhance', 'critDamage', 'skillDamage', 'guildDamageIncrease', 'circuitDamageIncrease', 'petDamageIncrease', 'allAttributeDamage'].forEach(k => {
    if (diff[k] !== 0 && baseValues[k]) {
      rate *= calcAttrBoostRate(baseValues[k], baseAttrs.value[k], diff[k])
    }
  })
  
  // 敏捷变化量换算为物理暴击率：物理暴击率变化 = 敏捷变化 / 200
  // 精神变化量换算为魔法暴击率：魔法暴击率变化 = 精神变化 / 200
  const agilityDiffToCrit = diff.agility / 200
  const spiritDiffToCrit = diff.spirit / 200
  
  // 根据职业类型选择对应的暴击率进行计算
  // 物理职业：使用物理暴击率
  // 魔法职业：使用魔法暴击率
  let beforeSpecialCrit, afterSpecialCrit
  
  if (jobType.value === 'physical') {
    // 物理职业：使用物理暴击率 + 敏捷换算
    beforeSpecialCrit = baseAttrs.value.physicalCritRate
    afterSpecialCrit = baseAttrs.value.physicalCritRate + diff.physicalCritRate + agilityDiffToCrit
  } else {
    // 魔法职业：使用魔法暴击率 + 精神换算
    beforeSpecialCrit = baseAttrs.value.magicCritRate
    afterSpecialCrit = baseAttrs.value.magicCritRate + diff.magicCritRate + spiritDiffToCrit
  }
  
  // 计算有效暴击率 = 基础暴击率 + 职业对应暴击率
  const beforeEffectiveCritRate = baseAttrs.value.critRate + beforeSpecialCrit
  const afterEffectiveCritRate = baseAttrs.value.critRate + diff.critRate + afterSpecialCrit
  
  // 计算有效暴击率变化值
  const effectiveCritRateDiff = afterEffectiveCritRate - beforeEffectiveCritRate
  
  // 使用暴击伤害联动计算
  if (effectiveCritRateDiff !== 0) {
    rate *= calcCritRateBoostRate(beforeEffectiveCritRate, baseAttrs.value.critDamage, effectiveCritRateDiff)
  }
  
  return ((rate - 1) * 100).toFixed(2)
})

onMounted(() => {
  const info = UserInfoStorage.get()
  if (info) userInfo.value = info

  const cached = loadFromCache()
  if (cached) {
    if (cached.baseAttrs) Object.assign(baseAttrs.value, cached.baseAttrs)
    if (cached.jobType) jobType.value = cached.jobType
    if (cached.beforeLeftSlots) beforeLeftSlots.value.forEach((slot, i) => slot.circuit = cached.beforeLeftSlots[i]?.circuit || null)
    if (cached.beforeRightSlots) beforeRightSlots.value.forEach((slot, i) => slot.circuit = cached.beforeRightSlots[i]?.circuit || null)
    if (cached.afterLeftSlots) afterLeftSlots.value.forEach((slot, i) => slot.circuit = cached.afterLeftSlots[i]?.circuit || null)
    if (cached.afterRightSlots) afterRightSlots.value.forEach((slot, i) => slot.circuit = cached.afterRightSlots[i]?.circuit || null)
  }
})

watch([baseAttrs, beforeLeftSlots, beforeRightSlots, afterLeftSlots, afterRightSlots, jobType], () => {
  saveToCache({
    baseAttrs: baseAttrs.value,
    jobType: jobType.value,
    beforeLeftSlots: beforeLeftSlots.value.map(s => ({ circuit: s.circuit })),
    beforeRightSlots: beforeRightSlots.value.map(s => ({ circuit: s.circuit })),
    afterLeftSlots: afterLeftSlots.value.map(s => ({ circuit: s.circuit })),
    afterRightSlots: afterRightSlots.value.map(s => ({ circuit: s.circuit })),
  })
}, { deep: true })

// 获取当前属性数据（用于保存/更新模板）
const getAttrsData = () => ({
  physicalAttack: baseAttrs.value.attack,
  attributeEnhance: baseAttrs.value.attributeEnhance,
  criticalRate: baseAttrs.value.critRate,
  physicalCritRate: baseAttrs.value.physicalCritRate,
  magicCritRate: baseAttrs.value.magicCritRate,
  health: baseAttrs.value.hp,
  skillDamage: baseAttrs.value.skillDamage,
  criticalDamage: baseAttrs.value.critDamage,
  strength: baseAttrs.value.strength,
  intelligence: baseAttrs.value.intelligence,
  agility: baseAttrs.value.agility,
  spirit: baseAttrs.value.spirit,
  cooldownReduction: baseAttrs.value.cooldownSpeed,
  attackSpeed: baseAttrs.value.attackSpeed,
  constitution: baseAttrs.value.constitution,
  physicalDefense: baseAttrs.value.physicalDefense,
  magicDefense: baseAttrs.value.magicDefense,
  guildDamageIncrease: baseAttrs.value.guildDamageIncrease,
  circuitDamageIncrease: baseAttrs.value.circuitDamageIncrease,
  petDamageIncrease: baseAttrs.value.petDamageIncrease,
  allAttributeDamage: baseAttrs.value.allAttributeDamage
})

// 应用模板数据
const applyTemplate = (tpl) => {
  baseAttrs.value.attack = tpl.physicalAttack || 0
  baseAttrs.value.attributeEnhance = tpl.attributeEnhance || 0
  baseAttrs.value.critRate = tpl.criticalRate || 0
  baseAttrs.value.physicalCritRate = tpl.physicalCritRate || 0
  baseAttrs.value.magicCritRate = tpl.magicCritRate || 0
  baseAttrs.value.hp = tpl.health || 0
  baseAttrs.value.skillDamage = tpl.skillDamage || 0
  baseAttrs.value.critDamage = tpl.criticalDamage || 0
  baseAttrs.value.strength = tpl.strength || 0
  baseAttrs.value.intelligence = tpl.intelligence || 0
  baseAttrs.value.agility = tpl.agility || 0
  baseAttrs.value.spirit = tpl.spirit || 0
  baseAttrs.value.cooldownSpeed = tpl.cooldownReduction || 0
  baseAttrs.value.attackSpeed = tpl.attackSpeed || 0
  baseAttrs.value.constitution = tpl.constitution || 0
  baseAttrs.value.physicalDefense = tpl.physicalDefense || 0
  baseAttrs.value.magicDefense = tpl.magicDefense || 0
  baseAttrs.value.guildDamageIncrease = tpl.guildDamageIncrease || 0
  baseAttrs.value.circuitDamageIncrease = tpl.circuitDamageIncrease || 0
  baseAttrs.value.petDamageIncrease = tpl.petDamageIncrease || 0
  baseAttrs.value.allAttributeDamage = tpl.allAttributeDamage || 0
}

const handleLogout = async () => {
  try { await logout() } catch (e) {}
  TokenStorage.remove()
  UserInfoStorage.remove()
  ElMessage.success('已退出登录')
  router.push('/login')
}

const openCircuitDialog = async (panel, column, index) => {
  currentPanel.value = panel
  currentColumn.value = column
  currentIndex.value = index
  
  const slots = panel === 'before' 
    ? (column === 'left' ? beforeLeftSlots.value : beforeRightSlots.value)
    : (column === 'left' ? afterLeftSlots.value : afterRightSlots.value)
  
  const circuitPart = slots[index].circuitPart
  
  loading.value = true
  dialogVisible.value = true
  try {
    const res = await getCircuitList({ circuitPart })
    circuitList.value = res.data || []
  } catch (e) {
    ElMessage.error('获取回路列表失败')
    circuitList.value = []
  } finally {
    loading.value = false
  }
}

const selectCircuit = (circuit) => {
  const slots = currentPanel.value === 'before'
    ? (currentColumn.value === 'left' ? beforeLeftSlots.value : beforeRightSlots.value)
    : (currentColumn.value === 'left' ? afterLeftSlots.value : afterRightSlots.value)
  slots[currentIndex.value].circuit = circuit
  dialogVisible.value = false
}

const removeCircuit = (panel, column, index) => {
  const slots = panel === 'before'
    ? (column === 'left' ? beforeLeftSlots.value : beforeRightSlots.value)
    : (column === 'left' ? afterLeftSlots.value : afterRightSlots.value)
  slots[index].circuit = null
}

const clearCircuits = (panel) => {
  if (panel === 'before') {
    beforeLeftSlots.value.forEach(slot => slot.circuit = null)
    beforeRightSlots.value.forEach(slot => slot.circuit = null)
  } else {
    afterLeftSlots.value.forEach(slot => slot.circuit = null)
    afterRightSlots.value.forEach(slot => slot.circuit = null)
  }
}

const openEditDialog = (circuit) => {
  editCircuit.value = { ...circuit }
  editForm.subAttribute1Type = circuit.subAttribute1Type || ''
  editForm.subAttribute1Value = circuit.subAttribute1Value || 0
  editForm.subAttribute2Type = circuit.subAttribute2Type || ''
  editForm.subAttribute2Value = circuit.subAttribute2Value || 0
  editForm.subAttribute3Type = circuit.subAttribute3Type || ''
  editForm.subAttribute3Value = circuit.subAttribute3Value || 0
  editForm.subAttribute4Type = circuit.subAttribute4Type || ''
  editForm.subAttribute4Value = circuit.subAttribute4Value || 0
  editForm.btAttribute1Type = circuit.btAttribute1Type || ''
  editForm.btAttribute1Value = circuit.btAttribute1Value || 0
  editForm.btAttribute2Type = circuit.btAttribute2Type || ''
  editForm.btAttribute2Value = circuit.btAttribute2Value || 0
  editForm.btAttribute3Type = circuit.btAttribute3Type || ''
  editForm.btAttribute3Value = circuit.btAttribute3Value || 0
  editForm.btAttribute4Type = circuit.btAttribute4Type || ''
  editForm.btAttribute4Value = circuit.btAttribute4Value || 0
  editDialogVisible.value = true
}

const saveCustomCircuit = async () => {
  saving.value = true
  try {
    // 使用初始回路的circuitPart
    const circuitPart = editCircuit.value.circuitPart

    const data = {
      circuitName: editCircuit.value.circuitName,
      circuitPart: circuitPart,
      imageUrl: editCircuit.value.imageUrl,
      mainAttributeType: editCircuit.value.mainAttributeType,
      mainAttributeValue: editCircuit.value.mainAttributeValue,
      subAttribute1Type: editForm.subAttribute1Type,
      subAttribute1Value: editForm.subAttribute1Value,
      subAttribute2Type: editForm.subAttribute2Type,
      subAttribute2Value: editForm.subAttribute2Value,
      subAttribute3Type: editForm.subAttribute3Type,
      subAttribute3Value: editForm.subAttribute3Value,
      subAttribute4Type: editForm.subAttribute4Type,
      subAttribute4Value: editForm.subAttribute4Value,
      btAttribute1Type: editForm.btAttribute1Type,
      btAttribute1Value: editForm.btAttribute1Value,
      btAttribute2Type: editForm.btAttribute2Type,
      btAttribute2Value: editForm.btAttribute2Value,
      btAttribute3Type: editForm.btAttribute3Type,
      btAttribute3Value: editForm.btAttribute3Value,
      btAttribute4Type: editForm.btAttribute4Type,
      btAttribute4Value: editForm.btAttribute4Value,
    }
    await addCircuit(data)
    ElMessage.success('保存成功')

    // 重新加载回路列表并选择新保存的
    const res = await getCircuitList({ circuitPart })
    circuitList.value = res.data || []

    // 选择刚保存的回路（最后一个用户回路）
    const userCircuits = circuitList.value.filter(c => !c.circuitCode)
    if (userCircuits.length > 0) {
      selectCircuit(userCircuits[userCircuits.length - 1])
    }

    editDialogVisible.value = false
    dialogVisible.value = false
  } catch (e) {
    ElMessage.error('保存失败')
  } finally {
    saving.value = false
  }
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
.job-type-selector { display: flex; justify-content: center; align-items: center; margin-bottom: 15px; gap: 10px; }
.job-type-label { color: #e6f7ff; font-size: 14px; }
.job-type-selector :deep(.el-radio-button__inner) { background: rgba(10, 18, 30, 0.6); border-color: rgba(0, 160, 255, 0.25); color: rgba(150, 190, 230, 0.8); }
.job-type-selector :deep(.el-radio-button__original-radio:checked + .el-radio-button__inner) { background: linear-gradient(135deg, rgba(0, 240, 255, 0.9) 0%, rgba(0, 160, 255, 0.9) 100%); border-color: #00f0ff; color: #020408; font-weight: bold; }
.job-type-selector :deep(.el-radio-button__inner:hover) { color: #00f0ff; }
.compare-container { display: flex; justify-content: center; align-items: flex-start; gap: 20px; }
.compare-panel { background: rgba(10, 18, 30, 0.6); border: 1px solid rgba(0, 160, 255, 0.18); border-radius: 8px; padding: 15px; width: 380px; backdrop-filter: blur(6px); }
.compare-panel h3 { color: #e6f7ff; text-align: center; margin: 0; font-size: 15px; }
.panel-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
.clear-btn { color: rgba(150, 190, 230, 0.7); font-size: 12px; padding: 0; background: transparent; border: none; cursor: pointer; }
.clear-btn:hover { color: #ff6b6b; }
.before-panel h3 { color: #ff6b6b; }
.after-panel h3 { color: #51cf66; }
.equipment-columns { display: flex; gap: 15px; margin-bottom: 10px; justify-content: center; }
.equipment-column { display: flex; flex-direction: column; gap: 6px; }
.equipment-slot { display: flex; flex-direction: column; align-items: center; cursor: pointer; }
.slot-content { width: 45px; height: 45px; background: linear-gradient(135deg, rgba(30, 45, 65, 0.8) 0%, rgba(10, 18, 30, 0.9) 100%); border: 2px solid rgba(0, 160, 255, 0.25); border-radius: 6px; display: flex; align-items: center; justify-content: center; transition: all 0.25s ease; position: relative; }
.slot-content:hover { border-color: rgba(0, 240, 255, 0.6); box-shadow: 0 0 10px rgba(0, 160, 255, 0.25); }
.slot-content.has-circuit { border-color: #f59e0b; }
.slot-icon { font-size: 16px; color: rgba(150, 190, 230, 0.5); }
.circuit-img { width: 40px; height: 40px; object-fit: cover; border-radius: 4px; }
.slot-name { color: rgba(150, 190, 230, 0.7); font-size: 9px; margin-top: 2px; }
.remove-btn { position: absolute; top: -6px; right: -6px; width: 16px; height: 16px; background: #ff4d4f; color: #fff; border-radius: 50%; font-size: 12px; line-height: 16px; text-align: center; cursor: pointer; opacity: 0; transition: opacity 0.2s; }
.slot-content:hover .remove-btn { opacity: 1; }
.remove-btn:hover { background: #e04040; }
.total-attributes { background: rgba(0, 20, 40, 0.35); border: 1px solid rgba(0, 160, 255, 0.1); border-radius: 6px; padding: 10px; }
.attr-search { margin-bottom: 8px; }
.attr-search :deep(.el-input__wrapper) { background: rgba(0, 20, 40, 0.55); box-shadow: none; border: 1px solid rgba(0, 160, 255, 0.2); border-radius: 4px; }
.attr-search :deep(.el-input__wrapper:hover) { border-color: rgba(0, 240, 255, 0.45); }
.attr-search :deep(.el-input__inner) { background: transparent; color: #e6f7ff; }
.total-attributes h4 { color: #00f0ff; font-size: 12px; margin-bottom: 8px; text-align: center; letter-spacing: 1px; }
.attr-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; }
.attr-item { display: flex; justify-content: space-between; align-items: center; padding: 4px 8px; background: rgba(0, 30, 55, 0.25); border-radius: 4px; }
.attr-label { color: rgba(150, 190, 230, 0.8); font-size: 11px; flex-shrink: 0; }
.attr-value { color: #e6f7ff; font-size: 12px; font-weight: bold; min-width: 70px; text-align: right; }
.attr-input { width: 60px; flex-shrink: 0; }
.attr-input-wrapper { display: flex; align-items: center; min-width: 80px; justify-content: flex-end; }
.attr-input :deep(.el-input__wrapper) { background: rgba(0, 20, 40, 0.55) !important; box-shadow: none !important; border: 1px solid rgba(0, 160, 255, 0.2); border-radius: 4px; }
.attr-input :deep(.el-input__wrapper):hover { border-color: rgba(0, 240, 255, 0.45); }
.attr-input :deep(.el-input__wrapper.is-focus) { border-color: #00f0ff !important; }
.attr-input :deep(.el-input__inner) { background: transparent !important; color: #e6f7ff !important; text-align: right; height: 24px; font-size: 12px; }
.compare-arrow { display: flex; flex-direction: column; align-items: center; padding-top: 60px; }
.arrow-icon { font-size: 32px; color: #00f0ff; margin-bottom: 10px; text-shadow: 0 0 12px rgba(0, 240, 255, 0.4); }
.diff-panel { background: rgba(10, 18, 30, 0.6); border: 1px solid rgba(0, 160, 255, 0.18); border-radius: 8px; padding: 10px; width: 140px; backdrop-filter: blur(6px); }
.diff-panel h4 { color: #00f0ff; text-align: center; margin-bottom: 8px; font-size: 12px; letter-spacing: 1px; }
.diff-item { display: flex; justify-content: space-between; padding: 3px 0; font-size: 10px; }
.diff-label { color: rgba(150, 190, 230, 0.7); }
.diff-value { font-weight: bold; }
.diff-value.positive { color: #51cf66; }
.diff-value.negative { color: #ff6b6b; }
.boost-panel { background: rgba(10, 18, 30, 0.6); border: 1px solid rgba(0, 160, 255, 0.18); border-radius: 8px; padding: 10px; width: 140px; margin-top: 10px; text-align: center; backdrop-filter: blur(6px); }
.boost-panel h4 { color: #00f0ff; margin-bottom: 6px; font-size: 12px; letter-spacing: 1px; }
.boost-value { font-size: 18px; font-weight: bold; color: #e6f7ff; }
.boost-value.positive { color: #51cf66; }
.boost-value.negative { color: #ff6b6b; }
.circuit-list { display: flex; flex-direction: column; gap: 12px; max-height: 450px; overflow-y: auto; }
.circuit-option { display: flex; align-items: center; padding: 12px; background: rgba(10, 18, 30, 0.5); border: 1px solid rgba(0, 160, 255, 0.15); border-radius: 8px; transition: all 0.25s ease; gap: 15px; }
.circuit-option:hover { border-color: rgba(0, 240, 255, 0.45); background: rgba(0, 160, 255, 0.1); }
.circuit-thumb { width: 60px; height: 60px; object-fit: cover; border-radius: 6px; flex-shrink: 0; }
.circuit-placeholder { width: 60px; height: 60px; background: rgba(0, 20, 40, 0.5); border: 1px dashed rgba(0, 160, 255, 0.25); border-radius: 6px; flex-shrink: 0; }
.circuit-info { flex: 1; display: flex; flex-direction: column; gap: 6px; }
.circuit-header { display: flex; align-items: center; gap: 8px; }
.circuit-name { font-size: 15px; font-weight: bold; color: #e6f7ff; }
.circuit-tag { font-size: 10px; padding: 2px 6px; border-radius: 3px; background: rgba(0, 160, 255, 0.2); color: #00f0ff; }
.circuit-tag.user-tag { background: rgba(245, 158, 11, 0.2); color: #f59e0b; }
.circuit-actions { display: flex; gap: 8px; flex-shrink: 0; }
.edit-circuit-info { display: flex; align-items: center; gap: 15px; margin-bottom: 10px; }
.edit-circuit-img { width: 60px; height: 60px; object-fit: cover; border-radius: 6px; }
.edit-circuit-name { font-size: 16px; font-weight: bold; color: #e6f7ff; }
.edit-main-attr { font-size: 13px; color: #f59e0b; margin-top: 5px; }
.circuit-stats { display: flex; flex-wrap: wrap; gap: 8px; }
.circuit-stats span { font-size: 12px; color: rgba(200, 230, 255, 0.85); background: rgba(0, 60, 100, 0.35); padding: 2px 8px; border-radius: 4px; }
.circuit-stats .main-attr { background: rgba(245, 158, 11, 0.2); color: #f59e0b; font-weight: bold; }
.circuit-stats .bt-attr { background: rgba(156, 39, 176, 0.25); color: #ce93d8; }
.empty-tip { text-align: center; color: rgba(150, 190, 230, 0.6); padding: 40px 0; }

:deep(.el-dialog) { background: rgba(10, 18, 30, 0.95); border: 1px solid rgba(0, 160, 255, 0.25); border-radius: 8px; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.7), 0 0 40px rgba(0, 160, 255, 0.1); }
:deep(.el-dialog__title) { color: #e6f7ff; letter-spacing: 1px; }
:deep(.el-dialog__headerbtn .el-dialog__close) { color: rgba(150, 190, 230, 0.7); }
:deep(.el-dialog__headerbtn:hover .el-dialog__close) { color: #00f0ff; }
:deep(.el-dialog__body) { color: #e6f7ff; }
:deep(.el-divider__text) { background: rgba(10, 18, 30, 0.95); color: rgba(150, 190, 230, 0.8); }
</style>

<style>
.circuit-tooltip { background: rgba(6, 12, 20, 0.95) !important; border: 1px solid #00f0ff !important; border-radius: 6px !important; padding: 0 !important; box-shadow: 0 0 20px rgba(0, 160, 255, 0.25) !important; }
.circuit-tooltip .el-popper__arrow::before { background: rgba(6, 12, 20, 0.95) !important; border-color: #00f0ff !important; }
.tooltip-content { padding: 10px 12px; }
.tooltip-name { font-size: 14px; font-weight: bold; color: #00f0ff; margin-bottom: 8px; text-align: center; letter-spacing: 0.5px; }
.tooltip-stats { display: flex; flex-direction: column; gap: 4px; }
.tooltip-stats span { font-size: 12px; color: #51cf66; }
.tooltip-stats .bt-attr { color: #ce93d8; }
</style>
