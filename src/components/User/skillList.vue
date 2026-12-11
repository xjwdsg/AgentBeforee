<template>
  <div class="skill-list-container">
    <!-- 装饰背景 -->
    <div class="grid-bg"></div>
    <div class="scan-line"></div>

    <!-- 顶部标题 -->
    <header class="list-header">
      <div class="header-inner">
        <div class="title-row">
          <div class="title-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
              <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
            </svg>
          </div>
          <div class="title-text">
            <h1>技能列表</h1>
            <p class="subtitle">管理你创建的所有 AI Skill · 支持查看、编辑与删除</p>
          </div>
        </div>
        <div class="header-actions">
          <button type="button" class="ghost-btn" :disabled="loading" @click="refresh">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/>
            </svg>
            刷新
          </button>
          <button type="button" class="primary-btn" @click="goCreate">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            新建技能
          </button>
        </div>
      </div>
    </header>

    <!-- 主体 -->
    <div class="list-body">
      <!-- 加载中 -->
      <div v-if="loading" class="list-state">
        <span class="spinner"></span>
        <span>正在加载技能列表...</span>
      </div>

      <!-- 错误 -->
      <div v-else-if="error" class="list-state error">
        <span class="state-icon">⚠️</span>
        <span>{{ error }}</span>
        <button type="button" class="retry-btn" @click="refresh">重试</button>
      </div>

      <!-- 空 -->
      <div v-else-if="tree.length === 0" class="list-state">
        <span class="state-icon">🗂️</span>
        <span>还没有技能，点击右上角「新建技能」创建第一个吧</span>
      </div>

      <!-- 目录树 -->
      <div v-else class="tree-panel">
        <div v-if="hasExpandable" class="tree-tip">📁 文件夹 / 🤖 技能：点击可展开/折叠，技能展开后可查看内部文件</div>
        <div v-else class="tree-tip">🤖 共 {{ totalSkillCount }} 个技能 · 创建技能时填写「上级文件夹」即可生成文件夹</div>
        <SkillTreeNode
          v-for="(n, i) in tree"
          :key="i"
          :node="n"
          :depth="0"
          @edit="onEdit"
          @delete="onDelete"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
/**
 * skillList.vue —— AI Skill 技能列表（目录树）
 * 后端契约：
 *   GET    /api/skills/tree   → 目录树（folder→skill→SKILL.md/分组文件夹→file，节点带 type/name/path）
 *   DELETE /api/skill/{name}?parentPath=  → 软删除
 * 鉴权：Header Authorization = localStorage.token
 */
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import request from '../../utils/request.js';
import { ElMessage, ElMessageBox } from 'element-plus';
import SkillTreeNode from './SkillTreeNode.vue';

const router = useRouter();
const loading = ref(false);
const error = ref('');
const tree = ref([]);

// 是否存在可展开节点（用户文件夹，或带内部文件的技能）
const hasExpandable = computed(() => {
  const walk = (nodes) =>
    (nodes || []).some(
      (n) =>
        n.type === 'folder' ||
        (n.type === 'skill' && (n.children || []).length > 0) ||
        (n.children && walk(n.children))
    );
  return walk(tree.value);
});
// 技能总数（叶子节点数）
const totalSkillCount = computed(() => {
  const walk = (nodes) =>
    (nodes || []).reduce(
      (sum, n) => sum + (n.type === 'skill' ? 1 : walk(n.children || [])),
      0
    );
  return walk(tree.value);
});

// 拉取目录树（后端树接口：GET /api/skills/tree）
const fetchList = async () => {
  loading.value = true;
  error.value = '';
  try {
    const res = await request.get('/api/skills/tree');
    if (res.data.code === 200) {
      tree.value = res.data.data || [];
    } else {
      error.value = res.data.message || '获取技能列表失败';
    }
  } catch (e) {
    if (e.response?.status === 401 || e.response?.data?.code === 401) return;
    error.value = '网络请求失败：' + (e.message || '请检查后端服务');
  } finally {
    loading.value = false;
  }
};
const refresh = fetchList;

// 由 node.path（skills/xxx/yyy/name）推导上级文件夹
const parentPathOf = (node) => {
  const rel = String(node.path || '').replace(/^skills\/?/, '');
  return rel.split('/').slice(0, -1).join('/');
};

// 跳转新建
const goCreate = () => router.push('/userhome/create-skill');

// 跳转编辑（带 name + parentPath 查询参数）
const onEdit = (node) => {
  router.push({
    path: '/userhome/create-skill',
    query: { name: node.name, parentPath: parentPathOf(node) }
  });
};

// 删除（二次确认 → DELETE）
const onDelete = async (node) => {
  try {
    await ElMessageBox.confirm(
      `确定删除技能「${node.name}」吗？删除后列表将不再展示，且不可恢复。`,
      '删除确认',
      {
        confirmButtonText: '删除',
        cancelButtonText: '取消',
        type: 'warning',
        customClass: 'skill-confirm-box'
      }
    );
  } catch {
    return; // 用户取消
  }
  const parentPath = parentPathOf(node);
  try {
    const res = await request.delete(`/api/skill/${encodeURIComponent(node.name)}`, {
      params: parentPath ? { parentPath } : {}
    });
    if (res.data.code === 200) {
      ElMessage.success(res.data.message || '删除成功');
      fetchList();
    } else {
      ElMessage.error(res.data.message || '删除失败');
    }
  } catch (e) {
    if (e.response?.status === 401 || e.response?.data?.code === 401) return;
    ElMessage.error('删除失败：' + (e.message || '请检查后端服务'));
  }
};

onMounted(fetchList);
</script>

<style scoped>
.skill-list-container {
  position: relative;
  height: 100%;
  width: 100%;
  background: radial-gradient(ellipse at 20% 0%, #0b1424 0%, #050a14 100%);
  border-radius: 16px;
  overflow-y: auto;
  overflow-x: hidden;
  border: 1px solid rgba(0, 255, 255, 0.12);
  box-shadow: 0 0 40px rgba(0, 255, 255, 0.06);
  z-index: 1;
}
.skill-list-container::-webkit-scrollbar { width: 6px; }
.skill-list-container::-webkit-scrollbar-thumb { background: rgba(0, 255, 255, 0.12); border-radius: 3px; }

.grid-bg {
  position: fixed;
  inset: 0;
  background-image:
    linear-gradient(rgba(0, 255, 255, 0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0, 255, 255, 0.03) 1px, transparent 1px);
  background-size: 40px 40px;
  pointer-events: none;
  z-index: 0;
}
.scan-line {
  position: fixed;
  top: -10%;
  left: 0;
  right: 0;
  height: 120px;
  background: linear-gradient(180deg, transparent, rgba(0, 255, 255, 0.04), transparent);
  animation: scan 8s linear infinite;
  pointer-events: none;
  z-index: 0;
}
@keyframes scan {
  from { transform: translateY(-20%); }
  to { transform: translateY(400%); }
}

/* 顶部 */
.list-header {
  position: relative;
  z-index: 2;
  padding: 20px 28px;
  border-bottom: 1px solid rgba(0, 255, 255, 0.1);
  background: linear-gradient(180deg, rgba(0, 30, 60, 0.45), rgba(6, 10, 24, 0.4));
  backdrop-filter: blur(8px);
}
.header-inner { max-width: 980px; margin: 0 auto; display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
.title-row { display: flex; align-items: center; gap: 14px; flex: 1; min-width: 260px; }
.title-icon {
  width: 48px;
  height: 48px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 13px;
  background: rgba(0, 255, 255, 0.08);
  border: 1px solid rgba(0, 255, 255, 0.3);
  color: #00ffff;
  box-shadow: 0 0 20px rgba(0, 255, 255, 0.2);
}
.title-icon svg { width: 26px; height: 26px; filter: drop-shadow(0 0 6px rgba(0, 255, 255, 0.5)); }
.title-text h1 {
  margin: 0;
  font-size: 22px;
  font-weight: 800;
  letter-spacing: 2px;
  color: #e6f2ff;
  text-shadow: 0 0 18px rgba(0, 255, 255, 0.25);
}
.subtitle { margin: 5px 0 0; font-size: 12px; color: rgba(0, 255, 255, 0.5); letter-spacing: 1px; }
.header-actions { display: flex; gap: 10px; flex-wrap: wrap; }

/* 按钮 */
.ghost-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  background: rgba(0, 20, 40, 0.4);
  border: 1px solid rgba(0, 255, 255, 0.22);
  color: rgba(180, 200, 230, 0.85);
  border-radius: 9px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.3s;
}
.ghost-btn svg { width: 14px; height: 14px; }
.ghost-btn:hover:not(:disabled) { border-color: rgba(0, 255, 255, 0.5); color: #00ffff; box-shadow: 0 0 14px rgba(0, 255, 255, 0.15); }
.ghost-btn:disabled { opacity: 0.5; cursor: not-allowed; }

.primary-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 8px 20px;
  background: linear-gradient(135deg, rgba(0, 255, 255, 0.22), rgba(0, 150, 200, 0.22));
  border: 1px solid rgba(0, 255, 255, 0.5);
  color: #00ffff;
  border-radius: 9px;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  text-shadow: 0 0 8px rgba(0, 255, 255, 0.35);
  transition: all 0.3s;
}
.primary-btn svg { width: 14px; height: 14px; }
.primary-btn:hover { box-shadow: 0 0 24px rgba(0, 255, 255, 0.35); transform: translateY(-1px); }

/* 主体 */
.list-body {
  position: relative;
  z-index: 2;
  max-width: 980px;
  margin: 0 auto;
  padding: 22px 28px 40px;
}

.list-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 60px 20px;
  color: rgba(0, 255, 255, 0.45);
  font-size: 14px;
  text-align: center;
}
.list-state.error { color: #ff8a8a; }
.state-icon { font-size: 34px; }
.spinner {
  width: 20px;
  height: 20px;
  border: 2px solid rgba(0, 255, 255, 0.25);
  border-top-color: #00ffff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
.retry-btn {
  padding: 6px 18px;
  background: rgba(0, 255, 255, 0.08);
  border: 1px solid rgba(0, 255, 255, 0.35);
  color: #00ffff;
  border-radius: 8px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.25s;
}
.retry-btn:hover { background: rgba(0, 255, 255, 0.16); }

/* 目录树面板 */
.tree-panel {
  background: rgba(8, 16, 32, 0.72);
  border: 1px solid rgba(0, 255, 255, 0.12);
  border-radius: 16px;
  padding: 16px 18px;
  backdrop-filter: blur(8px);
}
.tree-tip {
  margin: 0 0 12px;
  font-size: 12px;
  color: rgba(0, 255, 255, 0.35);
}

@media (max-width: 760px) {
  .list-header, .list-body { padding-left: 18px; padding-right: 18px; }
  .header-inner { flex-direction: column; align-items: flex-start; }
  .header-actions { width: 100%; }
  .ghost-btn, .primary-btn { flex: 1; justify-content: center; }
}
</style>

<style>
/* ElMessageBox 深色适配（teleport 到 body，需非 scoped） */
.skill-confirm-box.el-message-box {
  background: rgba(8, 16, 32, 0.98);
  border: 1px solid rgba(0, 255, 255, 0.25);
  border-radius: 14px;
  box-shadow: 0 0 40px rgba(0, 255, 255, 0.12);
}
.skill-confirm-box .el-message-box__title { color: #ff8a8a; }
.skill-confirm-box .el-message-box__message { color: #dbe9f8; }
.skill-confirm-box .el-message-box__content { background: transparent; }
.skill-confirm-box .el-message-box__btns .el-button {
  --el-button-bg-color: rgba(0, 255, 255, 0.08);
  --el-button-border-color: rgba(0, 255, 255, 0.3);
  --el-button-text-color: #00ffff;
  --el-button-hover-bg-color: rgba(0, 255, 255, 0.16);
  --el-button-hover-border-color: #00ffff;
  --el-button-hover-text-color: #00ffff;
  border-radius: 8px;
}
.skill-confirm-box .el-message-box__btns .el-button--primary {
  --el-button-bg-color: rgba(255, 80, 80, 0.2);
  --el-button-border-color: rgba(255, 120, 120, 0.5);
  --el-button-text-color: #ff8a8a;
  --el-button-hover-bg-color: rgba(255, 80, 80, 0.3);
  --el-button-hover-border-color: #ff6666;
  --el-button-hover-text-color: #ff6666;
}
.el-overlay:has(.skill-confirm-box) {
  background: rgba(2, 6, 16, 0.72);
  backdrop-filter: blur(3px);
}
</style>
