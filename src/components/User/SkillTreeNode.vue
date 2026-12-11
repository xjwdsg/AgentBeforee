<template>
  <div class="tn-wrap">
    <!-- 文件夹节点：点击展开/折叠（用户文件夹或技能内分组文件夹） -->
    <div v-if="node.type === 'folder'" class="tn-row tn-folder" :style="rowStyle" @click="toggle">
      <span class="tn-arrow">{{ hasChildren ? (expanded ? '▾' : '▸') : '' }}</span>
      <span class="tn-icon">{{ iconFor(node) }}</span>
      <span class="tn-name">{{ node.name }}</span>
      <span class="tn-count">{{ (node.children || []).length }} 项</span>
    </div>

    <!-- 技能节点：点击展开/折叠内部文件结构 -->
    <div v-else-if="node.type === 'skill'" class="tn-row tn-skill" :style="rowStyle" @click="toggle">
      <span class="tn-arrow">{{ hasChildren ? (expanded ? '▾' : '▸') : '' }}</span>
      <span class="tn-skill-icon">🤖</span>
      <div class="tn-info">
        <div class="tn-skill-head">
          <span class="tn-name">{{ node.name }}</span>
          <span class="tn-updated">{{ node.updatedAt || '' }}</span>
        </div>
        <div class="tn-desc">{{ node.description || '暂无描述' }}</div>
        <div class="tn-tags">
          <span class="tn-tag">📄 {{ node.refCount ?? 0 }} 参考</span>
          <span class="tn-tag">🖼️ {{ node.assetCount ?? 0 }} 资产</span>
          <span class="tn-tag">⚙️ {{ node.scriptCount ?? 0 }} 脚本</span>
        </div>
      </div>
      <div class="tn-actions">
        <button type="button" class="tn-btn edit" title="编辑该技能" @click.stop="goEdit">编辑</button>
        <button type="button" class="tn-btn del" title="删除该技能" @click.stop="doDelete">删除</button>
      </div>
    </div>

    <!-- 文件叶子节点（SKILL.md / 分组内文件）：仅展示文件名，不支持展开内容 -->
    <div v-else class="tn-row tn-file" :style="rowStyle">
      <span class="tn-arrow-placeholder"></span>
      <span class="tn-icon">{{ iconFor(node) }}</span>
      <span class="tn-name tn-file-name">{{ node.name }}</span>
    </div>

    <!-- 子节点递归渲染（folder / skill 展开时） -->
    <template v-if="hasChildren && expanded">
      <SkillTreeNode
        v-for="(c, i) in node.children"
        :key="i"
        :node="c"
        :depth="depth + 1"
        @edit="emit('edit', $event)"
        @delete="emit('delete', $event)"
      />
    </template>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';

defineOptions({ name: 'SkillTreeNode' });

const props = defineProps({
  node: { type: Object, required: true },
  depth: { type: Number, default: 0 }
});
const emit = defineEmits(['edit', 'delete']);

// 技能节点默认折叠（点击展开看内部文件），文件夹默认展开
const expanded = ref(props.node.type !== 'skill');
const hasChildren = computed(() => (props.node.children || []).length > 0);
const rowStyle = { paddingLeft: 14 + props.depth * 24 + 'px' };

// 展开/折叠（folder 与 skill；空节点不响应）
const toggle = () => {
  if (hasChildren.value) expanded.value = !expanded.value;
};

// 节点图标：按类型与名称区分
const iconFor = (n) => {
  if (n.type === 'skill') return '🤖';
  if (n.type === 'file') return n.name === 'SKILL.md' ? '⚡' : '📄';
  const nm = String(n.name || '').toLowerCase();
  if (nm === 'references') return '📄';
  if (nm === 'assets') return '🖼️';
  if (nm === 'scripts') return '⚙️';
  return '📁';
};

const goEdit = () => emit('edit', props.node);
const doDelete = () => emit('delete', props.node);
</script>

<style scoped>
.tn-wrap { display: flex; flex-direction: column; }

.tn-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px 8px 0;
  border-radius: 10px;
  transition: background 0.2s;
  min-height: 30px;
}

/* 文件夹行 */
.tn-folder {
  cursor: pointer;
  font-weight: 700;
  color: #00ffff;
}
.tn-folder:hover { background: rgba(0, 255, 255, 0.06); }
.tn-arrow {
  flex-shrink: 0;
  width: 16px;
  color: rgba(0, 255, 255, 0.6);
}
.tn-icon { flex-shrink: 0; font-size: 15px; }
.tn-count {
  margin-left: auto;
  font-size: 11px;
  font-weight: 400;
  color: rgba(0, 255, 255, 0.35);
}

/* 技能行 */
.tn-skill {
  align-items: flex-start;
  padding-top: 10px;
  padding-bottom: 10px;
  border: 1px solid rgba(0, 255, 255, 0.1);
  background: rgba(2, 10, 22, 0.5);
  margin: 4px 0;
  cursor: pointer;
}
.tn-skill:hover { border-color: rgba(0, 255, 255, 0.3); background: rgba(2, 12, 26, 0.7); }
.tn-arrow-placeholder { flex-shrink: 0; width: 16px; }
.tn-skill-icon { flex-shrink: 0; font-size: 18px; margin-top: 2px; }

/* 文件叶子行 */
.tn-file {
  padding-top: 6px;
  padding-bottom: 6px;
  color: rgba(180, 200, 230, 0.72);
  border-left: 1px dashed rgba(0, 255, 255, 0.15);
  margin: 2px 0 2px 14px;
  cursor: default;
}
.tn-file:hover { background: rgba(0, 255, 255, 0.04); }
.tn-file-name {
  font-size: 12.5px;
  font-family: 'Consolas', 'Courier New', monospace;
}

.tn-info { flex: 1; min-width: 0; }
.tn-skill-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.tn-skill .tn-name { font-size: 14px; font-weight: 700; color: #dbe9f8; }
.tn-updated { flex-shrink: 0; font-size: 11px; color: rgba(0, 255, 255, 0.35); }
.tn-desc {
  margin-top: 3px;
  font-size: 12px;
  color: rgba(180, 200, 230, 0.55);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.tn-tags { display: flex; gap: 8px; margin-top: 6px; flex-wrap: wrap; }
.tn-tag {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 999px;
  color: rgba(0, 255, 255, 0.6);
  background: rgba(0, 255, 255, 0.05);
  border: 1px solid rgba(0, 255, 255, 0.15);
}

.tn-actions {
  flex-shrink: 0;
  display: flex;
  gap: 6px;
  margin-left: 8px;
}
.tn-btn {
  padding: 5px 14px;
  font-size: 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.25s;
}
.tn-btn.edit {
  background: rgba(0, 255, 255, 0.08);
  border: 1px solid rgba(0, 255, 255, 0.3);
  color: #00ffff;
}
.tn-btn.edit:hover { background: rgba(0, 255, 255, 0.16); box-shadow: 0 0 10px rgba(0, 255, 255, 0.2); }
.tn-btn.del {
  background: rgba(255, 80, 80, 0.08);
  border: 1px solid rgba(255, 120, 120, 0.3);
  color: #ff8a8a;
}
.tn-btn.del:hover { background: rgba(255, 80, 80, 0.2); border-color: #ff6666; color: #ff6666; }

@media (max-width: 760px) {
  .tn-row { flex-wrap: wrap; }
  .tn-actions { width: 100%; justify-content: flex-end; }
}
</style>
