<template>
  <div class="creator-container">
    <!-- 装饰背景 -->
    <div class="grid-bg"></div>
    <div class="scan-line"></div>

    <!-- ===================== 顶部：标题 + 三级结构说明 ===================== -->
    <header class="creator-header">
      <div class="header-inner">
        <div class="title-row">
          <div class="title-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
            </svg>
          </div>
          <div class="title-text">
            <h1>AI Skill 在线创建器</h1>
            <p class="subtitle">{{ isEdit ? '编辑技能 · 修改保存后将覆盖原目录内容' : '基于「渐进式暴露」三级结构，在线组装你的专属智能技能' }}</p>
          </div>
        </div>

        <!-- 三级结构说明 -->
        <div class="level-guide">
          <div class="guide-item lv1">
            <span class="guide-badge">L1</span>
            <div class="guide-info">
              <span class="guide-name">元数据层</span>
              <span class="guide-desc">名称与描述 · 常驻系统提示词</span>
            </div>
          </div>
          <span class="guide-arrow">→</span>
          <div class="guide-item lv2">
            <span class="guide-badge">L2</span>
            <div class="guide-info">
              <span class="guide-name">核心指令层</span>
              <span class="guide-desc">SKILL.md · 意图匹配时加载</span>
            </div>
          </div>
          <span class="guide-arrow">→</span>
          <div class="guide-item lv3">
            <span class="guide-badge">L3</span>
            <div class="guide-info">
              <span class="guide-name">参考资料层</span>
              <span class="guide-desc">references/assets/scripts · 按需深度加载</span>
            </div>
          </div>
        </div>
      </div>
    </header>

    <!-- ===================== 主体表单 ===================== -->
    <div class="creator-body">
      <form class="creator-form" novalidate @submit.prevent="handleSubmit">
        <!-- Level 1：基础信息区 -->
        <section class="level-card lv1-card">
          <div class="card-head">
            <span class="lv-badge lv1">Level 1</span>
            <h2>基础信息区</h2>
            <span class="req-tag">必填</span>
          </div>
          <p class="card-tip">📌 这两项会作为 <em>元数据</em> 常驻在系统提示词中</p>

          <div class="field" :class="{ error: errors.name }">
            <label class="field-label">Skill 名称 <em class="req">*</em></label>
            <input
              v-model="form.name"
              class="cyber-input"
              maxlength="60"
              :readonly="isEdit"
              :placeholder="isEdit ? '（编辑模式不可修改名称）' : '例如：code-reviewer、bug-hunter'"
              @input="errors.name = ''"
            />
            <p v-if="errors.name" class="field-error">{{ errors.name }}</p>
            <p v-else class="field-hint">
              {{ isEdit ? '编辑模式下名称不可修改，作为技能定位键' : '将作为技能目录名，如 skills/' + (form.name || 'your-skill') + '/' }}
            </p>
          </div>

          <div class="field" :class="{ error: errors.description }">
            <label class="field-label">Skill 简短描述 <em class="req">*</em></label>
            <input
              v-model="form.description"
              class="cyber-input"
              maxlength="200"
              placeholder="用一句话说明这个技能是做什么的"
              @input="errors.description = ''"
            />
            <p v-if="errors.description" class="field-error">{{ errors.description }}</p>
            <p v-else class="field-hint">作为元数据常驻系统提示词，帮助模型理解技能用途</p>
          </div>

          <div class="field">
            <label class="field-label">上级文件夹（可选）</label>
            <input
              v-model="form.parent_path"
              class="cyber-input"
              maxlength="255"
              :readonly="isEdit"
              :placeholder="isEdit ? '（编辑模式不可修改上级文件夹）' : '留空 = 根目录；多级用 / 分隔，如 team-a/backend'"
            />
            <p class="field-hint">技能将创建在 skills/{{ form.parent_path ? form.parent_path + '/' : '' }}{{ form.name || 'your-skill' }}/ 下</p>
          </div>
        </section>

        <!-- Level 2：核心指令区 -->
        <section class="level-card lv2-card">
          <div class="card-head">
            <span class="lv-badge lv2">Level 2</span>
            <h2>核心指令区</h2>
            <span class="req-tag">必填</span>
          </div>
          <p class="card-tip">⚡ SKILL.md 正文，这部分会在 <em>意图匹配时</em> 被加载</p>

          <div class="field" :class="{ error: errors.core }">
            <label class="field-label">SKILL.md 正文内容 <em class="req">*</em></label>
            <textarea
              v-model="form.core_instructions"
              class="cyber-textarea"
              rows="10"
              placeholder="在此填写技能的工作流、步骤与执行指令。示例：
## 技能说明
当用户请求进行代码审查时，执行以下步骤：
1. 读取目标代码
2. 从安全性、性能、可读性三方面分析
3. 输出问题清单与优化建议"
              @input="errors.core = ''"
            />
            <p v-if="errors.core" class="field-error">{{ errors.core }}</p>
            <p v-else class="field-hint">定义工作流、步骤与执行指令，将作为 SKILL.md 写入技能目录</p>
          </div>
        </section>

        <!-- Level 3：参考资料区 -->
        <section class="level-card lv3-card">
          <div class="card-head">
            <span class="lv-badge lv3">Level 3</span>
            <h2>参考资料区</h2>
            <span class="opt-tag">可选</span>
          </div>
          <p class="card-tip">📚 参考资料会 <em>按需深度加载</em>，可按分类添加多个文件</p>

          <!-- references/ -->
          <div class="file-group">
            <div class="group-head">
              <span class="folder-badge">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
                references/
              </span>
              <div class="group-actions">
                <button type="button" class="add-file-btn" @click="openManualDialog('references')">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                  手动输入
                </button>
                <button type="button" class="add-file-btn upload" @click="triggerUpload('references')">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                  上传文件
                </button>
                <input
                  ref="uploadInput"
                  type="file"
                  multiple
                  style="display:none"
                  :accept="acceptTypes"
                  @change="onFileUpload"
                />
              </div>
            </div>
            <p class="group-tip">✍️ 手动输入：点击后在<em>弹窗</em>中填写文件名并用富文本编辑器撰写内容；📤 上传：直接选择本地文件，自动读取文件名与内容</p>
            <div v-if="form.references.length === 0" class="group-empty">尚未添加参考文件，可手动输入或上传本地文件</div>
            <div v-else class="file-item-list">
              <div v-for="(f, i) in form.references" :key="'ref-' + i" class="file-item">
                <span :class="['item-source', f.source || 'manual']">{{ f.source === 'upload' ? '📤' : '✍️' }}</span>
                <span class="item-name" :title="f.filename || '未命名文件'">{{ f.filename || '未命名文件' }}</span>
                <span class="item-len">{{ f.content ? (f.content.length + ' 字符') : '空' }}</span>
                <button type="button" class="item-edit" title="在弹窗中编辑" @click="openManualDialog('references', i)">编辑</button>
                <button type="button" class="item-del" title="删除该文件" @click="removeFile('references', i)">✕</button>
              </div>
            </div>
          </div>

          <!-- assets/ -->
          <div class="file-group">
            <div class="group-head">
              <span class="folder-badge">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                assets/
              </span>
              <div class="group-actions">
                <button type="button" class="add-file-btn" @click="openManualDialog('assets')">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                  手动输入
                </button>
                <button type="button" class="add-file-btn upload" @click="triggerUpload('assets')">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                  上传文件
                </button>
              </div>
            </div>
            <p class="group-tip">✍️ 手动输入：点击后在<em>弹窗</em>中填写文件名并用富文本编辑器撰写内容；📤 上传：直接选择本地文件，自动读取文件名与内容</p>
            <div v-if="form.assets.length === 0" class="group-empty">尚未添加资产文件，可手动输入或上传本地文件</div>
            <div v-else class="file-item-list">
              <div v-for="(f, i) in form.assets" :key="'asset-' + i" class="file-item">
                <span :class="['item-source', f.source || 'manual']">{{ f.source === 'upload' ? '📤' : '✍️' }}</span>
                <span class="item-name" :title="f.filename || '未命名文件'">{{ f.filename || '未命名文件' }}</span>
                <span class="item-len">{{ f.content ? (f.content.length + ' 字符') : '空' }}</span>
                <button type="button" class="item-edit" title="在弹窗中编辑" @click="openManualDialog('assets', i)">编辑</button>
                <button type="button" class="item-del" title="删除该文件" @click="removeFile('assets', i)">✕</button>
              </div>
            </div>
          </div>

          <!-- scripts/ -->
          <div class="file-group">
            <div class="group-head">
              <span class="folder-badge">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
                scripts/
              </span>
              <div class="group-actions">
                <button type="button" class="add-file-btn" @click="openManualDialog('scripts')">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                  手动输入
                </button>
                <button type="button" class="add-file-btn upload" @click="triggerUpload('scripts')">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                  上传文件
                </button>
              </div>
            </div>
            <p class="group-tip">✍️ 手动输入：点击后在弹窗中使用<em>代码编辑器</em>编写脚本内容；<em>请先填写文件名及后缀（如 check.py）再编写代码</em>，即可自动启用对应语言的语法高亮；📤 上传：直接选择本地脚本文件，自动读取文件名与内容</p>
            <div v-if="form.scripts.length === 0" class="group-empty">尚未添加脚本文件，可手动输入或上传本地文件</div>
            <div v-else class="file-item-list">
              <div v-for="(f, i) in form.scripts" :key="'script-' + i" class="file-item">
                <span :class="['item-source', f.source || 'manual']">{{ f.source === 'upload' ? '📤' : '✍️' }}</span>
                <span class="item-name" :title="f.filename || '未命名文件'">{{ f.filename || '未命名文件' }}</span>
                <span class="item-len">{{ f.content ? (f.content.length + ' 字符') : '空' }}</span>
                <button type="button" class="item-edit" title="在弹窗中编辑" @click="openManualDialog('scripts', i)">编辑</button>
                <button type="button" class="item-del" title="删除该文件" @click="removeFile('scripts', i)">✕</button>
              </div>
            </div>
          </div>
        </section>

        <!-- 操作栏 -->
        <div class="actions-bar">
          <button type="button" class="ghost-btn" @click="goList">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M19 12H5"/><polyline points="12 19 5 12 12 5"/>
            </svg>
            {{ isEdit ? '返回列表' : '技能列表' }}
          </button>
          <button type="button" class="ghost-btn" @click="resetForm">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>
            </svg>
            重置表单
          </button>
          <button type="submit" class="primary-btn" :disabled="submitting">
            <span v-if="submitting" class="spinner"></span>
            <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
            </svg>
            {{ submitting ? (isEdit ? '正在更新...' : '正在生成...') : (isEdit ? '更新 Skill' : '生成 Skill') }}
          </button>
        </div>
      </form>

      <!-- ===================== 提交结果区 ===================== -->
      <section v-if="result" class="result-card" :class="result.success ? 'success' : 'error'">
        <div class="result-head">
          <span class="result-icon">{{ result.success ? '✅' : '❌' }}</span>
          <div class="result-title">
            <h3>{{ result.success ? (isEdit ? 'Skill 更新成功！' : 'Skill 创建成功！') : (isEdit ? '更新失败' : '创建失败') }}</h3>
            <p>{{ result.message }}</p>
          </div>
          <button type="button" class="close-btn" title="关闭" @click="result = null">✕</button>
        </div>

        <!-- 成功：展示生成的目录结构 -->
        <template v-if="result.success">
          <div class="tree-title">生成的 Skill 目录结构</div>
          <div class="tree-box">
            <div v-for="(line, i) in directoryTree" :key="i" class="tree-line" :class="{ dir: line.isDir }">
              <span class="tree-prefix">{{ line.prefix }}</span>
              <span class="tree-icon">{{ line.isDir ? '📁' : '📄' }}</span>
              <span class="tree-name">{{ line.text }}</span>
            </div>
          </div>
        </template>
      </section>
    </div>

    <!-- ===================== 手动输入 / 编辑 弹窗 ===================== -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="720px"
      top="6vh"
      append-to-body
      :close-on-click-modal="false"
      class="ref-edit-dialog"
      @closed="editorMounted = false"
    >
      <SkillFileEditor
        v-if="editorMounted"
        :filename="draft.filename"
        :content="draft.content"
        :source="draft.source || 'manual'"
        :mode="dialogEditorMode"
        :name-placeholder="dialogNamePlaceholder"
        :content-placeholder="dialogContentPlaceholder"
        @update:filename="draft.filename = $event"
        @update:content="draft.content = $event"
      />
      <template #footer>
        <div class="dialog-footer">
          <button type="button" class="ghost-btn" @click="dialogVisible = false">取消</button>
          <button type="button" class="primary-btn dialog-save" :disabled="dialogSaving" @click="confirmManualFile">
            <svg v-if="!dialogSaving" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
            <span v-else class="spinner"></span>
            {{ dialogSaving ? '保存中...' : '保存' }}
          </button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
/**
 * =====================================================================
 * AI Skill 在线创建器 —— 基于三级「渐进式暴露」结构
 * =====================================================================
 * 页面风格与 document.vue / multiAi.vue / UserInfo.vue 保持一致
 * （深色赛博 + 青色霓虹 + 玻璃拟态）
 *
 * ---------------------------------------------------------------------
 * 后端接口契约（后端实现：把 Skill 数据写入文件）
 * ---------------------------------------------------------------------
 * 通用约定：
 *   - 基础地址:   http://localhost:8080
 *   - 鉴权方式:   Header  Authorization = localStorage.getItem('token')
 *   - 统一响应:   { "code": 200, "data": ..., "message": "..." }
 *                 code === 200 表示成功
 *
 * 1) 创建 Skill（后端据此在 skills/{name}/ 下写入文件）
 *    POST /api/create-skill
 *    Content-Type: application/json
 *    请求体：
 *    {
 *      "name": "code-reviewer",          // 必填，技能名称（将作为目录名）
 *      "description": "自动审查代码",     // 必填，简短描述（元数据）
 *      "core_instructions": "# ...",     // 必填，SKILL.md 正文内容
 *      "references": [{ "filename": "guide.md", "content": "..." }],  // 可选，references/ 下的文件
 *      "assets":     [{ "filename": "logo.png", "content": "..." }],  // 可选，assets/ 下的文件
 *      "scripts":    [{ "filename": "check.py", "content": "..." }]   // 可选，scripts/ 下的文件
 *    }
 *    成功响应: { "code": 200, "data": { "path": "skills/code-reviewer" }, "message": "Skill 创建成功" }
 *
 *    后端生成的目录结构示例：
 *    skills/{name}/
 *      ├── SKILL.md
 *      ├── references/xxx.md
 *      ├── assets/xxx.png
 *      └── scripts/xxx.py
 * =====================================================================
 */
import { ref, reactive, computed, nextTick, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import request from '../../utils/request.js';
import { ElMessage } from 'element-plus';
import SkillFileEditor from './SkillFileEditor.vue';

// Skill 名称不能包含的路径非法字符：/ \ : * ? " < > |
const ILLEGAL_CHARS = /[\\/:*?"<>|]/;

/* ---------------- 表单状态 ---------------- */
const form = reactive({
  name: '',
  description: '',
  core_instructions: '',
  parent_path: '',
  references: [],
  assets: [],
  scripts: []
});

const errors = reactive({ name: '', description: '', core: '' });

const submitting = ref(false);
const result = ref(null); // { success: boolean, message: string }

/* ---------------- 编辑模式（从列表页带 name/parentPath 进入） ---------------- */
const route = useRoute();
const router = useRouter();
// 有 name 查询参数即编辑模式
const isEdit = computed(() => !!route.query.name);

const goList = () => router.push('/userhome/skills');

// 加载技能详情用于编辑回填（GET /api/skill/{name}?parentPath=...）
const loadForEdit = async () => {
  const name = String(route.query.name || '');
  const parentPath = String(route.query.parentPath || '');
  try {
    const res = await request.get(`/api/skill/${encodeURIComponent(name)}`, {
      params: parentPath ? { parentPath } : {}
    });
    if (res.data.code === 200) {
      const d = res.data.data || {};
      form.name = d.name || name;
      form.parent_path = d.parentPath || parentPath;
      form.description = d.description || '';
      form.core_instructions = d.coreInstructions || '';
      const mapFiles = (arr) => (arr || []).map((f) => ({
        filename: f.filename || '',
        content: f.content || '',
        source: 'manual'
      }));
      form.references = mapFiles(d.references);
      form.assets = mapFiles(d.assets);
      form.scripts = mapFiles(d.scripts);
    } else {
      ElMessage.error(res.data.message || '加载技能失败');
    }
  } catch (e) {
    if (e.response?.status === 401 || e.response?.data?.code === 401) return;
    ElMessage.error('加载技能失败：' + (e.message || '请检查后端服务'));
  }
};

onMounted(() => {
  if (isEdit.value) loadForEdit();
});

/* ---------------- 动态文件行 ---------------- */
const removeFile = (group, index) => {
  form[group].splice(index, 1);
};

/* ---------------- references：手动输入（弹窗）+ 上传文件 ---------------- */
// 手动输入 / 编辑弹窗状态
const dialogVisible = ref(false);
// 编辑器挂载标记：打开时同步挂载（无卡顿），关闭动画结束后（@closed）卸载销毁
const editorMounted = ref(false);
const dialogSaving = ref(false);
const dialogGroup = ref('references');
const dialogIndex = ref(-1); // -1 = 新增；>=0 = 编辑指定行
const draft = reactive({ filename: '', content: '', source: 'manual' });
// 分组中文名（用于弹窗标题 / 占位文案）
const groupLabel = computed(() => {
  if (dialogGroup.value === 'assets') return '资产文件';
  if (dialogGroup.value === 'scripts') return '脚本文件';
  return '参考文件';
});
const dialogTitle = computed(() =>
  dialogIndex.value >= 0
    ? `编辑${groupLabel.value}`
    : `新增${groupLabel.value}（手动输入）`
);
// 编辑器模式：scripts 用代码输入框，references/assets 用富文本编辑器
const dialogEditorMode = computed(() =>
  dialogGroup.value === 'scripts' ? 'code' : 'richtext'
);
// 弹窗内文件名 / 内容占位符，随分组变化
const dialogNamePlaceholder = computed(() => {
  if (dialogGroup.value === 'assets') return '文件名，如 logo.png';
  if (dialogGroup.value === 'scripts') return '先输入文件名及后缀（如 check.py）再编写代码';
  return '文件名，如 guide.md';
});
const dialogContentPlaceholder = computed(() => {
  if (dialogGroup.value === 'assets') return '在此用富文本编辑器撰写资产文件内容...';
  if (dialogGroup.value === 'scripts') return '在此编写脚本代码，支持 Tab 缩进（将保存为脚本文件）...';
  return '在此用富文本编辑器撰写参考文档内容...';
});

// 打开弹窗：新增（index 缺省）或编辑（传入 index）
const openManualDialog = async (group = 'references', index) => {
  dialogGroup.value = group || 'references';
  if (typeof index === 'number' && index >= 0) {
    const target = form[dialogGroup.value][index];
    dialogIndex.value = index;
    draft.filename = target.filename || '';
    draft.content = target.content || '';
    draft.source = target.source || 'manual';
  } else {
    dialogIndex.value = -1;
    draft.filename = '';
    draft.content = '';
    draft.source = 'manual';
  }
  // 打开弹窗并立即（下一轮事件循环，约一帧）挂载编辑器：
  // 极短延迟让 el-dialog 先渲染到可见状态，wangeditor 在可见容器中正常初始化，
  // 用户几乎感知不到延迟；关闭动画结束后由 @closed 置 false 卸载，避免 document 监听竞态
  dialogVisible.value = true;
  await nextTick();
  setTimeout(() => {
    editorMounted.value = true;
  }, 60);
};

// 确认保存弹窗内容
const confirmManualFile = () => {
  if (!draft.filename.trim()) {
    ElMessage.warning('请填写文件名');
    return;
  }
  dialogSaving.value = true;
  const fileData = {
    filename: draft.filename.trim(),
    content: draft.content,
    source: draft.source || 'manual'
  };
  if (dialogIndex.value >= 0) {
    // 编辑：替换原行
    const target = form[dialogGroup.value][dialogIndex.value];
    target.filename = fileData.filename;
    target.content = fileData.content;
    target.source = fileData.source;
  } else {
    // 新增
    form[dialogGroup.value].push(fileData);
  }
  dialogVisible.value = false;
  dialogSaving.value = false;
};

// 上传文件：触发隐藏的 <input type=file>
const uploadInput = ref(null);
const acceptTypes = '.md,.markdown,.txt,.rst,.json,.yaml,.yml,.py,.js,.ts,.jsx,.tsx,.html,.css,.csv,.xml,.java,.c,.cpp,.go,.sh,.sql,.pdf,.doc,.docx';
const currentUploadGroup = ref('references');
const triggerUpload = (group) => {
  currentUploadGroup.value = group || 'references';
  uploadInput.value && uploadInput.value.click();
};

// 选择文件后：逐个读取为文本并加入对应分组
const onFileUpload = (e) => {
  const files = Array.from(e.target.files || []);
  const group = currentUploadGroup.value;
  files.forEach((file) => {
    const reader = new FileReader();
    reader.onload = () => {
      form[group].push({
        filename: file.name,
        content: String(reader.result || ''),
        source: 'upload'
      });
    };
    reader.readAsText(file);
  });
  // 重置，允许重复选择同一文件
  e.target.value = '';
};

/* ---------------- 前端校验 ---------------- */
const validate = () => {
  errors.name = '';
  errors.description = '';
  errors.core = '';
  let ok = true;

  const name = form.name.trim();
  if (!name) {
    errors.name = '请输入 Skill 名称';
    ok = false;
  } else if (ILLEGAL_CHARS.test(name)) {
    errors.name = '名称不能包含 / \\ : * ? " < > | 等非法字符';
    ok = false;
  }

  if (!form.description.trim()) {
    errors.description = '请输入 Skill 简短描述';
    ok = false;
  }
  if (!form.core_instructions.trim()) {
    errors.core = '请输入 SKILL.md 正文内容';
    ok = false;
  }
  return ok;
};

/* ---------------- 组装提交数据（JSON） ---------------- */
const buildPayload = () => {
  // 过滤掉完全为空的文件行，保留填写过的
  const cleanFiles = (group) =>
    form[group]
      .filter((f) => f.filename.trim() || f.content.trim())
      .map((f) => ({ filename: f.filename.trim(), content: f.content }));
  return {
    name: form.name.trim(),
    parent_path: (form.parent_path || '').trim(),
    description: form.description.trim(),
    core_instructions: form.core_instructions,
    references: cleanFiles('references'),
    assets: cleanFiles('assets'),
    scripts: cleanFiles('scripts')
  };
};

/* ---------------- 提交到后端（新增 POST / 编辑 PUT） ---------------- */
const handleSubmit = async () => {
  if (!validate()) return;
  submitting.value = true;
  result.value = null;
  try {
    const payload = buildPayload();
    const params = form.parent_path ? { parentPath: form.parent_path } : {};
    let res;
    if (isEdit.value) {
      // 编辑：PUT /api/skill/{name}?parentPath=...
      res = await request.put(`/api/skill/${encodeURIComponent(form.name)}`, payload, {
        params
      });
    } else {
      // 新增：POST /api/create-skill
      res = await request.post('/api/create-skill', payload);
    }
    if (res.data.code === 200) {
      result.value = { success: true, message: res.data.message || (isEdit.value ? 'Skill 更新成功' : 'Skill 创建成功') };
    } else {
      result.value = { success: false, message: res.data.message || '操作失败，请稍后重试' };
    }
  } catch (e) {
    if (e.response?.status === 401 || e.response?.data?.code === 401) return;
    result.value = { success: false, message: '网络请求失败：' + (e.message || '请检查后端服务') };
  } finally {
    submitting.value = false;
  }
};

/* ---------------- 重置表单 ---------------- */
const resetForm = () => {
  dialogVisible.value = false;
  form.name = '';
  form.description = '';
  form.core_instructions = '';
  form.parent_path = '';
  form.references = [];
  form.assets = [];
  form.scripts = [];
  errors.name = '';
  errors.description = '';
  errors.core = '';
  result.value = null;
  // 编辑模式重置后重新加载原数据（名称/上级文件夹是定位键不可改）
  if (isEdit.value) loadForEdit();
};

/* ---------------- 成功后的目录树 ---------------- */
const directoryTree = computed(() => {
  const name = form.name.trim() || 'skill-name';
  const groups = [
    { dir: 'references/', key: 'references' },
    { dir: 'assets/', key: 'assets' },
    { dir: 'scripts/', key: 'scripts' }
  ]
    .map((g) => ({ ...g, files: form[g.key].filter((f) => f.filename.trim()).map((f) => f.filename.trim()) }))
    .filter((g) => g.files.length > 0);

  const lines = [];
  lines.push({ prefix: '', text: 'skills/', isDir: true });
  lines.push({ prefix: '└── ', text: name + '/', isDir: true });

  const level2 = [{ text: 'SKILL.md', isDir: false }];
  groups.forEach((g) => level2.push({ text: g.dir, isDir: true, group: g }));

  level2.forEach((ch, ci) => {
    const last2 = ci === level2.length - 1;
    lines.push({
      prefix: last2 ? '    └── ' : '    ├── ',
      text: ch.text,
      isDir: ch.isDir
    });
    if (ch.group) {
      ch.group.files.forEach((fn, fi) => {
        const lastF = fi === ch.group.files.length - 1;
        const branch = last2 ? '        ' : '    │   ';
        lines.push({
          prefix: branch + (lastF ? '└── ' : '├── '),
          text: fn,
          isDir: false
        });
      });
    }
  });
  return lines;
});
</script>

<style scoped>
.creator-container {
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
.creator-container::-webkit-scrollbar { width: 6px; }
.creator-container::-webkit-scrollbar-thumb { background: rgba(0, 255, 255, 0.12); border-radius: 3px; }

/* 背景装饰 */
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

/* ===================== 顶部标题区 ===================== */
.creator-header {
  position: relative;
  z-index: 2;
  padding: 24px 32px 20px;
  border-bottom: 1px solid rgba(0, 255, 255, 0.1);
  background: linear-gradient(180deg, rgba(0, 30, 60, 0.45), rgba(6, 10, 24, 0.4));
  backdrop-filter: blur(8px);
}
.header-inner { max-width: 980px; margin: 0 auto; }
.title-row { display: flex; align-items: center; gap: 16px; margin-bottom: 18px; }
.title-icon {
  width: 52px;
  height: 52px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 14px;
  background: rgba(0, 255, 255, 0.08);
  border: 1px solid rgba(0, 255, 255, 0.3);
  color: #00ffff;
  box-shadow: 0 0 20px rgba(0, 255, 255, 0.2);
}
.title-icon svg { width: 28px; height: 28px; filter: drop-shadow(0 0 6px rgba(0, 255, 255, 0.5)); }
.title-text h1 {
  margin: 0;
  font-size: 24px;
  font-weight: 800;
  letter-spacing: 2px;
  color: #e6f2ff;
  text-shadow: 0 0 18px rgba(0, 255, 255, 0.25);
}
.subtitle { margin: 6px 0 0; font-size: 13px; color: rgba(0, 255, 255, 0.5); letter-spacing: 1px; }

/* 三级结构说明 */
.level-guide {
  display: flex;
  align-items: stretch;
  gap: 10px;
  flex-wrap: wrap;
}
.guide-item {
  flex: 1;
  min-width: 200px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  border-radius: 12px;
  background: rgba(8, 16, 32, 0.7);
  border: 1px solid rgba(0, 255, 255, 0.14);
  transition: all 0.3s;
}
.guide-item:hover { transform: translateY(-2px); border-color: rgba(0, 255, 255, 0.4); }
.guide-item.lv1 .guide-badge { background: rgba(0, 255, 255, 0.14); color: #00ffff; border-color: rgba(0, 255, 255, 0.5); }
.guide-item.lv2 .guide-badge { background: rgba(124, 140, 255, 0.14); color: #8ea2ff; border-color: rgba(124, 140, 255, 0.5); }
.guide-item.lv3 .guide-badge { background: rgba(0, 255, 200, 0.12); color: #00ffc8; border-color: rgba(0, 255, 200, 0.5); }
.guide-badge {
  flex-shrink: 0;
  width: 34px;
  height: 34px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 800;
  border-radius: 9px;
  border: 1px solid;
  text-shadow: 0 0 8px currentColor;
}
.guide-info { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.guide-name { font-size: 14px; font-weight: 700; color: #dbe9f8; }
.guide-desc { font-size: 12px; color: rgba(0, 255, 255, 0.45); }
.guide-arrow { align-self: center; color: rgba(0, 255, 255, 0.4); font-size: 18px; }

/* ===================== 主体 ===================== */
.creator-body {
  position: relative;
  z-index: 2;
  max-width: 980px;
  margin: 0 auto;
  padding: 24px 32px 40px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* ===================== 分区卡片 ===================== */
.level-card {
  background: rgba(8, 16, 32, 0.72);
  border: 1px solid rgba(0, 255, 255, 0.12);
  border-radius: 16px;
  padding: 22px 24px;
  backdrop-filter: blur(8px);
  transition: border-color 0.3s, box-shadow 0.3s;
}
.level-card:hover { border-color: rgba(0, 255, 255, 0.22); }
.level-card.lv1-card { border-left: 3px solid #00ffff; }
.level-card.lv2-card { border-left: 3px solid #8ea2ff; }
.level-card.lv3-card { border-left: 3px solid #00ffc8; }

.card-head { display: flex; align-items: center; gap: 12px; margin-bottom: 10px; }
.lv-badge {
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 1px;
  border: 1px solid;
}
.lv-badge.lv1 { color: #00ffff; border-color: rgba(0, 255, 255, 0.5); background: rgba(0, 255, 255, 0.1); text-shadow: 0 0 8px rgba(0, 255, 255, 0.4); }
.lv-badge.lv2 { color: #8ea2ff; border-color: rgba(124, 140, 255, 0.5); background: rgba(124, 140, 255, 0.1); text-shadow: 0 0 8px rgba(124, 140, 255, 0.4); }
.lv-badge.lv3 { color: #00ffc8; border-color: rgba(0, 255, 200, 0.5); background: rgba(0, 255, 200, 0.08); text-shadow: 0 0 8px rgba(0, 255, 200, 0.4); }
.card-head h2 { margin: 0; font-size: 17px; color: #e6f2ff; letter-spacing: 1px; }
.req-tag {
  margin-left: auto;
  font-size: 12px;
  padding: 2px 10px;
  border-radius: 999px;
  color: #ff8a8a;
  border: 1px solid rgba(255, 120, 120, 0.4);
  background: rgba(255, 100, 100, 0.08);
}
.opt-tag {
  margin-left: auto;
  font-size: 12px;
  padding: 2px 10px;
  border-radius: 999px;
  color: #00ffc8;
  border: 1px solid rgba(0, 255, 200, 0.4);
  background: rgba(0, 255, 200, 0.06);
}
.card-tip {
  margin: 0 0 18px;
  font-size: 12px;
  color: rgba(0, 255, 255, 0.4);
  padding: 8px 12px;
  border-radius: 8px;
  background: rgba(0, 255, 255, 0.04);
  border: 1px dashed rgba(0, 255, 255, 0.18);
}
.card-tip em { color: #00ffff; font-style: normal; font-weight: 600; }

/* ===================== 表单字段 ===================== */
.field { position: relative; margin-bottom: 18px; }
.field:last-child { margin-bottom: 0; }
.field-label {
  display: block;
  margin-bottom: 8px;
  font-size: 13px;
  color: rgba(0, 255, 255, 0.75);
  letter-spacing: 0.5px;
  font-weight: 600;
}
.req { color: #ff6b6b; font-style: normal; }
.field-hint { margin: 6px 0 0; font-size: 12px; color: rgba(0, 255, 255, 0.3); }
.field-error { margin: 6px 0 0; font-size: 12px; color: #ff8a8a; }
.field.error .cyber-input,
.field.error .cyber-textarea { border-color: rgba(255, 120, 120, 0.6); box-shadow: 0 0 12px rgba(255, 100, 100, 0.15); }

.cyber-input {
  width: 100%;
  box-sizing: border-box;
  padding: 11px 14px;
  background: rgba(0, 20, 40, 0.45);
  border: 1px solid rgba(0, 255, 255, 0.18);
  border-radius: 10px;
  color: #dbe9f8;
  font-size: 14px;
  outline: none;
  transition: all 0.3s;
}
.cyber-input::placeholder { color: rgba(0, 255, 255, 0.22); }
.cyber-input:focus { border-color: rgba(0, 255, 255, 0.55); box-shadow: 0 0 16px rgba(0, 255, 255, 0.14); }

.cyber-textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 11px 14px;
  background: rgba(0, 20, 40, 0.45);
  border: 1px solid rgba(0, 255, 255, 0.18);
  border-radius: 10px;
  color: #dbe9f8;
  font-size: 14px;
  font-family: inherit;
  line-height: 1.6;
  resize: vertical;
  outline: none;
  transition: all 0.3s;
}
.cyber-textarea::placeholder { color: rgba(0, 255, 255, 0.22); }
.cyber-textarea:focus { border-color: rgba(0, 255, 255, 0.55); box-shadow: 0 0 16px rgba(0, 255, 255, 0.14); }

/* ===================== 文件分组（Level 3） ===================== */
.file-group {
  margin-bottom: 18px;
  padding: 14px;
  border-radius: 12px;
  background: rgba(0, 20, 40, 0.3);
  border: 1px solid rgba(0, 255, 255, 0.1);
}
.file-group:last-child { margin-bottom: 0; }
.group-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 10px;
  flex-wrap: wrap;
}
.group-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.folder-badge {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 13px;
  font-weight: 700;
  color: #00ffff;
  text-shadow: 0 0 8px rgba(0, 255, 255, 0.3);
}
.folder-badge svg { width: 16px; height: 16px; }

.add-file-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  background: rgba(0, 255, 255, 0.08);
  border: 1px solid rgba(0, 255, 255, 0.35);
  color: #00ffff;
  border-radius: 8px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.3s;
}
.add-file-btn svg { width: 13px; height: 13px; }
.add-file-btn:hover { background: rgba(0, 255, 255, 0.16); box-shadow: 0 0 14px rgba(0, 255, 255, 0.25); }
.add-file-btn.upload { background: rgba(0, 255, 200, 0.06); border-color: rgba(0, 255, 200, 0.35); color: #00ffc8; }
.add-file-btn.upload:hover { background: rgba(0, 255, 200, 0.12); box-shadow: 0 0 14px rgba(0, 255, 200, 0.2); }

.group-tip {
  margin: 0 0 12px;
  font-size: 12px;
  color: rgba(0, 255, 255, 0.35);
  line-height: 1.6;
}
.group-tip em { color: #00ffff; font-style: normal; font-weight: 600; }

.file-editor-wrap { margin-bottom: 12px; }
.file-editor-wrap:last-child { margin-bottom: 0; }

/* ---------- references 文件列表（摘要行） ---------- */
.file-item-list { display: flex; flex-direction: column; gap: 8px; }
.file-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 12px;
  border-radius: 10px;
  background: rgba(2, 10, 22, 0.5);
  border: 1px solid rgba(0, 255, 255, 0.12);
  transition: all 0.25s;
}
.file-item:hover { border-color: rgba(0, 255, 255, 0.3); }
.item-source {
  flex-shrink: 0;
  width: 26px;
  height: 26px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 7px;
  font-size: 14px;
}
.item-source.manual { background: rgba(0, 255, 255, 0.1); border: 1px solid rgba(0, 255, 255, 0.3); }
.item-source.upload { background: rgba(0, 255, 200, 0.08); border: 1px solid rgba(0, 255, 200, 0.3); }
.item-name {
  flex: 1;
  min-width: 0;
  font-size: 13px;
  color: rgba(200, 220, 240, 0.85);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.item-len {
  flex-shrink: 0;
  font-size: 11px;
  color: rgba(0, 255, 255, 0.35);
}
.item-edit {
  flex-shrink: 0;
  padding: 4px 12px;
  font-size: 12px;
  background: rgba(0, 255, 255, 0.08);
  border: 1px solid rgba(0, 255, 255, 0.3);
  color: #00ffff;
  border-radius: 7px;
  cursor: pointer;
  transition: all 0.25s;
}
.item-edit:hover { background: rgba(0, 255, 255, 0.16); box-shadow: 0 0 10px rgba(0, 255, 255, 0.2); }
.item-del {
  flex-shrink: 0;
  width: 26px;
  height: 26px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 80, 80, 0.08);
  border: 1px solid rgba(255, 120, 120, 0.3);
  color: #ff8a8a;
  border-radius: 7px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.25s;
}
.item-del:hover { background: rgba(255, 80, 80, 0.2); border-color: #ff6666; color: #ff6666; }

.group-empty { margin: 6px 0 0; font-size: 12px; color: rgba(0, 255, 255, 0.25); text-align: center; padding: 8px 0; }

/* ===================== 操作栏 ===================== */
.actions-bar {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding-top: 4px;
}
.ghost-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 10px 20px;
  background: rgba(0, 20, 40, 0.4);
  border: 1px solid rgba(0, 255, 255, 0.22);
  color: rgba(180, 200, 230, 0.85);
  border-radius: 10px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.3s;
}
.ghost-btn svg { width: 15px; height: 15px; }
.ghost-btn:hover { border-color: rgba(0, 255, 255, 0.5); color: #00ffff; box-shadow: 0 0 14px rgba(0, 255, 255, 0.15); }

.primary-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-width: 160px;
  padding: 10px 24px;
  background: linear-gradient(135deg, rgba(0, 255, 255, 0.22), rgba(0, 150, 200, 0.22));
  border: 1px solid rgba(0, 255, 255, 0.5);
  color: #00ffff;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 1px;
  cursor: pointer;
  text-shadow: 0 0 8px rgba(0, 255, 255, 0.35);
  transition: all 0.3s;
}
.primary-btn svg { width: 15px; height: 15px; }
.primary-btn:hover:not(:disabled) { box-shadow: 0 0 24px rgba(0, 255, 255, 0.35); transform: translateY(-1px); }
.primary-btn:disabled { opacity: 0.55; cursor: not-allowed; }

/* 加载转圈 */
.spinner {
  width: 15px;
  height: 15px;
  border: 2px solid rgba(0, 255, 255, 0.25);
  border-top-color: #00ffff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

/* ===================== 结果区 ===================== */
.result-card {
  background: rgba(8, 16, 32, 0.78);
  border-radius: 16px;
  padding: 20px 24px;
  backdrop-filter: blur(8px);
  animation: fadeUp 0.4s ease;
}
.result-card.success { border: 1px solid rgba(0, 255, 200, 0.35); box-shadow: 0 0 24px rgba(0, 255, 200, 0.12); }
.result-card.error { border: 1px solid rgba(255, 120, 120, 0.4); box-shadow: 0 0 24px rgba(255, 100, 100, 0.12); }
@keyframes fadeUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }

.result-head { display: flex; align-items: flex-start; gap: 14px; }
.result-icon { font-size: 30px; line-height: 1; }
.result-title h3 { margin: 0; font-size: 17px; color: #e6f2ff; letter-spacing: 1px; }
.result-card.success .result-title h3 { color: #00ffc8; text-shadow: 0 0 10px rgba(0, 255, 200, 0.35); }
.result-card.error .result-title h3 { color: #ff8a8a; }
.result-title p { margin: 6px 0 0; font-size: 13px; color: rgba(180, 200, 230, 0.6); }
.close-btn {
  margin-left: auto;
  width: 28px;
  height: 28px;
  flex-shrink: 0;
  background: rgba(0, 20, 40, 0.4);
  border: 1px solid rgba(0, 255, 255, 0.2);
  color: rgba(180, 200, 230, 0.6);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.25s;
}
.close-btn:hover { color: #00ffff; border-color: rgba(0, 255, 255, 0.5); }

/* 目录树 */
.tree-title {
  margin: 18px 0 10px;
  font-size: 13px;
  font-weight: 700;
  color: #00ffff;
  letter-spacing: 1px;
}
.tree-box {
  background: rgba(2, 8, 18, 0.85);
  border: 1px solid rgba(0, 255, 255, 0.14);
  border-radius: 12px;
  padding: 16px 18px;
  font-family: 'Consolas', 'Courier New', monospace;
  font-size: 13px;
  line-height: 1.9;
  overflow-x: auto;
}
.tree-line { white-space: pre; display: flex; align-items: center; }
.tree-prefix { color: rgba(0, 255, 255, 0.35); }
.tree-icon { margin: 0 6px; }
.tree-name { color: rgba(200, 220, 240, 0.8); }
.tree-line.dir .tree-name { color: #00ffff; text-shadow: 0 0 8px rgba(0, 255, 255, 0.25); font-weight: 600; }

/* 响应式 */
@media (max-width: 760px) {
  .creator-header, .creator-body { padding-left: 18px; padding-right: 18px; }
  .level-guide { flex-direction: column; }
  .guide-arrow { transform: rotate(90deg); }
  .actions-bar { flex-direction: column-reverse; }
  .primary-btn { width: 100%; }
  .ghost-btn { width: 100%; justify-content: center; }
}

/* ===================== 手动输入 / 编辑 弹窗 ===================== */
/* 注意：el-dialog 使用 append-to-body 渲染到 body 下，
   dialog 根元素（.ref-edit-dialog 与 .el-dialog 为同一元素）的暗色样式
   需在文件末尾的「非 scoped」样式块中定义（见 <style> 块），
   此处仅保留作用于弹窗内部元素的作用域样式。 */
.dialog-footer { display: flex; justify-content: flex-end; gap: 10px; }
.dialog-save { min-width: 120px; }
</style>

<style>
/* ===================== el-dialog 暗色适配（非 scoped，作用于 append-to-body 渲染的弹窗） ===================== */
.ref-edit-dialog.el-dialog {
  background: rgba(8, 16, 32, 0.98);
  border: 1px solid rgba(0, 255, 255, 0.25);
  border-radius: 14px;
  box-shadow: 0 0 40px rgba(0, 255, 255, 0.12);
  color: #dbe9f8;
}
.ref-edit-dialog .el-dialog__header {
  border-bottom: 1px solid rgba(0, 255, 255, 0.12);
  margin-right: 0;
  padding: 16px 20px;
  background: linear-gradient(180deg, rgba(0, 30, 60, 0.4), transparent);
}
.ref-edit-dialog .el-dialog__title {
  color: #00ffff;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 1px;
  text-shadow: 0 0 10px rgba(0, 255, 255, 0.3);
}
.ref-edit-dialog .el-dialog__headerbtn .el-dialog__close { color: rgba(180, 200, 230, 0.6); }
.ref-edit-dialog .el-dialog__headerbtn:hover .el-dialog__close { color: #00ffff; }
.ref-edit-dialog .el-dialog__body { padding: 18px 20px; color: #dbe9f8; }
.ref-edit-dialog .el-dialog__footer {
  border-top: 1px solid rgba(0, 255, 255, 0.1);
  padding: 14px 20px;
}
.el-overlay-dialog .el-dialog.ref-edit-dialog { background: rgba(8, 16, 32, 0.98); }
.ref-edit-dialog.el-dialog {
  --el-dialog-bg-color: #0a1426;
  --el-bg-color: #0a1426;
  --el-text-color-primary: #dbe9f8;
}
/* 遮罩层：深色 + 轻微模糊，与系统赛博风格一致（仅作用于本弹窗的 overlay） */
.el-overlay:has(.el-dialog.ref-edit-dialog) {
  background: rgba(2, 6, 16, 0.72);
  backdrop-filter: blur(3px);
}
.ref-edit-dialog .el-dialog__footer .el-button {
  --el-button-bg-color: rgba(0, 255, 255, 0.08);
  --el-button-border-color: rgba(0, 255, 255, 0.3);
  --el-button-text-color: #00ffff;
  --el-button-hover-bg-color: rgba(0, 255, 255, 0.16);
  --el-button-hover-border-color: #00ffff;
  --el-button-hover-text-color: #00ffff;
  border-radius: 8px;
}
</style>

