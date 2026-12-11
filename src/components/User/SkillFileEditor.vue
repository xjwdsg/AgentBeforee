<template>
  <div class="fe-form fe-dark-editor">
    <!-- 文件名输入 -->
    <div class="fe-name-row">
      <span :class="['fe-source', source]">{{ source === 'upload' ? '📤 已上传' : '✍️ 手动输入' }}</span>
      <label class="fe-label" for="fe-name">文件名</label>
      <input
        id="fe-name"
        v-model="localFilename"
        class="fe-name-input"
        :placeholder="namePlaceholder"
        maxlength="120"
      />
    </div>

    <!-- 代码编辑区（mode=code）：脚本文件用 CodeMirror 6 代码编辑器 -->
    <div v-if="mode === 'code'" class="fe-code-editor">
      <div ref="codeEditorHost" class="fe-cm-host"></div>
    </div>

    <!-- 富文本编辑区（mode=richtext，默认）：references/assets 用 wangeditor -->
    <div v-else class="fe-editor">
      <Toolbar
        class="fe-toolbar"
        :editor="editorRef"
        :defaultConfig="toolbarConfig"
        mode="default"
      />
      <Editor
        v-model="localHtml"
        class="fe-content"
        :defaultConfig="editorConfig"
        mode="default"
        @onCreated="handleCreated"
      />
    </div>
  </div>
</template>

<script setup>
/**
 * SkillFileEditor.vue
 * 富文本文件编辑表单 —— 用于 AI Skill 在线创建器 references/ 的弹窗内编辑
 * 支持两种来源：
 *   - manual: 手动输入（文件名 + 富文本编辑器撰写内容）
 *   - upload: 从本地磁盘上传（文件名与内容由父组件读取后注入）
 *
 * 对外接口（v-model 风格）：
 *   props:
 *     filename(string)  文件名
 *     content(string)   富文本 HTML 内容
 *     source(string)    'manual' | 'upload'
 *     namePlaceholder / contentPlaceholder
 *   emits:
 *     update:filename / update:content
 */
import { ref, shallowRef, watch, onMounted, onBeforeUnmount } from 'vue';
import '@wangeditor/editor/dist/css/style.css';
import { Editor, Toolbar } from '@wangeditor/editor-for-vue';

// CodeMirror 6 —— 代码编辑器（类似 VS Code 的多色关键字高亮）
import { EditorView, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter, drawSelection, dropCursor, rectangularSelection, crosshairCursor, placeholder } from '@codemirror/view';
import { EditorState, Compartment } from '@codemirror/state';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { indentOnInput, bracketMatching, syntaxHighlighting, HighlightStyle, StreamLanguage } from '@codemirror/language';
import { autocompletion, closeBrackets, closeBracketsKeymap, completionKeymap } from '@codemirror/autocomplete';
import { searchKeymap, highlightSelectionMatches } from '@codemirror/search';
import { tags } from '@lezer/highlight';
import { python } from '@codemirror/lang-python';
import { javascript } from '@codemirror/lang-javascript';
import { java } from '@codemirror/lang-java';
import { cpp } from '@codemirror/lang-cpp';
import { go } from '@codemirror/lang-go';
import { sql } from '@codemirror/lang-sql';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { json } from '@codemirror/lang-json';
import { markdown } from '@codemirror/lang-markdown';
import { shell } from '@codemirror/legacy-modes/mode/shell';

const EMPTY_HTML = '<p><br></p>';

const props = defineProps({
  filename: { type: String, default: '' },
  content: { type: String, default: '' },
  source: { type: String, default: 'manual' },
  // 编辑模式：'richtext'（富文本，默认）| 'code'（代码输入框）
  mode: { type: String, default: 'richtext' },
  namePlaceholder: { type: String, default: '文件名，如 guide.md' },
  contentPlaceholder: { type: String, default: '在此编辑文件内容...' }
});
const emit = defineEmits(['update:filename', 'update:content']);

/* ------- 编辑器实例 ------- */
const editorRef = shallowRef(null);

/* ------- 本地状态（避免编辑器重建） ------- */
// 空内容占位：富文本用 <p><br></p>，代码模式用空字符串
const emptyContent = () => (props.mode === 'code' ? '' : EMPTY_HTML);
const localFilename = ref(props.filename);
const localHtml = ref(props.content || emptyContent());

watch(
  () => props.filename,
  (v) => { if (localFilename.value !== v) localFilename.value = v || ''; }
);
// 外部（如上传读取结果）更新 content 时同步到编辑器
watch(
  () => props.content,
  (v) => {
    const next = v || emptyContent();
    if (localHtml.value !== next) {
      localHtml.value = next;
      // 已创建富文本编辑器时，用 setHtml 强制刷新（v-model 对未聚焦编辑器可能不触发）
      if (editorRef.value) {
        editorRef.value.setHtml(next);
      }
    }
  }
);

watch(localFilename, (v) => {
  emit('update:filename', v);
  // 文件名变化 → 同时切换语言解析器与占位提示
  if (editorView) {
    editorView.dispatch({
      effects: [
        languageCompartment.reconfigure(languageExtension(v)),
        placeholderCompartment.reconfigure(placeholderExtension(v))
      ]
    });
  }
});
watch(localHtml, (v) => {
  emit('update:content', v);
  // 外部（如上传读取结果）改变内容时同步到 CodeMirror
  if (editorView && v !== editorView.state.doc.toString()) {
    editorView.dispatch({
      changes: { from: 0, to: editorView.state.doc.length, insert: v }
    });
  }
});

/* ============ CodeMirror 6 代码编辑器 ============ */
const codeEditorHost = ref(null);
let editorView = null; // 非响应式，避免频繁重渲染
const languageCompartment = new Compartment();

// 扩展名 → 语言 key（文件名为空 / 扩展名未知 → null，即不启用高亮）
const LANG_KEY_MAP = {
  py: 'python',
  js: 'javascript', jsx: 'jsx', mjs: 'javascript', cjs: 'javascript',
  ts: 'typescript', tsx: 'tsx',
  sh: 'shell', bash: 'shell', zsh: 'shell',
  java: 'java',
  c: 'c', h: 'c',
  cpp: 'cpp', hpp: 'cpp', cc: 'cpp', cxx: 'cpp',
  go: 'go',
  sql: 'sql',
  html: 'html', htm: 'html', vue: 'html',
  css: 'css',
  json: 'json',
  md: 'markdown', markdown: 'markdown'
};
function langKey(filename) {
  const ext = String(filename || '').toLowerCase().split('.').pop();
  return LANG_KEY_MAP[ext] || null;
}

// 按文件扩展名选择语言解析器（未知 / 空文件名 → 不启用高亮）
function languageExtension(filename) {
  switch (langKey(filename)) {
    case 'python': return python();
    case 'javascript': return javascript();
    case 'jsx': return javascript({ jsx: true });
    case 'typescript': return javascript({ typescript: true });
    case 'tsx': return javascript({ typescript: true, jsx: true });
    case 'shell': return StreamLanguage.define(shell);
    case 'java': return java();
    case 'c':
    case 'cpp': return cpp();
    case 'go': return go();
    case 'sql': return sql();
    case 'html': return html();
    case 'css': return css();
    case 'json': return json();
    case 'markdown': return markdown();
    default: return [];
  }
}

// 代码编辑器占位提示：未填文件名（含后缀）时提示先填文件名再写代码
const placeholderCompartment = new Compartment();
function placeholderExtension(filename) {
  return placeholder(
    String(filename || '').trim()
      ? props.contentPlaceholder
      : '请先在上方填写文件名及后缀（如 check.py）再编写代码...'
  );
}

// 深色赛博主题（与系统配色一致）
const codeTheme = EditorView.theme({
  '&': {
    height: '320px',
    backgroundColor: '#0a1526',
    color: '#dbe9f8',
    fontSize: '13.5px'
  },
  '&.cm-focused': { outline: 'none' },
  '.cm-scroller': {
    fontFamily: "'Consolas', 'Courier New', monospace",
    lineHeight: '1.7',
    overflow: 'auto'
  },
  '.cm-content': { padding: '10px 0', caretColor: '#00ffff' },
  '.cm-cursor, .cm-dropCursor': { borderLeftColor: '#00ffff' },
  '.cm-gutters': {
    backgroundColor: '#0a1426',
    color: 'rgba(0, 255, 255, 0.35)',
    border: 'none',
    borderRight: '1px solid rgba(0, 255, 255, 0.1)'
  },
  '.cm-activeLine': { backgroundColor: 'rgba(0, 255, 255, 0.05)' },
  '.cm-activeLineGutter': { backgroundColor: 'rgba(0, 255, 255, 0.08)', color: '#00ffff' },
  '.cm-selectionBackground': { backgroundColor: 'rgba(0, 255, 255, 0.22) !important' },
  '.cm-matchingBracket': {
    backgroundColor: 'rgba(0, 255, 255, 0.2)',
    outline: '1px solid rgba(0, 255, 255, 0.5)'
  },
  '.cm-placeholder': { color: 'rgba(0, 255, 255, 0.25)', fontStyle: 'italic' },
  '.cm-tooltip': {
    backgroundColor: '#0d1a30',
    border: '1px solid rgba(0, 255, 255, 0.25)',
    color: '#dbe9f8'
  },
  '.cm-tooltip.cm-tooltip-autocomplete > ul > li[aria-selected]': {
    backgroundColor: 'rgba(0, 255, 255, 0.15)',
    color: '#00ffff'
  }
}, { dark: true });

// 语法高亮配色：不同关键字不同颜色（类 VS Code 主题）
const codeHighlightStyle = HighlightStyle.define([
  { tag: tags.keyword, color: '#ff7ab8' },                                          // 关键字：粉红
  { tag: [tags.string, tags.special(tags.string)], color: '#9fe8a0' },              // 字符串：绿
  { tag: [tags.number, tags.bool, tags.null], color: '#ffd76d' },                   // 数字/布尔：黄
  { tag: [tags.comment, tags.lineComment, tags.blockComment], color: 'rgba(120, 150, 180, 0.6)', fontStyle: 'italic' }, // 注释：灰斜体
  { tag: [tags.function(tags.variableName), tags.function(tags.propertyName)], color: '#66d9ef' }, // 函数：青蓝
  { tag: [tags.className, tags.typeName, tags.definition(tags.typeName)], color: '#7ee787' },      // 类型/类名：绿
  { tag: [tags.operator, tags.operatorKeyword], color: '#00ffff' },                 // 运算符：青色
  { tag: [tags.punctuation], color: '#9fb4cf' },
  { tag: [tags.propertyName, tags.attributeName], color: '#8ea2ff' },               // 属性：紫蓝
  { tag: tags.variableName, color: '#dbe9f8' },
  { tag: [tags.regexp], color: '#ff9ff3' },
  { tag: [tags.meta], color: '#ffd76d' },
  { tag: [tags.heading], color: '#00ffff', fontWeight: 'bold' },
  { tag: [tags.strong], color: '#ff7ab8', fontWeight: 'bold' },
  { tag: [tags.emphasis], fontStyle: 'italic' },
  { tag: [tags.link, tags.url], color: '#66d9ef', textDecoration: 'underline' },
  { tag: [tags.list], color: '#00ffc8' },
  { tag: [tags.quote], color: '#9fb4cf', fontStyle: 'italic' },
  { tag: [tags.invalid], color: '#ff5555' }
]);

// 内容变化 → 同步回 localHtml（触发 emit update:content）
const handleCMUpdate = EditorView.updateListener.of((u) => {
  if (u.docChanged) {
    const val = u.state.doc.toString();
    if (localHtml.value !== val) localHtml.value = val;
  }
});

function buildExtensions() {
  return [
    lineNumbers(),
    highlightActiveLineGutter(),
    highlightActiveLine(),
    history(),
    indentOnInput(),
    bracketMatching(),
    closeBrackets(),
    autocompletion(),
    highlightSelectionMatches(),
    drawSelection(),
    dropCursor(),
    rectangularSelection(),
    crosshairCursor(),
    keymap.of([
      ...closeBracketsKeymap,
      ...defaultKeymap,
      ...searchKeymap,
      ...historyKeymap,
      ...completionKeymap,
      indentWithTab
    ]),
    codeTheme,
    syntaxHighlighting(codeHighlightStyle),
    languageCompartment.of(languageExtension(localFilename.value)),
    placeholderCompartment.of(placeholderExtension(localFilename.value)),
    handleCMUpdate
  ];
}

function initCodeEditor() {
  if (editorView || !codeEditorHost.value) return;
  editorView = new EditorView({
    parent: codeEditorHost.value,
    state: EditorState.create({
      doc: localHtml.value,
      extensions: buildExtensions()
    })
  });
}

// 组件挂载时（mode=code）初始化编辑器
onMounted(() => {
  if (props.mode === 'code') initCodeEditor();
});

// 模式切换兜底：切走销毁，切回重建（无头环境 el-dialog @closed 不触发时组件被复用）
watch(
  () => props.mode,
  (v) => {
    if (v !== 'code') {
      editorView?.destroy();
      editorView = null;
    } else {
      setTimeout(() => initCodeEditor(), 60);
    }
  }
);

/* ------- 工具栏配置：精简常用项，适配窄屏 ------- */
const toolbarConfig = {
  excludeKeys: [
    'group-image',
    'group-video',
    'fullScreen',
    'insertTable',
    'codeBlock',
    'blockquote'
  ]
};

/* ------- 编辑器配置 ------- */
const editorConfig = {
  placeholder: props.contentPlaceholder,
  MENU_CONF: {}
};

const handleCreated = (editor) => {
  editorRef.value = editor;
  // 初始已有内容时一次性写入
  if (props.content && editor) {
    editor.setHtml(props.content);
    localHtml.value = props.content;
  }
};

onBeforeUnmount(() => {
  editorRef.value?.destroy();
  editorView?.destroy();
  editorView = null;
});
</script>

<style scoped>
.fe-form { display: flex; flex-direction: column; gap: 12px; }

/* ---------- 文件名行 ---------- */
.fe-name-row { display: flex; align-items: center; gap: 8px; }
.fe-source {
  flex-shrink: 0;
  font-size: 11px;
  font-weight: 700;
  padding: 3px 9px;
  border-radius: 999px;
  letter-spacing: 0.5px;
}
.fe-source.manual { color: #00ffff; background: rgba(0, 255, 255, 0.1); border: 1px solid rgba(0, 255, 255, 0.35); }
.fe-source.upload { color: #00ffc8; background: rgba(0, 255, 200, 0.08); border: 1px solid rgba(0, 255, 200, 0.35); }

.fe-label {
  flex-shrink: 0;
  font-size: 13px;
  color: rgba(0, 255, 255, 0.75);
  font-weight: 600;
  letter-spacing: 0.5px;
}

.fe-name-input {
  flex: 1;
  min-width: 0;
  padding: 9px 12px;
  background: rgba(0, 20, 40, 0.5);
  border: 1px solid rgba(0, 255, 255, 0.18);
  border-radius: 8px;
  color: #dbe9f8;
  font-size: 14px;
  outline: none;
  transition: all 0.3s;
}
.fe-name-input::placeholder { color: rgba(0, 255, 255, 0.25); }
.fe-name-input:focus { border-color: rgba(0, 255, 255, 0.5); }

/* ---------- 富文本编辑区 ---------- */
.fe-editor {
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid rgba(0, 255, 255, 0.16);
  background: rgba(0, 20, 40, 0.35);
  transition: border-color 0.3s;
}
.fe-editor:hover { border-color: rgba(0, 255, 255, 0.35); }

/* ---------- 代码编辑区（mode=code，CodeMirror 6） ---------- */
.fe-code-editor {
  position: relative;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid rgba(0, 255, 255, 0.16);
  background: #0a1526;
  transition: border-color 0.3s;
}
.fe-code-editor:hover { border-color: rgba(0, 255, 255, 0.35); }
.fe-code-editor:focus-within { border-color: rgba(0, 255, 255, 0.5); box-shadow: 0 0 14px rgba(0, 255, 255, 0.12); }

/* CodeMirror 宿主容器 */
.fe-cm-host {
  height: 320px;
}
.fe-cm-host .cm-editor { height: 320px; }
.fe-cm-host .cm-scroller {
  scrollbar-color: rgba(0, 255, 255, 0.3) #0a1526;
}
.fe-cm-host .cm-scroller::-webkit-scrollbar { width: 8px; height: 8px; }
.fe-cm-host .cm-scroller::-webkit-scrollbar-thumb { background: rgba(0, 255, 255, 0.2); border-radius: 4px; }
.fe-cm-host .cm-scroller::-webkit-scrollbar-track { background: rgba(0, 20, 40, 0.4); }

.fe-toolbar {
  border-bottom: 1px solid rgba(0, 255, 255, 0.12);
  background: rgba(0, 16, 34, 0.6);
}

.fe-content {
  height: 320px;
  overflow-y: auto;
}
:deep(.fe-content .w-e-text-container) {
  height: 320px;
}
:deep(.fe-content .w-e-scroll) {
  height: 320px;
  overflow-y: auto;
}

/* ===== wangeditor 深色主题覆盖 ===== */
/* 通过覆盖 wangeditor 官方 CSS 变量，一次性将整个编辑器调整为深色赛博风 */
.fe-dark-editor :deep(.w-e-bar),
.fe-dark-editor :deep(.w-e-toolbar) {
  --w-e-toolbar-bg-color: #0a1426;
  --w-e-toolbar-color: #9fb4cf;
  --w-e-toolbar-active-bg-color: rgba(0, 255, 255, 0.14);
  --w-e-toolbar-active-color: #00ffff;
  --w-e-toolbar-border-color: rgba(0, 255, 255, 0.2);
  --w-e-toolbar-disabled-color: #4a5a70;
}
.fe-dark-editor :deep(.w-e-text-container) {
  --w-e-textarea-bg-color: #0a1526;
  --w-e-textarea-color: #dbe9f8;
  --w-e-textarea-border-color: rgba(0, 255, 255, 0.18);
  --w-e-textarea-selected-border-color: #00ffff;
  --w-e-textarea-slight-bg-color: #101f36;
  --w-e-textarea-slight-border-color: rgba(0, 255, 255, 0.15);
  --w-e-textarea-slight-color: rgba(0, 255, 255, 0.4);
  --w-e-textarea-handler-bg-color: #00b8d4;
}

/* 工具栏 */
.fe-dark-editor :deep(.w-e-toolbar),
.fe-dark-editor :deep(.w-e-bar) {
  background: #0a1426;
  border-bottom: 1px solid rgba(0, 255, 255, 0.12);
}
.fe-dark-editor :deep(.w-e-bar-item button) {
  color: #9fb4cf;
}
.fe-dark-editor :deep(.w-e-bar-item button svg) {
  fill: #9fb4cf;
}
.fe-dark-editor :deep(.w-e-bar-item button:hover),
.fe-dark-editor :deep(.w-e-bar-item button:focus),
.fe-dark-editor :deep(.w-e-bar-item button.is-active) {
  background: rgba(0, 255, 255, 0.14);
  color: #00ffff;
}
.fe-dark-editor :deep(.w-e-bar-item button:hover svg),
.fe-dark-editor :deep(.w-e-bar-item button:focus svg),
.fe-dark-editor :deep(.w-e-bar-item button.is-active svg) {
  fill: #00ffff;
}
.fe-dark-editor :deep(.w-e-bar-divider) {
  background: rgba(0, 255, 255, 0.18);
}
.fe-dark-editor :deep(.w-e-bar-item input[type='color']),
.fe-dark-editor :deep(.w-e-bar-item input[type='range']) {
  background: transparent;
}

/* 文本编辑区 */
.fe-dark-editor :deep(.w-e-text-container) {
  background: #0a1526;
  color: #dbe9f8;
}
.fe-dark-editor :deep(.w-e-text-container [data-slate-editor]) {
  color: #dbe9f8;
  font-size: 14px;
  line-height: 1.8;
}
.fe-dark-editor :deep(.w-e-text-placeholder) {
  color: rgba(0, 255, 255, 0.25) !important;
  font-style: italic;
}
.fe-dark-editor :deep(.w-e-text-container p) { margin: 0 0 0.5em; }
.fe-dark-editor :deep(.w-e-text-container h1),
.fe-dark-editor :deep(.w-e-text-container h2),
.fe-dark-editor :deep(.w-e-text-container h3),
.fe-dark-editor :deep(.w-e-text-container h4),
.fe-dark-editor :deep(.w-e-text-container h5),
.fe-dark-editor :deep(.w-e-text-container h6) {
  color: #e6f2ff;
}
.fe-dark-editor :deep(.w-e-text-container a) { color: #00ffff; }
.fe-dark-editor :deep(.w-e-text-container blockquote) {
  border-left-color: #00ffff;
  color: rgba(200, 220, 240, 0.7);
  background: rgba(0, 255, 255, 0.05);
  padding: 8px 12px;
}
.fe-dark-editor :deep(.w-e-text-container code),
.fe-dark-editor :deep(.w-e-text-container pre > code) {
  background: #101f36;
  color: #9fe8d0;
  border-color: rgba(0, 255, 255, 0.15);
}
.fe-dark-editor :deep(.w-e-text-container ul),
.fe-dark-editor :deep(.w-e-text-container ol) {
  color: #dbe9f8;
}
.fe-dark-editor :deep(.w-e-text-container table) {
  border-color: rgba(0, 255, 255, 0.2);
}
.fe-dark-editor :deep(.w-e-text-container table th) {
  background: #101f36;
  border-color: rgba(0, 255, 255, 0.2);
  color: #e6f2ff;
}
.fe-dark-editor :deep(.w-e-text-container table td) {
  border-color: rgba(0, 255, 255, 0.15);
}
.fe-dark-editor :deep(.w-e-scroll) {
  scrollbar-color: rgba(0, 255, 255, 0.3) #0a1526;
}

/* 下拉菜单 / 选择列表（标题、字号、字体等） */
.fe-dark-editor :deep(.w-e-select-list) {
  background: #0d1a30;
  border: 1px solid rgba(0, 255, 255, 0.25);
  border-radius: 8px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.6);
  overflow: hidden;
}
.fe-dark-editor :deep(.w-e-select-list .w-e-select-item) {
  color: #9fb4cf;
}
.fe-dark-editor :deep(.w-e-select-list .w-e-select-item:hover),
.fe-dark-editor :deep(.w-e-select-list .w-e-select-item.selected) {
  background: rgba(0, 255, 255, 0.12);
  color: #00ffff;
}
.fe-dark-editor :deep(.w-e-select-list-title) {
  color: rgba(0, 255, 255, 0.5);
}

/* 下拉面板（颜色选择器、行高等） */
.fe-dark-editor :deep(.w-e-drop-panel) {
  background: #0d1a30;
  border: 1px solid rgba(0, 255, 255, 0.25);
  border-radius: 8px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.6);
}
.fe-dark-editor :deep(.w-e-drop-panel .w-e-bar-item button) { color: #9fb4cf; }
.fe-dark-editor :deep(.w-e-drop-panel .w-e-bar-item button:hover) { color: #00ffff; background: rgba(0, 255, 255, 0.1); }
.fe-dark-editor :deep(.w-e-panel-content-color) { background: #0d1a30; }
.fe-dark-editor :deep(.w-e-panel-content-color li) { border-color: rgba(0, 255, 255, 0.15); }
.fe-dark-editor :deep(.w-e-panel-content-color li .color-block) { border-color: rgba(0, 255, 255, 0.25); }

/* 普通面板（链接、引用等） */
.fe-dark-editor :deep(.w-e-panel) {
  background: #0d1a30;
  border: 1px solid rgba(0, 255, 255, 0.25);
  color: #dbe9f8;
  border-radius: 8px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.6);
}
.fe-dark-editor :deep(.w-e-panel .w-e-panel-tab-title) { color: #9fb4cf; }
.fe-dark-editor :deep(.w-e-panel .w-e-panel-tab-title.active) { color: #00ffff; border-bottom-color: #00ffff; }
.fe-dark-editor :deep(.w-e-panel input),
.fe-dark-editor :deep(.w-e-panel textarea) {
  background: rgba(0, 20, 40, 0.6);
  border: 1px solid rgba(0, 255, 255, 0.2);
  color: #dbe9f8;
  border-radius: 6px;
  padding: 6px 8px;
}
.fe-dark-editor :deep(.w-e-panel input::placeholder),
.fe-dark-editor :deep(.w-e-panel textarea::placeholder) { color: rgba(0, 255, 255, 0.3); }
.fe-dark-editor :deep(.w-e-panel .btn) {
  background: rgba(0, 255, 255, 0.1);
  border: 1px solid rgba(0, 255, 255, 0.35);
  color: #00ffff;
  border-radius: 6px;
}
.fe-dark-editor :deep(.w-e-panel .btn:hover) { background: rgba(0, 255, 255, 0.18); }
.fe-dark-editor :deep(.w-e-panel .btn-primary) { background: #00b8d4; color: #04121f; border-color: #00b8d4; }

/* 悬浮工具条（选中文字弹出的加粗等） */
.fe-dark-editor :deep(.w-e-hover-bar) {
  background: #0d1a30;
  border: 1px solid rgba(0, 255, 255, 0.3);
  border-radius: 8px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.6);
}
.fe-dark-editor :deep(.w-e-hover-bar-item button) { color: #9fb4cf; }
.fe-dark-editor :deep(.w-e-hover-bar-item button:hover) { color: #00ffff; background: rgba(0, 255, 255, 0.1); }

/* 提示气泡 */
.fe-dark-editor :deep(.w-e-menu-tooltip) {
  background: #0d1a30;
  border: 1px solid rgba(0, 255, 255, 0.3);
  color: #dbe9f8;
  border-radius: 6px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.6);
}

/* 全屏 / 弹层遮罩 */
.fe-dark-editor :deep(.w-e-full-screen-container) { background: #050a14; }
</style>
