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
      <div class="admin-panel">
        <!-- 管理类型选择 -->
        <div class="admin-header">
          <el-select v-model="manageType" class="manage-select" @change="handleManageTypeChange">
            <el-option label="徽记管理" value="emblem" />
            <el-option label="回路管理" value="circuit" />
          </el-select>
        </div>

        <!-- 徽记管理 -->
        <div v-if="manageType === 'emblem'">
          <div class="search-bar">
            <el-input v-model="searchName" placeholder="搜索徽记名称" style="width: 200px" />
            <el-select v-model="searchPart" placeholder="选择部位" clearable style="width: 150px">
              <el-option v-for="p in partOptions" :key="p.value" :label="p.label" :value="p.value" />
            </el-select>
            <el-button type="primary" @click="loadEmblems">搜索</el-button>
            <el-button type="success" @click="openAddDialog">新增徽记</el-button>
          </div>

          <div class="emblem-grid" v-loading="loading">
            <div class="emblem-card" v-for="emblem in emblemList" :key="emblem.recId">
              <div class="card-header">
                <span class="emblem-code">{{ emblem.emblemCode }}</span>
                <el-button size="small" @click="openEditDialog(emblem)">编辑</el-button>
              </div>
              <div class="card-body">
                <div class="image-section" @click="openUploadDialog(emblem, 'emblem')">
                  <img v-if="emblem.imageUrl" :src="emblem.imageUrl" class="emblem-image" />
                  <div v-else class="image-placeholder"><span>点击上传图片</span></div>
                </div>
                <div class="info-section">
                  <div class="emblem-name">{{ emblem.emblemName }}</div>
                  <div class="emblem-part">{{ translatePart(emblem.emblemPart) }}</div>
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
            </div>
          </div>
        </div>

        <!-- 回路管理 -->
        <div v-if="manageType === 'circuit'">
          <div class="search-bar">
            <el-input v-model="circuitSearchName" placeholder="搜索回路名称" style="width: 200px" />
            <el-select v-model="circuitSearchPart" placeholder="选择部位" clearable style="width: 150px">
              <el-option v-for="p in partOptions" :key="p.value" :label="p.label" :value="p.value" />
            </el-select>
            <el-button type="primary" @click="loadCircuits">搜索</el-button>
            <el-button type="success" @click="openCircuitAddDialog">新增回路</el-button>
          </div>

          <div class="emblem-grid" v-loading="circuitLoading">
            <div class="emblem-card" v-for="circuit in circuitList" :key="circuit.recId">
              <div class="card-header">
                <span class="emblem-code">{{ circuit.circuitCode }}</span>
                <el-button size="small" @click="openCircuitEditDialog(circuit)">编辑</el-button>
              </div>
              <div class="card-body">
                <div class="image-section" @click="openUploadDialog(circuit, 'circuit')">
                  <img v-if="circuit.imageUrl" :src="circuit.imageUrl" class="emblem-image" />
                  <div v-else class="image-placeholder"><span>点击上传图片</span></div>
                </div>
                <div class="info-section">
                  <div class="emblem-name">{{ circuit.circuitName }}</div>
                  <div class="emblem-part">{{ translatePart(circuit.circuitPart) }}</div>
                  <div class="emblem-stats">
                    <span v-if="circuit.mainAttributeType">主属性: {{ attrTypeLabels[circuit.mainAttributeType] }} +{{ circuit.mainAttributeValue }}</span>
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
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 徽记编辑/新增弹窗 -->
    <el-dialog v-model="editDialogVisible" :title="isEdit ? '编辑徽记' : '新增徽记'" width="500px">
      <el-form :model="editForm" label-width="100px">
        <el-form-item label="徽记编码">
          <el-input v-model="editForm.emblemCode" :disabled="isEdit" />
        </el-form-item>
        <el-form-item label="徽记名称">
          <el-input v-model="editForm.emblemName" />
        </el-form-item>
        <el-form-item label="徽记部位">
          <el-input v-model="editForm.emblemPart" placeholder="多个部位用逗号分隔，如: 1,4,10" />
        </el-form-item>
        <el-form-item label="属性强度">
          <el-input-number v-model="editForm.attributeStrength" :min="0" />
        </el-form-item>
        <el-form-item label="暴击伤害">
          <el-input-number v-model="editForm.criticalDamage" :min="0" />
        </el-form-item>
        <el-form-item label="技能伤害">
          <el-input-number v-model="editForm.skillDamage" :min="0" />
        </el-form-item>
        <el-form-item label="Boss克制">
          <el-input-number v-model="editForm.bossSuppression" :min="0" />
        </el-form-item>
        <el-form-item label="异常克制">
          <el-input-number v-model="editForm.anomalySuppression" :min="0" />
        </el-form-item>
        <el-form-item label="伤害提升">
          <el-input-number v-model="editForm.damageIncrease" :min="0" />
        </el-form-item>
        <el-form-item label="暴击率">
          <el-input-number v-model="editForm.criticalRate" :min="0" />
        </el-form-item>
        <el-form-item label="冷却速度">
          <el-input-number v-model="editForm.cooldownReduction" :min="0" />
        </el-form-item>
        <el-form-item label="徽记增伤">
          <el-input-number v-model="editForm.emblemDamageIncrease" :min="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveEmblem" :loading="saving">保存</el-button>
      </template>
    </el-dialog>

    <!-- 回路编辑/新增弹窗 -->
    <el-dialog v-model="circuitDialogVisible" :title="isCircuitEdit ? '编辑回路' : '新增回路'" width="550px">
      <el-form :model="circuitForm" label-width="100px">
        <el-form-item label="回路编码">
          <el-input v-model="circuitForm.circuitCode" :disabled="isCircuitEdit" />
        </el-form-item>
        <el-form-item label="回路名称">
          <el-input v-model="circuitForm.circuitName" />
        </el-form-item>
        <el-form-item label="回路部位">
          <el-input v-model="circuitForm.circuitPart" placeholder="多个部位用逗号分隔，如: 1,4,10" />
        </el-form-item>
        <el-divider>主属性</el-divider>
        <el-form-item label="主属性类型">
          <el-select v-model="circuitForm.mainAttributeType" placeholder="选择属性类型" filterable>
            <el-option v-for="(label, key) in attrTypeLabels" :key="key" :label="label" :value="key" />
          </el-select>
        </el-form-item>
        <el-form-item label="主属性值">
          <el-input-number v-model="circuitForm.mainAttributeValue" :min="0" />
        </el-form-item>
        <el-divider>副属性</el-divider>
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item label="副属性1">
              <el-select v-model="circuitForm.subAttribute1Type" placeholder="类型" clearable filterable>
                <el-option v-for="(label, key) in attrTypeLabels" :key="key" :label="label" :value="key" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="值">
              <el-input-number v-model="circuitForm.subAttribute1Value" :min="0" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item label="副属性2">
              <el-select v-model="circuitForm.subAttribute2Type" placeholder="类型" clearable filterable>
                <el-option v-for="(label, key) in attrTypeLabels" :key="key" :label="label" :value="key" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="值">
              <el-input-number v-model="circuitForm.subAttribute2Value" :min="0" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item label="副属性3">
              <el-select v-model="circuitForm.subAttribute3Type" placeholder="类型" clearable filterable>
                <el-option v-for="(label, key) in attrTypeLabels" :key="key" :label="label" :value="key" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="值">
              <el-input-number v-model="circuitForm.subAttribute3Value" :min="0" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item label="副属性4">
              <el-select v-model="circuitForm.subAttribute4Type" placeholder="类型" clearable filterable>
                <el-option v-for="(label, key) in attrTypeLabels" :key="key" :label="label" :value="key" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="值">
              <el-input-number v-model="circuitForm.subAttribute4Value" :min="0" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-divider>突破属性</el-divider>
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item label="突破属性1">
              <el-select v-model="circuitForm.btAttribute1Type" placeholder="类型" clearable filterable>
                <el-option v-for="(label, key) in btAttrTypeLabels" :key="key" :label="label" :value="key" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="值">
              <el-input-number v-model="circuitForm.btAttribute1Value" :min="0" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item label="突破属性2">
              <el-select v-model="circuitForm.btAttribute2Type" placeholder="类型" clearable filterable>
                <el-option v-for="(label, key) in btAttrTypeLabels" :key="key" :label="label" :value="key" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="值">
              <el-input-number v-model="circuitForm.btAttribute2Value" :min="0" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item label="突破属性3">
              <el-select v-model="circuitForm.btAttribute3Type" placeholder="类型" clearable filterable>
                <el-option v-for="(label, key) in btAttrTypeLabels" :key="key" :label="label" :value="key" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="值">
              <el-input-number v-model="circuitForm.btAttribute3Value" :min="0" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item label="突破属性4">
              <el-select v-model="circuitForm.btAttribute4Type" placeholder="类型" clearable filterable>
                <el-option v-for="(label, key) in btAttrTypeLabels" :key="key" :label="label" :value="key" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="值">
              <el-input-number v-model="circuitForm.btAttribute4Value" :min="0" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="circuitDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveCircuit" :loading="circuitSaving">保存</el-button>
      </template>
    </el-dialog>

    <!-- 上传图片弹窗 -->
    <el-dialog v-model="uploadDialogVisible" title="上传图片" width="400px">
      <el-upload class="upload-area" drag :auto-upload="false" :on-change="handleFileChange" accept="image/*">
        <el-icon class="el-icon--upload"><upload-filled /></el-icon>
        <div class="el-upload__text">拖拽文件到此处或 <em>点击上传</em></div>
      </el-upload>
      <template #footer>
        <el-button @click="uploadDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="uploadImage" :loading="uploading">上传</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { UploadFilled } from '@element-plus/icons-vue'
import { logout, getEmblemList, addEmblem, uploadEmblemImage, getCircuitList, addCircuit, uploadCircuitImage } from '../api'
import { TokenStorage, UserInfoStorage } from '../utils/security'

const router = useRouter()
const userInfo = ref({})
const manageType = ref('emblem')

// 徽记相关
const loading = ref(false)
const saving = ref(false)
const emblemList = ref([])
const searchName = ref('')
const searchPart = ref('')
const editDialogVisible = ref(false)
const isEdit = ref(false)

const editForm = reactive({
  recId: null, emblemCode: '', emblemName: '', emblemPart: '',
  attributeStrength: 0, criticalDamage: 0, skillDamage: 0,
  bossSuppression: 0, anomalySuppression: 0, damageIncrease: 0,
  criticalRate: 0, cooldownReduction: 0, emblemDamageIncrease: 0,
})

// 回路相关
const circuitLoading = ref(false)
const circuitSaving = ref(false)
const circuitList = ref([])
const circuitSearchName = ref('')
const circuitSearchPart = ref('')
const circuitDialogVisible = ref(false)
const isCircuitEdit = ref(false)

const circuitForm = reactive({
  recId: null, circuitCode: '', circuitName: '', circuitPart: '',
  mainAttributeType: '', mainAttributeValue: 0,
  subAttribute1Type: '', subAttribute1Value: 0,
  subAttribute2Type: '', subAttribute2Value: 0,
  subAttribute3Type: '', subAttribute3Value: 0,
  subAttribute4Type: '', subAttribute4Value: 0,
  btAttribute1Type: '', btAttribute1Value: 0,
  btAttribute2Type: '', btAttribute2Value: 0,
  btAttribute3Type: '', btAttribute3Value: 0,
  btAttribute4Type: '', btAttribute4Value: 0,
})

// 上传相关
const uploadDialogVisible = ref(false)
const uploading = ref(false)
const uploadFile = ref(null)
const currentUploadItem = ref(null)
const currentUploadType = ref('emblem')

const partOptions = [
  { value: '1', label: '头盔' }, { value: '2', label: '胸甲' },
  { value: '3', label: '手套' }, { value: '4', label: '腿甲' },
  { value: '5', label: '鞋子' }, { value: '6', label: '护符' },
  { value: '7', label: '武器' }, { value: '8', label: '项链' },
  { value: '9', label: '护腕' }, { value: '10', label: '戒指' },
  { value: '11', label: '印章' }, { value: '12', label: '秘宝' },
]

const partMap = {
  '1': '头盔', '2': '胸甲', '3': '手套', '4': '腿甲', '5': '鞋子', '6': '护符',
  '7': '武器', '8': '项链', '9': '护腕', '10': '戒指', '11': '印章', '12': '秘宝'
}

const attrTypeLabels = {
  attack: '攻击力', attributeEnhance: '属性强化', critRate: '暴击率',
  physicalCritRate: '物理暴击率', magicCritRate: '魔法暴击率', hp: '生命值',
  skillDamage: '技能伤害', critDamage: '暴击伤害', strength: '力量',
  intelligence: '智力', agility: '敏捷', spirit: '精神', cooldownSpeed: '冷却速度',
  attackSpeed: '攻速', constitution: '体质', physicalDefense: '物理防御', magicDefense: '魔法防御'
}

const btExcludedKeys = ['additionalDamage', 'petDamageIncrease', 'emblemDamageIncrease', 'guildDamageIncrease']
const btAttrTypeLabels = Object.fromEntries(
  Object.entries(attrTypeLabels).filter(([key]) => !btExcludedKeys.includes(key))
)

const translatePart = (partStr) => {
  if (!partStr) return ''
  return partStr.split(',').map(p => partMap[p.trim()] || p).join('、')
}

onMounted(() => {
  const info = UserInfoStorage.get()
  if (info) userInfo.value = info
  loadEmblems()
})

const handleManageTypeChange = (type) => {
  if (type === 'emblem') loadEmblems()
  else loadCircuits()
}

const handleLogout = async () => {
  try { await logout() } catch (e) {}
  TokenStorage.remove()
  UserInfoStorage.remove()
  ElMessage.success('已退出登录')
  router.push('/login')
}

// 徽记方法
const loadEmblems = async () => {
  loading.value = true
  try {
    const res = await getEmblemList({ emblemName: searchName.value, emblemPart: searchPart.value })
    emblemList.value = res.data || []
  } catch (e) {
    ElMessage.error('加载失败')
  } finally {
    loading.value = false
  }
}

const openAddDialog = () => {
  isEdit.value = false
  editForm.recId = null
  editForm.emblemCode = ''
  editForm.emblemName = ''
  editForm.emblemPart = ''
  editForm.attributeStrength = 0
  editForm.criticalDamage = 0
  editForm.skillDamage = 0
  editForm.bossSuppression = 0
  editForm.anomalySuppression = 0
  editForm.damageIncrease = 0
  editForm.criticalRate = 0
  editForm.cooldownReduction = 0
  editForm.emblemDamageIncrease = 0
  editDialogVisible.value = true
}

const openEditDialog = (row) => {
  isEdit.value = true
  editForm.recId = row.recId
  editForm.emblemCode = row.emblemCode || ''
  editForm.emblemName = row.emblemName || ''
  editForm.emblemPart = row.emblemPart || ''
  editForm.attributeStrength = row.attributeStrength || 0
  editForm.criticalDamage = row.criticalDamage || 0
  editForm.skillDamage = row.skillDamage || 0
  editForm.bossSuppression = row.bossSuppression || 0
  editForm.anomalySuppression = row.anomalySuppression || 0
  editForm.damageIncrease = row.damageIncrease || 0
  editForm.criticalRate = row.criticalRate || 0
  editForm.cooldownReduction = row.cooldownReduction || 0
  editForm.emblemDamageIncrease = row.emblemDamageIncrease || 0
  editDialogVisible.value = true
}

const saveEmblem = async () => {
  if (!editForm.emblemCode) { ElMessage.warning('请输入徽记编码'); return }
  saving.value = true
  try {
    await addEmblem(editForm)
    ElMessage.success('保存成功')
    editDialogVisible.value = false
    loadEmblems()
  } catch (e) {
    ElMessage.error('保存失败')
  } finally {
    saving.value = false
  }
}

// 回路方法
const loadCircuits = async () => {
  circuitLoading.value = true
  try {
    const res = await getCircuitList({ circuitName: circuitSearchName.value, circuitPart: circuitSearchPart.value })
    circuitList.value = res.data || []
  } catch (e) {
    ElMessage.error('加载失败')
  } finally {
    circuitLoading.value = false
  }
}

const openCircuitAddDialog = () => {
  isCircuitEdit.value = false
  circuitForm.recId = null
  circuitForm.circuitCode = ''
  circuitForm.circuitName = ''
  circuitForm.circuitPart = ''
  circuitForm.mainAttributeType = ''
  circuitForm.mainAttributeValue = 0
  circuitForm.subAttribute1Type = ''
  circuitForm.subAttribute1Value = 0
  circuitForm.subAttribute2Type = ''
  circuitForm.subAttribute2Value = 0
  circuitForm.subAttribute3Type = ''
  circuitForm.subAttribute3Value = 0
  circuitForm.subAttribute4Type = ''
  circuitForm.subAttribute4Value = 0
  circuitForm.btAttribute1Type = ''
  circuitForm.btAttribute1Value = 0
  circuitForm.btAttribute2Type = ''
  circuitForm.btAttribute2Value = 0
  circuitForm.btAttribute3Type = ''
  circuitForm.btAttribute3Value = 0
  circuitForm.btAttribute4Type = ''
  circuitForm.btAttribute4Value = 0
  circuitDialogVisible.value = true
}

const openCircuitEditDialog = (row) => {
  isCircuitEdit.value = true
  circuitForm.recId = row.recId
  circuitForm.circuitCode = row.circuitCode || ''
  circuitForm.circuitName = row.circuitName || ''
  circuitForm.circuitPart = row.circuitPart || ''
  circuitForm.mainAttributeType = row.mainAttributeType || ''
  circuitForm.mainAttributeValue = row.mainAttributeValue || 0
  circuitForm.subAttribute1Type = row.subAttribute1Type || ''
  circuitForm.subAttribute1Value = row.subAttribute1Value || 0
  circuitForm.subAttribute2Type = row.subAttribute2Type || ''
  circuitForm.subAttribute2Value = row.subAttribute2Value || 0
  circuitForm.subAttribute3Type = row.subAttribute3Type || ''
  circuitForm.subAttribute3Value = row.subAttribute3Value || 0
  circuitForm.subAttribute4Type = row.subAttribute4Type || ''
  circuitForm.subAttribute4Value = row.subAttribute4Value || 0
  circuitForm.btAttribute1Type = row.btAttribute1Type || ''
  circuitForm.btAttribute1Value = row.btAttribute1Value || 0
  circuitForm.btAttribute2Type = row.btAttribute2Type || ''
  circuitForm.btAttribute2Value = row.btAttribute2Value || 0
  circuitForm.btAttribute3Type = row.btAttribute3Type || ''
  circuitForm.btAttribute3Value = row.btAttribute3Value || 0
  circuitForm.btAttribute4Type = row.btAttribute4Type || ''
  circuitForm.btAttribute4Value = row.btAttribute4Value || 0
  circuitDialogVisible.value = true
}

const saveCircuit = async () => {
  // 新增时需要编码，编辑时不需要
  if (!isCircuitEdit.value && !circuitForm.circuitCode) { 
    ElMessage.warning('请输入回路编码')
    return 
  }
  if (!circuitForm.circuitName) {
    ElMessage.warning('请输入回路名称')
    return
  }
  circuitSaving.value = true
  try {
    await addCircuit(circuitForm)
    ElMessage.success('保存成功')
    circuitDialogVisible.value = false
    loadCircuits()
  } catch (e) {
    ElMessage.error('保存失败')
  } finally {
    circuitSaving.value = false
  }
}

// 上传方法
const openUploadDialog = (item, type) => {
  currentUploadItem.value = item
  currentUploadType.value = type
  uploadFile.value = null
  uploadDialogVisible.value = true
}

const handleFileChange = (file) => { uploadFile.value = file.raw }

const uploadImage = async () => {
  if (!uploadFile.value) { ElMessage.warning('请选择图片'); return }
  uploading.value = true
  try {
    if (currentUploadType.value === 'emblem') {
      await uploadEmblemImage(currentUploadItem.value.recId, uploadFile.value)
      loadEmblems()
    } else {
      await uploadCircuitImage(currentUploadItem.value.recId, uploadFile.value)
      loadCircuits()
    }
    ElMessage.success('上传成功')
    uploadDialogVisible.value = false
  } catch (e) {
    ElMessage.error('上传失败')
  } finally {
    uploading.value = false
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
.main-content { margin-left: 130px; padding: 80px 40px 40px; min-height: 100vh; }
.admin-panel { background: rgba(10, 18, 30, 0.65); border: 1px solid rgba(0, 160, 255, 0.18); border-radius: 8px; padding: 25px; backdrop-filter: blur(10px); box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5); }
.admin-header { margin-bottom: 20px; }
.manage-select { width: 200px; }
.search-bar { display: flex; gap: 15px; margin-bottom: 20px; flex-wrap: wrap; }
.search-bar :deep(.el-input__wrapper) { background: rgba(0, 20, 40, 0.55); box-shadow: none; border: 1px solid rgba(0, 160, 255, 0.2); }
.search-bar :deep(.el-input__wrapper:hover) { border-color: rgba(0, 240, 255, 0.45); }
.search-bar :deep(.el-input__wrapper.is-focus) { border-color: #00f0ff; }
.search-bar :deep(.el-input__inner) { background: transparent; color: #e6f7ff; }
.emblem-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; }
.emblem-card { background: rgba(0, 20, 40, 0.45); border: 1px solid rgba(0, 160, 255, 0.15); border-radius: 8px; overflow: hidden; transition: all 0.25s ease; }
.emblem-card:hover { border-color: rgba(0, 240, 255, 0.35); box-shadow: 0 0 20px rgba(0, 160, 255, 0.12); }
.card-header { display: flex; justify-content: space-between; align-items: center; padding: 10px 15px; background: rgba(0, 30, 55, 0.35); border-bottom: 1px solid rgba(0, 160, 255, 0.12); }
.emblem-code { font-weight: bold; color: rgba(150, 190, 230, 0.8); font-size: 13px; }
.card-body { display: flex; padding: 15px; gap: 15px; }
.image-section { width: 80px; height: 80px; flex-shrink: 0; cursor: pointer; }
.emblem-image { width: 100%; height: 100%; object-fit: cover; border-radius: 6px; border: 1px solid rgba(0, 160, 255, 0.2); }
.image-placeholder { width: 100%; height: 100%; background: rgba(0, 20, 40, 0.4); border: 1px dashed rgba(0, 160, 255, 0.25); border-radius: 6px; display: flex; align-items: center; justify-content: center; font-size: 11px; color: rgba(150, 190, 230, 0.6); text-align: center; }
.image-placeholder:hover { border-color: rgba(0, 240, 255, 0.5); color: #00f0ff; }
.info-section { flex: 1; display: flex; flex-direction: column; gap: 6px; }
.emblem-name { font-size: 16px; font-weight: bold; color: #e6f7ff; }
.emblem-part { font-size: 12px; color: rgba(150, 190, 230, 0.7); }
.emblem-stats { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 5px; }
.emblem-stats span { font-size: 11px; color: rgba(200, 230, 255, 0.85); background: rgba(0, 60, 100, 0.35); padding: 2px 6px; border-radius: 3px; }
.emblem-stats .bt-attr { background: rgba(156, 39, 176, 0.25); color: #ce93d8; }
.upload-area { width: 100%; }

:deep(.el-dialog) { background: rgba(10, 18, 30, 0.95); border: 1px solid rgba(0, 160, 255, 0.25); border-radius: 8px; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.7), 0 0 40px rgba(0, 160, 255, 0.1); }
:deep(.el-dialog__title) { color: #e6f7ff; letter-spacing: 1px; }
:deep(.el-dialog__headerbtn .el-dialog__close) { color: rgba(150, 190, 230, 0.7); }
:deep(.el-dialog__headerbtn:hover .el-dialog__close) { color: #00f0ff; }
:deep(.el-dialog__body) { color: #e6f7ff; }
:deep(.el-form-item__label) { color: rgba(150, 190, 230, 0.8); }
:deep(.el-input__wrapper) { background: rgba(0, 20, 40, 0.55); box-shadow: none; border: 1px solid rgba(0, 160, 255, 0.2); }
:deep(.el-input__wrapper:hover) { border-color: rgba(0, 240, 255, 0.45); }
:deep(.el-input__wrapper.is-focus) { border-color: #00f0ff; }
:deep(.el-input__inner) { background: transparent; color: #e6f7ff; }
:deep(.el-divider__text) { background: rgba(10, 18, 30, 0.95); color: rgba(150, 190, 230, 0.8); }
:deep(.el-select-dropdown) { background: rgba(10, 18, 30, 0.98); border-color: rgba(0, 160, 255, 0.25); }
:deep(.el-select-dropdown__item) { color: #e6f7ff; }
:deep(.el-select-dropdown__item.hover) { background: rgba(0, 160, 255, 0.15); }
:deep(.el-select-dropdown__item.selected) { color: #00f0ff; }
</style>
