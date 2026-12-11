<template>
  <div class="doc-container">
    <!-- 左侧文档列表与上传 -->
    <div class="sidebar">
      <div class="sidebar-header">
        <h3>知识库文档</h3>
        <!-- 切割方式选择 -->
        <div class="split-type-row">
          <span class="split-type-label">切割方式</span>
          <el-select
            v-model="splitType"
            size="small"
            class="split-type-select"
            popper-class="split-select-popper"
            placeholder="请选择切割方式"
          >
            <el-option
              v-for="item in splitTypes"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            >
              <div class="split-option">
                <span class="split-option-label">{{ item.label }}</span>
                <span class="split-option-desc">{{ item.desc }}</span>
              </div>
            </el-option>
          </el-select>
        </div>
        <el-upload
          class="upload-area"
          drag
          :action="uploadUrl"
          :headers="headers"
          :data="uploadData"
          :on-success="handleUploadSuccess"
          :on-error="handleUploadError"
          :show-file-list="false"
          accept=".txt,.pdf,.md,.doc,.docx"
        >
          <div class="el-upload__text">
             点击或者拖拽上传<br>
             (支持 txt/pdf/md/doc/docx 格式)
          </div>
        </el-upload>
      </div>

      <div class="doc-list" v-loading="loadingDocs">
        <div 
          v-for="doc in documentList" 
          :key="doc.documentId" 
          :class="['doc-item', { active: currentDocId === doc.documentId }]"
          @click="selectDocument(doc)"
        >
          <div class="doc-info">
            <span class="doc-name">{{ extractDisplayName(doc.fileName) }}</span>
          </div>
          <el-button 
            type="danger" 
            link 
            size="small" 
            @click.stop="deleteDocument(doc)"
          >
            删除
          </el-button>
        </div>
        <el-empty v-if="documentList.length === 0" description="暂无文档" :image-size="60" />
      </div>
    </div>

    <!-- 右侧切片展示 -->
    <div class="main-content">
      <div v-if="currentDocId" class="chunks-wrapper">
        <div class="content-header">
          <div class="header-left">
            <div class="doc-icon-badge">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
            </div>
            <div class="header-info">
              <h2>{{ currentDocName }}</h2>
              <span class="header-sub">文档切片预览</span>
            </div>
          </div>
          <div class="header-right">
            <div class="stats">
              <span class="stat-item">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>
                {{ chunkList.length }} 个切片
              </span>
              <span class="stat-item">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/></svg>
                {{ totalChars }} 字符
              </span>
            </div>
            <el-button type="primary" size="small" @click="refreshChunks" class="refresh-btn">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
              刷新
            </el-button>
          </div>
        </div>

        <div class="chunks-list" v-loading="loadingChunks">
          <el-card 
            v-for="(chunk, index) in chunkList" 
            :key="index" 
            class="chunk-card" 
            shadow="hover"
          >
            <template #header>
              <div class="chunk-header">
                <span class="chunk-idx">#{{ index + 1 }}</span>
                <span class="chunk-len">{{ chunk.length || 0 }} 字符</span>
              </div>
            </template>
            <div class="chunk-body">
              {{ chunk}}
            </div>
          </el-card>
          <el-empty v-if="!loadingChunks && chunkList.length === 0" description="该文档暂无切片数据" />
        </div>
      </div>
      <div v-else class="placeholder-state">
        <div class="placeholder-inner">
          <div class="placeholder-icon">
            <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="18" y="8" width="44" height="56" rx="4" stroke="#c4c8d4" stroke-width="2" fill="none"/>
              <line x1="26" y1="24" x2="54" y2="24" stroke="#dde0e6" stroke-width="2" stroke-linecap="round"/>
              <line x1="26" y1="34" x2="46" y2="34" stroke="#dde0e6" stroke-width="2" stroke-linecap="round"/>
              <line x1="26" y1="44" x2="50" y2="44" stroke="#dde0e6" stroke-width="2" stroke-linecap="round"/>
              <circle cx="54" cy="58" r="16" fill="#fff" stroke="#667eea" stroke-width="1.5"/>
              <polyline points="48 58 52 62 60 54" stroke="#667eea" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <h3>选择文档查看切片</h3>
          <p>点击左侧文档列表中的任一文档，<br/>即可在此查看该文档的切片预览内容</p>
          <div class="placeholder-tips">
            <span class="tip">📂 支持 txt / pdf / md / doc / docx</span>
            <span class="tip">🔍 拖拽或点击上传区域添加文档</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import request, { API_BASE_URL } from '../../utils/request.js';
import { ElMessage, ElMessageBox } from 'element-plus';

const uploadUrl = `${API_BASE_URL}/upload`;

// 状态定义
const documentList = ref([]);
const chunkList = ref([]);
const currentDocId = ref(null);
const currentDocName = ref('');
const loadingDocs = ref(false);
const loadingChunks = ref(false);

const totalChars = computed(() => {
  return chunkList.value.reduce((sum, chunk) => sum + (chunk.length || 0), 0);
});
// Header 用于鉴权
const headers = computed(() => ({
  'authorization': localStorage.getItem('token')
}));

// ===== 切割方式 =====
// 选项值对应后端 @RequestParam("splitType") Integer splitType，映射如下：
// 1=按句切分 2=按段切分 3=递归切分 4=大模型切分
const splitTypes = [
  { value: 1, label: '按句切分', desc: '适合短文本、问答条目、客服话术等' },
  { value: 2, label: '按段切分', desc: '适合段落结构清晰的报告、论文等' },
  { value: 3, label: '递归切分', desc: '适合长文、混合内容，通用场景推荐' },
  { value: 4, label: '大模型切分', desc: '适合语义复杂、需精准切块的文档' }
];
const splitType = ref(1);
// 上传时随 file 一起提交的附加字段（splitType）
const uploadData = computed(() => ({
  splitType: splitType.value
}));

// 获取文档列表
const fetchDocuments = async () => {
  loadingDocs.value = true;
  try {
    const res = await request.get('/document');
    if (res.data.code === 200) {
      console.log('文档列表:', res.data.data);
      documentList.value = res.data.data;
    }
  } catch (err) {
    ElMessage.error('获取文档列表失败');
  } finally {
    loadingDocs.value = false;
  }
};
// 上传成功回调
const handleUploadSuccess = (response) => {
  if (response.code === 200) {
    ElMessage.success('上传成功，后台处理中...');
    fetchDocuments();
  } else {
    ElMessage.error(response.message || '上传失败');
  }
};

// 上传失败回调
const handleUploadError = () => {
  ElMessage.error('网络错误，上传失败');
};

// 提取第一个下划线后的文件名用于显示
const extractDisplayName = (name) => {
  if (!name) return '';
  const index = name.indexOf('_');
  return index >= 0 ? name.slice(index + 1) : name;
};

// 选择文档
const selectDocument = (doc) => {
  currentDocId.value = doc.documentId;
  currentDocName.value = extractDisplayName(doc.fileName || doc.filename);
  fetchChunks(doc.documentId);
};

// 获取切片数据
const fetchChunks = async (docId) => {
  loadingChunks.value = true;
  chunkList.value = [];
  try {
    const res = await request.get(`/chunks`, {
      params: { documentId: docId }
    });
    if (res.data.code === 200) {
      chunkList.value = res.data.data;
    } else {
      ElMessage.warning('获取切片数据失败');
    }
  } catch (err) {
    ElMessage.error('获取切片数据失败');
  } finally {
    loadingChunks.value = false;
  }
};

// 刷新当前切片
const refreshChunks = () => {
  if (currentDocId.value) {
    fetchChunks(currentDocId.value);
  }
};

// 删除文档
// 后端接口：DELETE /document/delete?documentId=（用户身份由 token 识别）
const deleteDocument = (doc) => {
  ElMessageBox.confirm('确定要删除该文档及其切片数据吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const documentId = doc.documentId;
      const res = await request.delete(`/document/delete`, {
        params: { documentId }
      });
      if (res.data.code === 200) {
        ElMessage.success('删除成功');
        if (currentDocId.value === documentId) {
          currentDocId.value = null;
          chunkList.value = [];
        }
        fetchDocuments();
      } else {
        ElMessage.error(res.data.message || '删除失败');
      }
    } catch (err) {
      ElMessage.error('删除失败');
    }
  });
};

// 工具函数：格式化时间
const formatDate = (str) => {
  if (!str) return '';
  const date = new Date(str);
  return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
};

onMounted(() => {
  fetchDocuments();
});
</script>

<style scoped>
.doc-container {
  display: flex;
  height: 100%;
  background: radial-gradient(ellipse at center, #0a0f1e 0%, #050a14 100%);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 0 40px rgba(0, 255, 255, 0.06);
  border: 1px solid rgba(0, 255, 255, 0.12);
}

/* ========== 左侧边栏 ========== */
.sidebar {
  width: 320px;
  background: rgba(6, 10, 24, 0.95);
  backdrop-filter: blur(10px);
  color: #e0e0ec;
  display: flex;
  flex-direction: column;
  border-right: 1px solid rgba(0, 255, 255, 0.08);
}

.sidebar-header {
  padding: 24px 20px;
  border-bottom: 1px solid rgba(0, 255, 255, 0.08);
  background: linear-gradient(180deg, rgba(0, 30, 60, 0.5) 0%, rgba(6, 10, 24, 0.95) 100%);
}

.sidebar-header h3 {
  margin: 0 0 16px 0;
  color: #00ffff;
  font-size: 17px;
  font-weight: 700;
  letter-spacing: 2px;
  display: flex;
  align-items: center;
  gap: 8px;
  text-shadow: 0 0 8px rgba(0, 255, 255, 0.3);
}

.sidebar-header h3::before {
  content: '';
  display: inline-block;
  width: 4px;
  height: 18px;
  background: #00ffff;
  border-radius: 2px;
  box-shadow: 0 0 8px rgba(0, 255, 255, 0.5);
}

.split-type-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}

.split-type-label {
  font-size: 13px;
  color: rgba(0, 255, 255, 0.7);
  letter-spacing: 1px;
  white-space: nowrap;
  text-shadow: 0 0 6px rgba(0, 255, 255, 0.2);
}

.split-type-select {
  flex: 1;
}

.split-type-select :deep(.el-select__wrapper) {
  background: rgba(0, 20, 40, 0.5);
  border: 1px solid rgba(0, 255, 255, 0.2);
  border-radius: 8px;
  box-shadow: none;
  color: #c8ddf0;
  transition: all 0.3s;
}

.split-type-select :deep(.el-select__wrapper:hover) {
  border-color: rgba(0, 255, 255, 0.45);
}

.split-type-select :deep(.el-select__placeholder) {
  color: rgba(0, 255, 255, 0.3);
}

.split-type-select :deep(.el-select__selected-item) {
  color: #00ffff;
}

.upload-area :deep(.el-upload-dragger) {
  padding: 24px 16px;
  height: auto;
  border: 2px dashed rgba(0, 255, 255, 0.2);
  border-radius: 10px;
  background: rgba(0, 255, 255, 0.03);
  transition: all 0.3s;
}

.upload-area :deep(.el-upload-dragger:hover) {
  border-color: #00ffff;
  background: rgba(0, 255, 255, 0.08);
  box-shadow: 0 0 15px rgba(0, 255, 255, 0.1);
}

.upload-area :deep(.el-upload__text) {
  color: rgba(180, 200, 230, 0.5);
  font-size: 13px;
  line-height: 1.8;
}

.doc-list {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
}

.doc-list::-webkit-scrollbar {
  width: 5px;
}

.doc-list::-webkit-scrollbar-thumb {
  background: rgba(0, 255, 255, 0.12);
  border-radius: 3px;
}

.doc-list::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.2);
}

.doc-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 14px;
  margin-bottom: 6px;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.25s;
  border: 1px solid transparent;
  background: rgba(0, 20, 40, 0.3);
}

.doc-item:hover {
  background: rgba(0, 255, 255, 0.06);
  border-color: rgba(0, 255, 255, 0.15);
  transform: translateX(3px);
}

.doc-item.active {
  background: rgba(0, 255, 255, 0.08);
  border-color: rgba(0, 255, 255, 0.25);
  box-shadow: 0 0 15px rgba(0, 255, 255, 0.08);
}

.doc-info {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  flex: 1;
}

.doc-name {
  font-size: 14px;
  color: rgba(200, 220, 240, 0.8);
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.doc-name::before {
  content: '📄 ';
  font-size: 13px;
}

.doc-date {
  font-size: 12px;
  color: rgba(0, 255, 255, 0.3);
  margin-top: 4px;
}

/* ========== 右侧主内容 ========== */
.main-content {
  flex: 1;
  background: rgba(6, 14, 30, 0.5);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.content-header {
  padding: 18px 28px;
  border-bottom: 1px solid rgba(0, 255, 255, 0.08);
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: rgba(6, 12, 28, 0.5);
  backdrop-filter: blur(8px);
  flex-wrap: wrap;
  gap: 12px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 14px;
}

.doc-icon-badge {
  width: 42px;
  height: 42px;
  background: rgba(0, 255, 255, 0.08);
  border: 1px solid rgba(0, 255, 255, 0.15);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #00ffff;
  flex-shrink: 0;
}

.doc-icon-badge svg {
  width: 22px;
  height: 22px;
}

.header-info h2 {
  margin: 0;
  font-size: 17px;
  font-weight: 700;
  color: #00ffff;
  letter-spacing: 1px;
  line-height: 1.2;
  text-shadow: 0 0 8px rgba(0, 255, 255, 0.3);
}

.header-sub {
  font-size: 12px;
  color: rgba(0, 255, 255, 0.35);
  letter-spacing: 1px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stats {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 13px;
  color: rgba(0, 255, 255, 0.5);
  background: rgba(0, 20, 40, 0.4);
  border: 1px solid rgba(0, 255, 255, 0.1);
  padding: 5px 12px;
  border-radius: 18px;
}

.stat-item svg {
  width: 15px;
  height: 15px;
  color: #00ffff;
}

.refresh-btn {
  display: flex;
  align-items: center;
  gap: 5px;
}

.refresh-btn svg {
  width: 15px;
  height: 15px;
}

.chunks-wrapper {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.chunks-list {
  flex: 1;
  overflow-y: auto;
  padding: 24px 28px;
  background: transparent;
}

.chunks-list::-webkit-scrollbar {
  width: 5px;
}

.chunks-list::-webkit-scrollbar-thumb {
  background: rgba(0, 255, 255, 0.1);
  border-radius: 3px;
}

.chunks-list::-webkit-scrollbar-track {
  background: transparent;
}

.chunk-card {
  margin-bottom: 16px;
  border: 1px solid rgba(0, 255, 255, 0.1);
  border-radius: 12px;
  background: rgba(0, 20, 40, 0.3) !important;
  transition: all 0.3s;
}

.chunk-card:hover {
  transform: translateY(-2px);
  border-color: rgba(0, 255, 255, 0.25);
  box-shadow: 0 0 25px rgba(0, 255, 255, 0.08);
}

.chunk-card :deep(.el-card__header) {
  background: rgba(0, 30, 50, 0.4);
  border-bottom: 1px solid rgba(0, 255, 255, 0.08);
  padding: 14px 20px;
  border-radius: 12px 12px 0 0;
}

.chunk-card :deep(.el-card__body) {
  padding: 18px 20px;
  background: rgba(0, 15, 35, 0.3);
}

.chunk-header {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: #9090a0;
}

.chunk-idx {
  font-weight: 700;
  color: #00ffff;
  background: rgba(0, 255, 255, 0.08);
  padding: 3px 10px;
  border-radius: 12px;
  font-size: 12px;
  border: 1px solid rgba(0, 255, 255, 0.15);
}

.chunk-len {
  color: rgba(0, 255, 255, 0.35);
  font-size: 12px;
}

.chunk-body {
  font-size: 14px;
  line-height: 1.8;
  white-space: pre-wrap;
  color: rgba(180, 210, 240, 0.8);
  font-family: "SF Mono", "Fira Code", "Consolas", monospace;
  background: rgba(0, 10, 25, 0.6);
  border: 1px solid rgba(0, 255, 255, 0.08);
  padding: 12px;
  border-radius: 8px;
  max-height: 200px;
  overflow-y: auto;
}

.chunk-body::-webkit-scrollbar {
  width: 4px;
}

.chunk-body::-webkit-scrollbar-thumb {
  background: rgba(0, 255, 255, 0.15);
  border-radius: 2px;
}

/* ========== 按钮微调 ========== */
:deep(.el-button--primary) {
  background: rgba(0, 255, 255, 0.15) !important;
  border: 1px solid rgba(0, 255, 255, 0.3) !important;
  border-radius: 8px !important;
  color: #00ffff !important;
  transition: all 0.3s;
}

:deep(.el-button--primary:hover) {
  background: rgba(0, 255, 255, 0.25) !important;
  box-shadow: 0 0 20px rgba(0, 255, 255, 0.25);
  transform: translateY(-1px);
}

:deep(.el-button--danger.is-link) {
  color: rgba(255, 120, 120, 0.6) !important;
  font-size: 12px;
}

:deep(.el-button--danger.is-link:hover) {
  color: #ff5555 !important;
}

/* ========== 空状态引导 ========== */
.placeholder-state {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  background: rgba(6, 14, 30, 0.5);
}

.placeholder-inner {
  text-align: center;
  padding: 40px;
  animation: fadeInUp 0.4s ease-out;
}

@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}

.placeholder-icon {
  width: 100px;
  height: 100px;
  margin: 0 auto 24px;
  filter: drop-shadow(0 0 20px rgba(0, 255, 255, 0.2));
}

.placeholder-icon svg {
  width: 100%;
  height: 100%;
}

.placeholder-inner h3 {
  margin: 0 0 8px 0;
  font-size: 18px;
  font-weight: 600;
  color: #00ffff;
  letter-spacing: 2px;
  text-shadow: 0 0 10px rgba(0, 255, 255, 0.3);
}

.placeholder-inner p {
  margin: 0 0 24px 0;
  font-size: 14px;
  color: rgba(0, 255, 255, 0.35);
  line-height: 1.7;
}

.placeholder-tips {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.tip {
  display: inline-block;
  font-size: 12px;
  color: rgba(0, 255, 255, 0.4);
  background: rgba(0, 20, 40, 0.4);
  border: 1px solid rgba(0, 255, 255, 0.1);
  padding: 6px 14px;
  border-radius: 16px;
}

/* ========== Element Plus 空组件覆盖 ========== */
:deep(.el-empty__description) {
  color: rgba(0, 255, 255, 0.3) !important;
}
</style>

<!--
  切割方式下拉选项提示样式：
  el-select 下拉面板默认渲染在 body 下（teleport），scoped 样式无法生效，
  因此这里使用非 scoped 样式，并通过 popper-class="split-select-popper" 限定作用域。
  选中框仍保持原样式（只显示 label），仅下拉展开时多显示一行提示文字。
-->
<style>
.split-select-popper .el-select-dropdown__item {
  height: auto;
  padding: 9px 14px;
  line-height: 1.4;
}

.split-select-popper .split-option {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.split-select-popper .split-option-label {
  font-size: 13px;
  color: var(--el-text-color-regular, #606266);
  line-height: 1.4;
}

.split-select-popper .split-option-desc {
  font-size: 11px;
  color: var(--el-text-color-secondary, #909399);
  line-height: 1.4;
}

.split-select-popper .el-select-dropdown__item.is-selected .split-option-label,
.split-select-popper .el-select-dropdown__item:hover .split-option-label {
  color: var(--el-color-primary, #409eff);
  font-weight: 500;
}

.split-select-popper .el-select-dropdown__item.is-selected .split-option-desc,
.split-select-popper .el-select-dropdown__item:hover .split-option-desc {
  color: var(--el-color-primary, #409eff);
  opacity: 0.75;
}
</style>
