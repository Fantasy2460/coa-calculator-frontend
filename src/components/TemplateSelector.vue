<template>
  <div class="template-bar">
    <el-select 
      v-model="selectedId" 
      placeholder="选择模板" 
      size="small"
      clearable
      @change="handleChange"
      class="template-select"
    >
      <el-option
        v-for="tpl in templateList"
        :key="tpl.id"
        :label="tpl.templateName"
        :value="tpl.id"
      >
        <span style="float: left">{{ tpl.templateName }}</span>
        <span 
          style="float: right; color: #f56c6c; cursor: pointer; margin-left: 10px;"
          @click.stop="handleDelete(tpl.id, tpl.templateName)"
        >×</span>
      </el-option>
    </el-select>
    <el-button type="primary" size="small" @click="openSaveDialog">保存</el-button>
    <el-button type="warning" size="small" @click="handleUpdate" :disabled="!selectedId">更新</el-button>
  </div>

  <!-- 保存模板弹窗 -->
  <el-dialog v-model="dialogVisible" title="保存属性模板" width="400px">
    <el-form>
      <el-form-item label="模板名称">
        <el-input v-model="newName" placeholder="请输入模板名称" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" @click="handleSave">保存</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getTemplateList, saveTemplate, updateTemplate, deleteTemplate } from '../api'

const props = defineProps({
  // 获取当前属性数据的函数，用于保存/更新模板
  getAttrsData: { type: Function, required: true },
  // 应用模板数据的函数
  applyTemplate: { type: Function, required: true }
})

const emit = defineEmits(['loaded'])

const templateList = ref([])
const selectedId = ref(null)
const dialogVisible = ref(false)
const newName = ref('')

// 加载模板列表
const loadList = async () => {
  try {
    const res = await getTemplateList()
    templateList.value = res.data || []
    emit('loaded', templateList.value)
  } catch (e) {
    console.error('获取模板列表失败', e)
  }
}

// 选择模板
const handleChange = (id) => {
  if (!id) return
  const tpl = templateList.value.find(t => t.id === id)
  if (tpl) {
    props.applyTemplate(tpl)
    ElMessage.success(`已加载模板: ${tpl.templateName}`)
  }
}

// 打开保存弹窗
const openSaveDialog = () => {
  newName.value = ''
  dialogVisible.value = true
}

// 保存模板
const handleSave = async () => {
  if (!newName.value.trim()) {
    ElMessage.warning('请输入模板名称')
    return
  }
  try {
    const data = { templateName: newName.value.trim(), ...props.getAttrsData() }
    await saveTemplate(data)
    ElMessage.success('模板保存成功')
    dialogVisible.value = false
    loadList()
  } catch (e) {
    ElMessage.error('保存模板失败')
  }
}

// 更新当前模板
const handleUpdate = async () => {
  if (!selectedId.value) {
    ElMessage.warning('请先选择一个模板')
    return
  }
  try {
    const data = { id: selectedId.value, ...props.getAttrsData() }
    await updateTemplate(data)
    ElMessage.success('模板更新成功')
    loadList()
  } catch (e) {
    ElMessage.error('更新模板失败')
  }
}

// 删除模板
const handleDelete = async (id, name) => {
  try {
    await ElMessageBox.confirm(`确定删除模板 "${name}" 吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteTemplate(id)
    ElMessage.success('删除成功')
    if (selectedId.value === id) selectedId.value = null
    loadList()
  } catch (e) {
    if (e !== 'cancel') ElMessage.error('删除失败')
  }
}

onMounted(() => loadList())

// 暴露方法供父组件调用
defineExpose({ loadList, selectedId })
</script>

<style scoped>
.template-bar {
  display: flex;
  gap: 6px;
  margin-bottom: 12px;
}
.template-select {
  flex: 1;
}
.template-select :deep(.el-input__wrapper) {
  background: #1a1a2e !important;
  box-shadow: none !important;
  border: 1px solid #4a4a6a;
}
.template-select :deep(.el-input__inner) {
  color: #fff !important;
}
.template-select :deep(.el-select__placeholder) {
  color: #888 !important;
}
</style>
