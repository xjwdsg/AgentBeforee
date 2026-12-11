<template>
  <div class="layout-container">
    <!-- 侧边栏：历史记录 -->
    <div class="history-sidebar">
      <div class="sidebar-header">
        <div class="sidebar-title-row">
          <svg class="sidebar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"/>
            <polyline points="12 6 12 12 16 14"/>
          </svg>
          <h3>历史对话</h3>
        </div>
        <button class="new-chat-btn" @click="startNewChat" :disabled="status !== 'idle'">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          新对话
        </button>
      </div>
      <div class="history-list">
        <div 
          v-for="session in historyList" 
          :key="session.sessionId ?? session.id" 
          :class="['history-item', { active: currentSessionId === (session.sessionId ?? session.id) }]"
          @click="switchSession(session.sessionId ?? session.id)"
        >
          <svg class="history-item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
          <span class="history-title">{{ session.title }}</span>
          <button class="delete-btn" @click.stop="deleteSession(session.sessionId)" title="删除对话">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
            </svg>
          </button>
        </div>
        <div v-if="historyList.length === 0" class="history-empty">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
          <span>暂无历史对话</span>
        </div>
      </div>
    </div>

    <!-- 主聊天区域 -->
    <div class="main-chat-area">
      <div class="chat-container">
        <div class="chat-header">
          <h2>CodePilot AI · 智能编程助手</h2>
        </div>
        <div class="chat-messages" ref="messagesContainer">
          <!-- 新对话欢迎引导 -->
          <div v-if="messages.length === 0" class="welcome-screen">
            <div class="welcome-icon">
              <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="32" cy="32" r="30" stroke="#667eea" stroke-width="2" stroke-dasharray="6 4"/>
                <polygon points="26 16 26 48 46 32" fill="#667eea" opacity="0.15" stroke="#667eea" stroke-width="1.5" stroke-linejoin="round"/>
                <circle cx="34" cy="24" r="3" fill="#667eea" opacity="0.3"/>
                <circle cx="28" cy="38" r="2" fill="#764ba2" opacity="0.3"/>
                <circle cx="40" cy="36" r="2.5" fill="#667eea" opacity="0.25"/>
              </svg>
            </div>
            <h3 class="welcome-title">欢迎使用 CodePilot AI</h3>
            <p class="welcome-desc">您的全能编程伙伴，助力高效开发</p>
            <div class="feature-cards">
              <div class="feature-card">
                <div class="feature-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
                </div>
                <h4>智能编程问答</h4>
                <p>解答编程难题、调试错误、架构设计、算法优化等各类技术问题</p>
              </div>
              <div class="feature-card">
                <div class="feature-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/></svg>
                </div>
                <h4>代码生成与文件操作</h4>
                <p>自动化编写代码、创建项目文件、重构优化现有代码库</p>
              </div>
            </div>
            <p class="welcome-hint">👆 在下方输入您的问题或需求，开始高效编程之旅</p>
          </div>

          <div 
            v-for="(msg, index) in messages" 
            :key="index" 
            :class="['message', msg.isUser ? 'user-message' : 'ai-message']"
          >
            <div class="message-content">
              <div class="avatar">
                {{ msg.isUser ? '我' : 'AI' }}
              </div>
              <!-- 代码智能体：步骤 / 推理与最终答案分开展示（参考 DeepSeek 思考过程交互） -->
              <div v-if="!msg.isUser && msg.structured" class="agent-wrapper">
                <div class="agent-process">
                  <div class="agent-process-header" @click="msg.processOpen = !msg.processOpen">
                    <svg class="agent-process-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                      <rect x="4" y="4" width="16" height="12" rx="2"/>
                      <path d="M8 9h8M8 13h5"/>
                      <path d="M9 20h6M12 16v4"/>
                    </svg>
                    <span class="agent-process-title">CodePilot 执行过程</span>
                    <span class="agent-process-status" v-if="msg.status">{{ msg.status }}</span>
                    <span class="agent-process-toggle">{{ msg.processOpen ? '收起' : '展开' }}</span>
                  </div>
                  <div v-show="msg.processOpen" class="agent-process-body">
                    <div class="agent-status-line" v-if="msg.status">
                      <span class="status-dot" :class="{ running: !msg.done }"></span>
                      {{ msg.status }}
                    </div>
                    <div 
                      v-for="(step, i) in msg.steps" 
                      :key="i" 
                      class="agent-step"
                      :class="{ active: isStepActive(msg, i) }"
                    >
                      <div class="step-header">
                        <span class="step-badge" :class="{ active: isStepActive(msg, i), done: step.finished }">
                          {{ step.finished ? '✓' : (isStepActive(msg, i) ? '●' : i + 1) }}
                        </span>
                        <div class="step-text">
                          <span class="step-title" :title="step.step">{{ step.stepTitle || step.step }}</span>
                          <span class="step-tool" v-if="step.stepTool">
                            ⚙️ 调用了 {{ step.stepTool }}<template v-if="step.stepInput"> · 参数：{{ step.stepInput }}</template>
                          </span>
                        </div>
                        <span class="step-state" v-if="isStepActive(msg, i)">进行中</span>
                        <span class="step-state done" v-else-if="step.finished">完成</span>
                      </div>
                      <div class="step-reasoning" v-if="step.reasoning || isStepActive(msg, i)">
                        <pre class="step-reasoning-text">{{ step.reasoning }}<span v-if="isStepActive(msg, i)" class="cursor">|</span></pre>
                      </div>
                    </div>
                    <div v-if="msg.steps.length === 0 && !msg.done" class="agent-pending">
                      <span class="spinner"></span>正在分析任务并规划执行步骤...
                    </div>
                  </div>
                </div>

                <div v-if="msg.error" class="agent-error">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                    <circle cx="12" cy="12" r="10"/>
                    <line x1="12" y1="8" x2="12" y2="12"/>
                    <line x1="12" y1="16" x2="12.01" y2="16"/>
                  </svg>
                  <span>{{ msg.error }}</span>
                </div>

                <div v-if="msg.content" class="agent-answer">
                  <div class="agent-answer-label">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="16 18 22 12 16 6"/>
                      <polyline points="8 6 2 12 8 18"/>
                    </svg>
                    最终答案
                  </div>
                  <div v-html="md.render(msg.content)"></div>
                </div>
              </div>
              <!-- 普通聊天消息：AI 使用 Markdown，用户使用纯文本（渲染逻辑保持不变） -->
              <div 
                v-else 
                class="text" 
                v-html="renderMessage(msg, index)"
              ></div>
              <span v-if="msg.time" class="message-time">{{ msg.time }}</span>
            </div>
          </div>
          <!-- 状态为 thinking 时显示思考中 -->
          <div v-if="status === 'thinking'" class="message ai-message">
             <div class="message-content">
              <div class="avatar">AI</div>
              <div class="text typing">正在思考...</div>
            </div>
          </div>
        </div>

        <!-- 技能选择器：聊天前可多选已创建的 Skill -->
        <div v-if="skillsLoaded && skillsList.length > 0" class="skill-selector-bar">
          <span class="skill-selector-label">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
            使用技能
          </span>
          <el-select
            v-model="selectedSkills"
            class="skill-select"
            placeholder="选择已创建的技能（可多选）"
            multiple
            collapse-tags
            collapse-tags-tooltip
            filterable
            clearable
            popper-class="skill-select-popper"
          >
            <el-option v-for="s in skillsList" :key="s.id" :label="s.name" :value="s.id">
              <span class="skill-option-name">{{ s.name }}</span>
              <span class="skill-option-path">{{ s.storagePath || 'skills/' }}</span>
            </el-option>
          </el-select>
          <span v-if="selectedSkillInfo.length" class="skill-active-tag">🧠 已启用 {{ selectedSkillInfo.length }} 个：{{ selectedSkillInfo.map(s => s.name).join('、') }}</span>
          <span v-else class="skill-selector-hint">可选：可多选技能，AI 将按所选技能的 SKILL.md 指令回答</span>
        </div>

        <div class="chat-input-area">
          <div class="input-wrapper">
            <textarea
              v-model="inputMessage" 
              @keydown.enter.exact.prevent="sendMessage"
              @keydown.enter.shift.exact="inputMessage += '\n'"
              placeholder="输入您的问题，Enter 发送，Shift+Enter 换行..." 
              :disabled="status !== 'idle'"
              rows="1"
              ref="inputRef"
            ></textarea>
            <button 
              class="send-btn" 
              @click="sendMessage" 
              :disabled="status !== 'idle' || !inputMessage.trim()"
              title="发送 (Enter)"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="22" y1="2" x2="11" y2="13"/>
                <polygon points="22 2 15 22 11 13 2 9 22 2"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted } from 'vue';
import MarkdownIt from 'markdown-it';
import hljs from 'highlight.js';
import 'highlight.js/styles/atom-one-dark.css';
import request, { API_BASE_URL } from '../../utils/request.js';
import { ElMessage } from 'element-plus';
const md = new MarkdownIt({
  html: false,        // 安全：禁止原始 HTML
  breaks: true,       // 单个 \n 也换行，确保后端步骤输出正确显示
  linkify: true,      // 自动识别链接
  typographer: true,  // 智能引号、破折号等排版优化
  highlight: function (str, lang) {
    if (lang && hljs.getLanguage(lang)) {
      try {
        return '<pre class="hljs"><code>' +
          hljs.highlight(str, { language: lang }).value +
          '</code></pre>';
      } catch (__) {}
    }
    // 未指定语言或语言未知时，自动检测并高亮
    try {
      return '<pre class="hljs"><code>' +
        hljs.highlightAuto(str).value +
        '</code></pre>';
    } catch (__) {}
    // 最终兜底：纯文本转义
    return '<pre><code>' + md.utils.escapeHtml(str) + '</code></pre>';
  }
});

const messages = ref([
  { text: '你好！我是 CodePilot AI 智能编程助手。我可以帮您：\n\n🔹 **智能编程问答** — 解答编程难题、代码调试、架构设计、算法优化等技术问题\n🔹 **代码生成与文件操作** — 协助编写代码、创建文件、重构优化您的项目\n\n请直接输入您的问题或需求吧！', isUser: false },
]);
// 历史记录列表（初始为空，数据从后端加载）
const historyList = ref([]);
const currentSessionId = ref(null); // 当前选中的会话 ID，null 表示新对话或未保存的对话
const judge = ref(true);
const inputMessage = ref('');
// 状态: 'idle' (空闲), 'thinking' (思考中/请求中), 'streaming' (正在输出)
const status = ref('idle'); 
const messagesContainer = ref(null);

/* ---------------- 技能选择（聊天前可多选已创建的 Skill） ---------------- */
const skillsList = ref([]);
const skillsLoaded = ref(false);
const selectedSkills = ref([]); // 选中的技能 id 数组（支持多选）
// 由选中的 id 数组反查技能信息列表（name / storagePath）
const selectedSkillInfo = computed(() =>
  skillsList.value.filter((s) =>
    selectedSkills.value.some((id) => String(id) === String(s.id))
  )
);

// 加载当前用户的技能列表（GET /api/skills → 扁平列表 [{ id, name, storage_path }]）
const loadSkills = async () => {
  try {
    const res = await request.get('/api/skills');
    if (res.data.code === 200) {
      skillsList.value = (res.data.data || []).map((s) => ({
        id: s.id,
        name: s.name,
        storagePath: s.storage_path || ''
      }));
    }
  } catch (e) {
    // 技能列表不可用（后端未启动/无权限）时静默隐藏选择器
  } finally {
    skillsLoaded.value = true;
  }
};
const startNewChat = async () => {
   const newSessionId = await getSessionId();
   if (!newSessionId) {
     ElMessage.error('会话创建失败，请稍后重试');
     return;
   }
   judge.value = false;
   currentSessionId.value = newSessionId; // 后端直接返回新的 sessionId 数字
   messages.value = [];
};

const switchSession = (id) => {
  if (status.value !== 'idle') return;
    currentSessionId.value = id;
    request.get(`/sessions/${id}/messages`).then(res => {
      if (res.data.code === 200) {
        const data = Array.isArray(res.data.data) ? [...res.data.data] : [];
        // 按 createTime 升序排序，保证对话内容按时间顺序渲染（最早的在前）
        data.sort((a, b) => {
          const ta = a.createTime ? new Date(a.createTime).getTime() : 0;
          const tb = b.createTime ? new Date(b.createTime).getTime() : 0;
          return ta - tb;
        });
        messages.value = data.map(msg => ({
          text: msg.content ?? '',          // 后端消息内容字段 content
          isUser: msg.role === 1,           // 用户为 1，AI 为 0
          time: formatTime(msg.createTime)  // 格式化时间用于展示
        }));
        scrollToBottom();
      } else {
        ElMessage.error('加载对话失败');
      }
    }).catch(() => {
      ElMessage.error('加载对话失败');
    });
    scrollToBottom();
};

// 将后端 LocalDateTime 字符串格式化为 "YYYY-MM-DD HH:mm"
const formatTime = (timeStr) => {
  if (!timeStr) return '';
  const d = new Date(timeStr);
  if (isNaN(d.getTime())) return '';
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const deleteSession = async (id) => {
    console.log('正在删除会话 ID:', id);
    try {
      const res = await request.delete(`/sessions/${id}`);
      if (res.data.code === 200) {
        ElMessage.success('会话删除成功');
        await getHistory(); // 刷新历史列表
        // 左侧历史对话全部删除完后，自动清空当前消息并显示欢迎引导页
        if (historyList.value.length === 0) {
          messages.value = [];
          currentSessionId.value = null;
          judge.value = true;
        }
      } else {
        ElMessage.error(res.data.msg || '会话删除失败');
      }
    } catch {
      ElMessage.error('会话删除失败');
    }
};

const saveToHistory = () => {
    // 简单的自动保存逻辑
    if (!currentSessionId.value) {
        // 创建新会话
        const firstUserMsg = messages.value.find(m => m.isUser);
        if (firstUserMsg) { 
            const newId = Date.now();
            const title = firstUserMsg.text.slice(0, 15) || '新对话';
            
            const newSession = {
                id: newId,
                title: title,
                messages: JSON.parse(JSON.stringify(messages.value))
            };
            historyList.value.unshift(newSession);
            currentSessionId.value = newId;
        }
    } else {
        // 更新现有会话
        const index = historyList.value.findIndex(item => item.id === currentSessionId.value);
        if (index !== -1) {
             historyList.value[index].messages = JSON.parse(JSON.stringify(messages.value));
             // 将当前会话移动到最前
             const session = historyList.value.splice(index, 1)[0];
             historyList.value.unshift(session);
        }
    }
};

const scrollToBottom = () => {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight;
    }
  });
};

const saveMessageToBackend = async (role, content) => {
  try {
    await request.post(
      '/saveMessage',
      {
        sessionId: currentSessionId.value,
        role,
        content
      }
    );
  } catch (err) {
    console.error('保存消息失败:', err);
    ElMessage.warning('消息保存失败，但不影响当前对话显示');
  }
};

const getSessionId = async () => {
  try {
    const res = await request.get('/sessions/next');
    if (res.data.code === 200) {
      console.log('新会话 ID 获取成功:', res.data.data);
      return res.data.data;
    }

    ElMessage.error('会话创建失败');
    return null;
  } catch {
    ElMessage.error('会话创建失败');
    return null;
  }
};
async function saveSessionToBackend(currentSessionId, userText){
    request.post('/sessions', 
        {
            sessionId: currentSessionId,
            title: userText.slice(0, 15) || '新对话'
        }
    ).then(res => {
        if (res.data.code === 200) {
            console.log('会话信息保存成功');
        } else {
            console.error('会话信息保存失败');
            ElMessage.error('会话信息保存失败');
        }
    }).catch(() => {
        console.error('会话信息保存失败');
        ElMessage.error('会话信息保存失败');
    });
}
const sendMessage = async () => {
  if (!inputMessage.value.trim() || status.value !== 'idle') return;
  if (currentSessionId.value === null) {
    // 如果当前没有会话，先复用 startNewChat 的建会话流程
    console.log('正在创建新会话...');
    await startNewChat();
    console.log('会话创建完成，ID:', currentSessionId.value);
    if (!currentSessionId.value) {
      ElMessage.error('会话创建失败，请稍后重试');
      return;
    }
    console.log('新会话 ID:', currentSessionId.value);
  }
  const userText = inputMessage.value;
  messages.value.push({ text: userText, isUser: true });
  inputMessage.value = '';
  
  status.value = 'thinking';
  scrollToBottom();

  const aiMessage = { text: '', isUser: false };

  try {
    if(!judge.value){
      await saveSessionToBackend(currentSessionId.value, userText); // 保存会话信息到后端
      judge.value = true;
    }
    console.log(currentSessionId.value);
    // await saveMessageToBackend(1, userText);   // 已注释：不再单独调用 saveMessage 保存用户消息
    await fetchStreamResponse(userText, aiMessage);
    // ✅ 流式输出完成后立即切换到 idle，触发 Markdown 渲染
    status.value = 'idle';
    // 保存 AI 回复到后端（不阻塞 Markdown 渲染）
    // await saveMessageToBackend(0, aiMessage.text);   // 已注释：不再单独调用 saveMessage 保存 AI 回复
    
  } catch (err) {
    console.error(err);
    status.value = 'idle';
    // 优先展示可读错误文案（如 429 限流提示），无则回退通用文案
    const reason = (err && err.message) || '抱歉，服务暂时不可用。';
    messages.value.push({ text: reason, isUser: false });
  } finally {
    saveToHistory(); // 每次对话结束后保存并更新历史列表状态
    getHistory(); // 刷新历史列表，确保最新会话状态显示正确
    scrollToBottom();
  }
};


// 后端代码智能体流式事件类型
const AGENT_EVENT_TYPES = ['step_start', 'reasoning', 'step_end', 'status', 'content', 'done', 'error'];

// 从原始缓冲中尽量提取完整的 JSON 事件对象（正确处理字符串内部的 { } 与转义符），
// 返回 { events, rest }：events 为已解析的完整事件，rest 为尚未消费的剩余字节
const extractJsonEvents = (raw) => {
  const events = [];
  let rest = raw;
  while (true) {
    const start = rest.indexOf('{');
    if (start === -1) break;
    let depth = 0;
    let inString = false;
    let escaped = false;
    let end = -1;
    for (let i = start; i < rest.length; i++) {
      const ch = rest[i];
      if (inString) {
        if (escaped) escaped = false;
        else if (ch === '\\') escaped = true;
        else if (ch === '"') inString = false;
        continue;
      }
      if (ch === '"') { inString = true; continue; }
      if (ch === '{') depth++;
      else if (ch === '}') {
        depth--;
        if (depth === 0) { end = i; break; }
      }
    }
    if (end === -1) break; // 对象尚未完整到达，等待后续分片
    try {
      events.push(JSON.parse(rest.substring(start, end + 1)));
    } catch (e) {
      break;
    }
    rest = rest.substring(end + 1);
  }
  return { events, rest };
};

// 判断流式返回类型：'text'=普通聊天，'code'=代码智能体（结构化事件），null=尚未确定
const detectStreamMode = (raw) => {
  const trimmed = raw.replace(/^\s+/, '');
  if (!trimmed) return null;
  if (trimmed[0] !== '{') return 'text';
  const { events } = extractJsonEvents(trimmed);
  if (events.length === 0) return null; // 首个 JSON 尚未完整，继续等待
  const first = events[0];
  return (first && typeof first.type === 'string' && AGENT_EVENT_TYPES.includes(first.type)) ? 'code' : 'text';
};

// 常用工具的友好中文描述（未知工具则回退显示原始工具名）
const TOOL_DESC_MAP = {
  list_dir: '列出目录',
  create_file: '创建文件',
  create_directory: '创建目录',
  read_file: '读取文件',
  replace_string_in_file: '修改文件内容',
  multi_replace_string_in_file: '批量修改文件',
  grep_search: '搜索代码',
  file_search: '查找文件',
  fetch_webpage: '获取网页内容',
  run_in_terminal: '执行终端命令',
  get_errors: '检查编译错误',
};

// 尝试把步骤中的字符串解析为 JSON 对象，失败返回 null
const parseStepJson = (raw) => {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (trimmed[0] !== '{') return null;
  try {
    const obj = JSON.parse(trimmed);
    return obj && typeof obj === 'object' ? obj : null;
  } catch (e) {
    return null;
  }
};

// 将后端步骤里的结构化 JSON（如 {"step":1,"tool":"list_dir","input":".","goal":"查看当前工作目录结构"}）
// 转换成自然语言展示：目标作为标题，工具与参数作为副行；无法解析时原样返回
const humanizeStep = (raw) => {
  const obj = parseStepJson(raw);
  if (!obj) return { title: raw || '', tool: '', input: '' };
  const goal = obj.goal || obj.target || obj.objective || obj.目标 || '';
  const tool = obj.tool || obj.toolName || obj.action || obj.工具 || '';
  const toolText = tool ? (TOOL_DESC_MAP[tool] || tool) : '';
  const inputVal = obj.input !== undefined && obj.input !== null ? obj.input
    : (obj.args !== undefined && obj.args !== null ? obj.args : '');
  const inputText = typeof inputVal === 'object' ? JSON.stringify(inputVal) : String(inputVal);
  return {
    title: goal || raw || '',
    tool: toolText,
    input: inputText
  };
};

// 判断某个步骤是否为“当前正在执行”的步骤（用于高亮 / 光标）
const isStepActive = (msg, i) => {
  const step = msg.steps && msg.steps[i];
  return !!step && !step.finished && !msg.done && i === msg.steps.length - 1;
};

const fetchStreamResponse = async (prompt, messageObj) => {
  try {
    let url = `${API_BASE_URL}/chat?prompt=${encodeURIComponent(prompt)}&sessionId=${encodeURIComponent(currentSessionId.value ?? '')}`;
    // 若已选择技能，为每个选中的技能附带 id 与 storagePath 参数（后端据此加载对应 SKILL.md 作为系统指令）
    // 多选时 URL 形如：&id=1&id=2&storagePath=skills/a&storagePath=skills/b，后端可用 List 参数接收
    selectedSkillInfo.value.forEach((s) => {
      url += `&id=${encodeURIComponent(s.id)}`;
      if (s.storagePath) {
        url += `&storagePath=${encodeURIComponent(s.storagePath)}`;
      }
    });
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'authorization': localStorage.getItem('token')
      }
    });

    if (response.status === 401) {
      // token 缺失/过期：清登录态跳登录页
      localStorage.removeItem('token');
      window.location.href = '/login';
      throw new Error('登录已过期');
    }
    if (response.status === 429) {
      // 限流命中：后端返回 HTTP 429，给用户明确提示
      throw new Error('请求过于频繁，请稍后再试');
    }
    if (!response.ok) throw new Error(response.statusText);
    if (!response.body) throw new Error('ReadableStream not supported');

    status.value = 'streaming';
    messages.value.push(messageObj);
    // 关键修正：获取数组中的响应式代理对象
    const reactiveMsg = messages.value[messages.value.length - 1];
    scrollToBottom();

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    let rawBuffer = '';
    let mode = null;      // null=未确定, 'text'=普通聊天, 'code'=代码智能体
    let textBuffer = '';
    let isReading = true;

    // 普通文本模式：使用 requestAnimationFrame 保证 UI 更新频率平滑（约60fps），逻辑保持不变
    const flushBuffer = () => {
      if (textBuffer) {
        reactiveMsg.text += textBuffer;
        textBuffer = '';
        scrollToBottom();
      }
      if (isReading || textBuffer) {
        requestAnimationFrame(flushBuffer);
      }
    };
    requestAnimationFrame(flushBuffer);

    // 进入代码智能体模式时初始化结构化字段（步骤 / 推理 / 最终答案分开存储）
    const initStructured = () => {
      reactiveMsg.structured = true;
      reactiveMsg.processOpen = true;
      reactiveMsg.steps = [];
      reactiveMsg.status = '';
      reactiveMsg.error = '';
      reactiveMsg.content = '';
      reactiveMsg.done = false;
    };

    // 处理单个结构化事件，更新对应的步骤 / 推理 / 最终答案
    const handleAgentEvent = (event) => {
      const type = event.type;
      const content = event.content || '';
      switch (type) {
        case 'step_start': {
          const rawStep = event.step || `步骤 ${event.index || (reactiveMsg.steps.length + 1)}`;
          const humanized = humanizeStep(rawStep);
          reactiveMsg.steps.push({
            step: rawStep,            // 原始内容（仅用于悬浮提示）
            stepTitle: humanized.title, // 自然语言标题（目标）
            stepTool: humanized.tool,   // 调用的工具（友好描述）
            stepInput: humanized.input, // 工具参数
            reasoning: '',
            finished: false
          });
          break;
        }
        case 'reasoning':
          if (reactiveMsg.steps.length > 0) {
            reactiveMsg.steps[reactiveMsg.steps.length - 1].reasoning += content;
          }
          break;
        case 'step_end':
          if (reactiveMsg.steps.length > 0) {
            reactiveMsg.steps[reactiveMsg.steps.length - 1].finished = true;
          }
          break;
        case 'status':
          reactiveMsg.status = content;
          break;
        case 'content':
          reactiveMsg.content += content;
          break;
        case 'error':
          reactiveMsg.error = content;
          break;
        case 'done':
          reactiveMsg.done = true;
          break;
      }
      scrollToBottom();
    };

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      rawBuffer += decoder.decode(value, { stream: true });

      if (mode === null) {
        mode = detectStreamMode(rawBuffer);
        if (mode === 'code') initStructured();
      }

      if (mode === 'text') {
        textBuffer += rawBuffer;
        rawBuffer = '';
      } else if (mode === 'code') {
        const { events, rest } = extractJsonEvents(rawBuffer);
        rawBuffer = rest;
        events.forEach(handleAgentEvent);
      }
    }

    // 流结束：处理残留数据
    if (mode === null) {
      mode = detectStreamMode(rawBuffer);
      if (mode === 'code') initStructured();
    }
    if (mode === 'text' || mode === null) {
      // 普通文本（或无法识别的兜底）：同步写入剩余内容，避免 RAF 竞态
      if (textBuffer) {
        reactiveMsg.text += textBuffer;
        textBuffer = '';
      }
      if (rawBuffer) {
        reactiveMsg.text += rawBuffer;
        rawBuffer = '';
      }
    } else if (mode === 'code') {
      const { events } = extractJsonEvents(rawBuffer);
      events.forEach(handleAgentEvent);
    }
    isReading = false;
  } catch (err) {
    if (status.value === 'streaming') {
      // 出错时同样需要更新响应式对象
      const reactiveMsg = messages.value[messages.value.length - 1];
      if (reactiveMsg.structured) {
        reactiveMsg.error = reactiveMsg.error || ('连接中断: ' + err.message);
        reactiveMsg.done = true;
      } else {
        reactiveMsg.text += '\n[连接中断: ' + err.message + ']';
      }
    } else {
      throw err;
    }
  }
};

const renderMessage = (msg, index) => {
  // 对用户消息：纯文本（转义 HTML 后保留换行）
  if (msg.isUser) {
    const escaped = msg.text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    return escaped;
  }

  // 正在流式输出的最后一条 AI 消息：纯文本 + 光标
  // 因为不完整的 Markdown（如未闭合的 **bold、```code```）会严重破坏排版
  const isStreamingLast = index === messages.value.length - 1 && status.value === 'streaming';
  if (isStreamingLast) {
    const escaped = msg.text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\n/g, '<br>');
    return escaped + '<span class="cursor">|</span>';
  }

  // 非流式或历史消息：完整 Markdown 渲染
  return md.render(msg.text);
};

onMounted(() => {
   // 初始化时可以加载默认会话或保持空白
  // startNewChat(); // 如果希望一开始就有一个默认对话，可以取消注释
  getHistory();
  loadSkills();
  scrollToBottom();
});
const getHistory = async () => {
  try {
    const res = await request.get('/sessions');

    if (res.data.code === 200) {
      historyList.value = res.data.data;
    } else {
      ElMessage.error('历史记录加载失败');
    }
  } catch {
    ElMessage.error('历史记录加载失败');
  }
};
</script>

<style scoped>
.layout-container {
  display: flex;
  height: 100%;
  background: radial-gradient(ellipse at center, #0a0f1e 0%, #050a14 100%);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 0 40px rgba(0, 255, 255, 0.06), inset 0 0 40px rgba(0, 255, 255, 0.02);
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  border: 1px solid rgba(0, 255, 255, 0.12);
}

/* ========== 侧边栏样式 ========== */
.history-sidebar {
  width: 270px;
  background: rgba(6, 10, 24, 0.95);
  backdrop-filter: blur(10px);
  color: #d0d0e0;
  display: flex;
  flex-direction: column;
  position: relative;
  z-index: 2;
  border-right: 1px solid rgba(0, 255, 255, 0.1);
  box-shadow: 2px 0 20px rgba(0, 0, 0, 0.4);
}

.sidebar-header {
  padding: 20px 16px;
  border-bottom: 1px solid rgba(0, 255, 255, 0.08);
}

.sidebar-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
}

.sidebar-icon {
  width: 20px;
  height: 20px;
  color: #00ffff;
  filter: drop-shadow(0 0 4px rgba(0, 255, 255, 0.4));
  flex-shrink: 0;
}

.sidebar-header h3 {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: #00ffff;
  letter-spacing: 2px;
  text-shadow: 0 0 8px rgba(0, 255, 255, 0.3);
}

.new-chat-btn {
  width: 100%;
  padding: 10px;
  background: rgba(0, 255, 255, 0.08);
  color: #00ffff;
  border: 1px solid rgba(0, 255, 255, 0.25);
  border-radius: 10px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  letter-spacing: 1px;
  transition: all 0.3s;
  font-family: inherit;
}

.new-chat-btn svg {
  width: 16px;
  height: 16px;
}

.new-chat-btn:hover:not(:disabled) {
  background: rgba(0, 255, 255, 0.16);
  box-shadow: 0 0 20px rgba(0, 255, 255, 0.2);
  border-color: #00ffff;
  transform: translateY(-1px);
}

.new-chat-btn:disabled {
  background: rgba(255,255,255,0.03);
  color: #444;
  border-color: rgba(255,255,255,0.05);
  cursor: not-allowed;
  box-shadow: none;
  transform: none;
}

.history-list {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.history-list::-webkit-scrollbar {
  width: 4px;
}

.history-list::-webkit-scrollbar-thumb {
  background: rgba(0, 255, 255, 0.15);
  border-radius: 2px;
}

.history-list::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.2);
}

.chat-messages::-webkit-scrollbar {
  width: 4px;
}

.chat-messages::-webkit-scrollbar-thumb {
  background: rgba(0, 255, 255, 0.15);
  border-radius: 2px;
}

.chat-messages::-webkit-scrollbar-track {
  background: transparent;
}

.history-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 12px;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 13px;
  border: 1px solid transparent;
  position: relative;
}

.history-item-icon {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  color: rgba(0, 255, 255, 0.35);
  transition: color 0.2s;
}

.history-item:hover {
  background: rgba(0, 255, 255, 0.05);
  border-color: rgba(0, 255, 255, 0.08);
}

.history-item:hover .history-item-icon {
  color: rgba(0, 255, 255, 0.7);
  filter: drop-shadow(0 0 3px rgba(0, 255, 255, 0.3));
}

.history-item.active {
  background: rgba(0, 255, 255, 0.08);
  border-color: rgba(0, 255, 255, 0.2);
  box-shadow: 0 0 12px rgba(0, 255, 255, 0.06);
}

.history-item.active .history-item-icon {
  color: #00ffff;
  filter: drop-shadow(0 0 4px rgba(0, 255, 255, 0.4));
}

.history-title {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
  color: rgba(180, 200, 230, 0.7);
}

.history-item.active .history-title {
  color: #c8e8ff;
  font-weight: 500;
}

.delete-btn {
  width: 28px;
  height: 28px;
  padding: 0;
  background: none;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: all 0.2s;
  color: rgba(255, 100, 100, 0.5);
  flex-shrink: 0;
}

.delete-btn svg {
  width: 16px;
  height: 16px;
}

.history-item:hover .delete-btn {
  opacity: 1;
}

.delete-btn:hover {
  background: rgba(255, 80, 80, 0.15);
  color: #ff5555;
}

.history-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 40px 20px;
  color: rgba(0, 255, 255, 0.3);
  font-size: 13px;
  text-align: center;
}

.history-empty svg {
  width: 40px;
  height: 40px;
  opacity: 0.3;
}

/* Main Content Styles */
.main-chat-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: relative;
  background: 
    linear-gradient(rgba(0, 255, 255, 0.015) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0, 255, 255, 0.015) 1px, transparent 1px);
  background-size: 30px 30px;
}

.main-chat-area::before {
  content: '';
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(
    0deg,
    transparent,
    transparent 2px,
    rgba(0, 255, 255, 0.01) 2px,
    rgba(0, 255, 255, 0.01) 4px
  );
  pointer-events: none;
  z-index: 1;
  animation: scanMove 4s linear infinite;
}

@keyframes scanMove {
  0% { transform: translateY(-100%); }
  100% { transform: translateY(100%); }
}

.chat-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: transparent;
  box-sizing: border-box;
  position: relative;
  z-index: 2;
}

.chat-header {
  background: rgba(0, 255, 255, 0.06);
  border-bottom: 1px solid rgba(0, 255, 255, 0.12);
  color: #00ffff;
  padding: 15px;
  text-align: center;
  backdrop-filter: blur(8px);
}

.chat-header h2 {
  margin: 0;
  font-size: 1.1rem;
  letter-spacing: 3px;
  text-shadow: 0 0 10px rgba(0, 255, 255, 0.4);
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 15px;
}

/* ========== 新对话欢迎引导 ========== */
.welcome-screen {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 30px 20px;
  animation: fadeInUp 0.5s ease-out;
}

@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(15px); }
  to { opacity: 1; transform: translateY(0); }
}

.welcome-icon {
  width: 90px;
  height: 90px;
  margin-bottom: 20px;
  filter: drop-shadow(0 0 20px rgba(0, 255, 255, 0.3));
}

.welcome-icon svg {
  width: 100%;
  height: 100%;
}

.welcome-icon :deep(circle) {
  stroke: #00ffff !important;
}

.welcome-icon :deep(polygon) {
  fill: rgba(0, 255, 255, 0.1) !important;
  stroke: #00ffff !important;
}

.welcome-title {
  font-size: 22px;
  font-weight: 700;
  color: #00ffff;
  letter-spacing: 4px;
  text-shadow: 0 0 15px rgba(0, 255, 255, 0.4);
  margin: 0 0 6px 0;
}

.welcome-desc {
  font-size: 14px;
  color: rgba(0, 255, 255, 0.45);
  letter-spacing: 2px;
  margin: 0 0 28px 0;
}

.feature-cards {
  display: flex;
  gap: 16px;
  max-width: 560px;
  width: 100%;
}

.feature-card {
  flex: 1;
  background: rgba(0, 20, 40, 0.5);
  border: 1px solid rgba(0, 255, 255, 0.12);
  border-radius: 12px;
  padding: 20px 16px;
  text-align: center;
  transition: all 0.3s;
  cursor: default;
  backdrop-filter: blur(5px);
}

.feature-card:hover {
  border-color: rgba(0, 255, 255, 0.35);
  box-shadow: 0 0 25px rgba(0, 255, 255, 0.1);
  transform: translateY(-2px);
  background: rgba(0, 30, 60, 0.6);
}

.feature-icon {
  width: 40px;
  height: 40px;
  margin: 0 auto 12px;
  background: rgba(0, 255, 255, 0.08);
  border: 1px solid rgba(0, 255, 255, 0.15);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #00ffff;
}

.feature-icon svg {
  width: 22px;
  height: 22px;
}

.feature-card h4 {
  font-size: 15px;
  font-weight: 600;
  color: #c8e4ff;
  margin: 0 0 8px 0;
}

.feature-card p {
  font-size: 12px;
  color: rgba(180, 200, 230, 0.5);
  line-height: 1.6;
  margin: 0;
}

.welcome-hint {
  margin-top: 28px;
  font-size: 13px;
  color: rgba(0, 255, 255, 0.25);
  letter-spacing: 1px;
}

.message {
  display: flex;
  max-width: 80%;
}

.user-message {
  align-self: flex-end;
  flex-direction: row-reverse;
}

.ai-message {
  align-self: flex-start;
}

.message-content {
  display: flex;
  align-items: flex-start; /* Align avatar to top */
  gap: 10px;
}

.user-message .message-content {
  flex-direction: row-reverse;
  /* keep user avatar at bottom if desired, or remove this to align top too. 
     Usually consistent top alignment is better, but user asked for AI.
     Let's keep user at bottom for contrast or just let it follow flex-start?
     Let's follow flex-start (top) for both as it is cleaner for long texts.
  */
}

.avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: bold;
  flex-shrink: 0;
  margin-top: 5px;
  font-family: 'Courier New', monospace;
  letter-spacing: 1px;
}

.ai-message .avatar {
  background: rgba(0, 255, 255, 0.12);
  border: 1px solid rgba(0, 255, 255, 0.3);
  color: #00ffff;
  box-shadow: 0 0 12px rgba(0, 255, 255, 0.15);
}

.user-message .avatar {
  background: rgba(0, 255, 136, 0.12);
  border: 1px solid rgba(0, 255, 136, 0.3);
  color: #00ff88;
  box-shadow: 0 0 12px rgba(0, 255, 136, 0.15);
}

.text {
  background: rgba(0, 20, 40, 0.5);
  backdrop-filter: blur(8px);
  padding: 10px 15px;
  border-radius: 18px;
  line-height: 1.5;
  font-size: 14px;
  color: #c8ddf0;
}

.user-message .text {
  background: rgba(0, 40, 30, 0.5);
  border: 1px solid rgba(0, 255, 136, 0.2);
  border-top-right-radius: 4px;
  border-bottom-right-radius: 18px;
  box-shadow: 0 0 10px rgba(0, 255, 136, 0.06);
}

.ai-message .text {
  background: rgba(0, 20, 40, 0.5);
  border: 1px solid rgba(0, 255, 255, 0.15);
  border-top-left-radius: 4px;
  border-bottom-left-radius: 18px;
  box-shadow: 0 0 10px rgba(0, 255, 255, 0.06);
}

.typing {
  font-style: italic;
  color: rgba(0, 255, 255, 0.6);
  animation: typingPulse 1.5s ease-in-out infinite;
}

@keyframes typingPulse {
  0%, 100% { opacity: 0.4; }
  50% { opacity: 1; }
}

.chat-input-area {
  padding: 16px 20px;
  background: rgba(0, 10, 30, 0.6);
  backdrop-filter: blur(10px);
  border-top: 1px solid rgba(0, 255, 255, 0.1);
}

.input-wrapper {
  display: flex;
  align-items: flex-end;
  gap: 10px;
  background: rgba(0, 20, 40, 0.5);
  border: 1px solid rgba(0, 255, 255, 0.15);
  border-radius: 16px;
  padding: 6px 6px 6px 16px;
  transition: all 0.3s;
}

.input-wrapper:focus-within {
  border-color: rgba(0, 255, 255, 0.5);
  background: rgba(0, 30, 60, 0.6);
  box-shadow: 0 0 20px rgba(0, 255, 255, 0.1);
}

textarea {
  flex: 1;
  border: none;
  outline: none;
  resize: none;
  font-size: 14px;
  line-height: 1.5;
  padding: 10px 0;
  font-family: inherit;
  background: transparent;
  color: #c8ddf0;
  max-height: 120px;
  min-height: 22px;
}

textarea::placeholder {
  color: rgba(0, 255, 255, 0.2);
  letter-spacing: 1px;
}

textarea:disabled {
  color: rgba(255, 255, 255, 0.2);
  cursor: not-allowed;
}

.send-btn {
  width: 38px;
  height: 38px;
  padding: 0;
  background: rgba(0, 255, 255, 0.1);
  color: #00ffff;
  border: 1px solid rgba(0, 255, 255, 0.3);
  border-radius: 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s;
  flex-shrink: 0;
}

.send-btn svg {
  width: 18px;
  height: 18px;
}

.send-btn:hover:not(:disabled) {
  background: rgba(0, 255, 255, 0.2);
  border-color: #00ffff;
  box-shadow: 0 0 20px rgba(0, 255, 255, 0.3);
  transform: scale(1.05);
}

.send-btn:active:not(:disabled) {
  transform: scale(0.95);
}

.send-btn:disabled {
  background: rgba(255, 255, 255, 0.03);
  border-color: rgba(255, 255, 255, 0.05);
  color: rgba(255, 255, 255, 0.15);
  cursor: not-allowed;
  box-shadow: none;
}

/* Markdown 样式修饰 */
.text :deep(h1),
.text :deep(h2),
.text :deep(h3),
.text :deep(h4),
.text :deep(h5),
.text :deep(h6) {
  margin: 8px 0;
  color: #00ffff;
}
.text :deep(a) {
  color: #00ffff;
  text-decoration: underline;
}
.text :deep(p) {
  margin: 0 0 8px 0;
}
.text :deep(p:last-child) {
  margin-bottom: 0;
}
.text :deep(pre) {
  background: rgba(0, 10, 30, 0.8);
  border: 1px solid rgba(0, 255, 255, 0.15);
  color: #abb2bf;
  padding: 10px;
  border-radius: 6px;
  overflow-x: auto;
  font-family: Consolas, Monaco, 'Andale Mono', 'Ubuntu Mono', monospace;
  margin: 8px 0;
}
.text :deep(code) {
  background: rgba(0, 255, 255, 0.08);
  padding: 2px 4px;
  border-radius: 3px;
  font-family: inherit;
  font-size: 0.9em;
  color: #00ff88;
}
.text :deep(pre code) {
  background: none;
  padding: 0;
  color: inherit;
  font-size: inherit;
}
.text :deep(ul), .text :deep(ol) {
  margin: 8px 0;
  padding-left: 20px;
}
.text :deep(blockquote) {
  margin: 8px 0;
  padding-left: 10px;
  border-left: 3px solid rgba(0, 255, 255, 0.3);
  color: rgba(200, 220, 240, 0.6);
}
/* Scrollbar styling */
.chat-messages::-webkit-scrollbar {
  width: 6px;
}

.chat-messages::-webkit-scrollbar-track {
  background: #f1f1f1;
}

.chat-messages::-webkit-scrollbar-thumb {
  background: #ccc;
  border-radius: 3px;
}

/* Cursor Blink Animation */
.cursor {
  display: inline-block;
  width: 2px;
  height: 1em;
  background-color: #333;
  vertical-align: text-bottom;
  margin-left: 2px;
  animation: blink 1s step-end infinite;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
}

/* ========== 代码智能体（结构化步骤流）样式 ========== */
.agent-wrapper {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.agent-process {
  background: rgba(8, 14, 30, 0.8);
  border: 1px solid rgba(0, 255, 255, 0.16);
  border-radius: 14px;
  overflow: hidden;
  backdrop-filter: blur(8px);
  box-shadow: 0 0 18px rgba(0, 255, 255, 0.05);
}

.agent-process-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  cursor: pointer;
  background: linear-gradient(90deg, rgba(0, 255, 255, 0.08), rgba(118, 75, 162, 0.08));
  border-bottom: 1px solid rgba(0, 255, 255, 0.1);
  user-select: none;
  transition: background 0.2s;
}
.agent-process-header:hover {
  background: rgba(0, 255, 255, 0.13);
}

.agent-process-icon {
  width: 18px;
  height: 18px;
  color: #00ffff;
  flex-shrink: 0;
  filter: drop-shadow(0 0 4px rgba(0, 255, 255, 0.4));
}

.agent-process-title {
  font-size: 13px;
  font-weight: 600;
  color: #00ffff;
  letter-spacing: 1px;
  white-space: nowrap;
}

.agent-process-status {
  margin-left: auto;
  font-size: 12px;
  color: rgba(0, 255, 255, 0.7);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 45%;
}

.agent-process-toggle {
  font-size: 12px;
  color: rgba(180, 200, 230, 0.5);
  flex-shrink: 0;
}

.agent-process-body {
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.agent-status-line {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: rgba(200, 220, 240, 0.75);
  padding: 6px 10px;
  background: rgba(0, 255, 255, 0.05);
  border: 1px solid rgba(0, 255, 255, 0.1);
  border-radius: 8px;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #00ff88;
  flex-shrink: 0;
}
.status-dot.running {
  background: #00ffff;
  animation: statusPulse 1s ease-in-out infinite;
}
@keyframes statusPulse {
  0%, 100% { opacity: 0.3; transform: scale(0.8); }
  50% { opacity: 1; transform: scale(1.2); }
}

.agent-step {
  background: rgba(0, 20, 40, 0.5);
  border: 1px solid rgba(0, 255, 255, 0.1);
  border-radius: 10px;
  overflow: hidden;
  transition: border-color 0.3s, box-shadow 0.3s;
}
.agent-step.active {
  border-color: rgba(0, 255, 255, 0.45);
  box-shadow: 0 0 16px rgba(0, 255, 255, 0.12);
}

.step-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
}

.step-badge {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  flex-shrink: 0;
  background: rgba(0, 255, 255, 0.1);
  border: 1px solid rgba(0, 255, 255, 0.3);
  color: #00ffff;
}
.step-badge.active {
  animation: badgePulse 1.2s ease-in-out infinite;
}
.step-badge.done {
  background: rgba(0, 255, 136, 0.12);
  border-color: rgba(0, 255, 136, 0.4);
  color: #00ff88;
}
@keyframes badgePulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(0, 255, 255, 0.4); }
  50% { box-shadow: 0 0 0 5px rgba(0, 255, 255, 0); }
}

.step-text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.step-title {
  font-size: 13px;
  color: #c8ddf0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.step-tool {
  font-size: 11px;
  color: rgba(0, 255, 255, 0.55);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.step-state {
  font-size: 11px;
  color: #00ffff;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 4px;
}
.step-state.done {
  color: #00ff88;
}

.step-reasoning {
  border-top: 1px dashed rgba(0, 255, 255, 0.12);
  padding: 8px 12px 10px;
  background: rgba(0, 8, 20, 0.5);
}

.step-reasoning-text {
  margin: 0;
  font-family: Consolas, Monaco, 'Courier New', monospace;
  font-size: 12px;
  line-height: 1.55;
  color: rgba(160, 200, 230, 0.85);
  white-space: pre-wrap;
  word-break: break-word;
}
.step-reasoning-text .cursor {
  background-color: #00ffff;
  box-shadow: 0 0 6px rgba(0, 255, 255, 0.6);
}

.agent-pending {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  color: rgba(0, 255, 255, 0.7);
  padding: 8px 4px;
}

.spinner {
  width: 14px;
  height: 14px;
  border: 2px solid rgba(0, 255, 255, 0.2);
  border-top-color: #00ffff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  flex-shrink: 0;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}

.agent-error {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 10px 12px;
  font-size: 13px;
  color: #ff8888;
  background: rgba(255, 60, 60, 0.08);
  border: 1px solid rgba(255, 80, 80, 0.3);
  border-radius: 10px;
}
.agent-error svg {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  margin-top: 1px;
}

.agent-answer {
  background: rgba(0, 20, 40, 0.5);
  border: 1px solid rgba(0, 255, 255, 0.2);
  border-top-left-radius: 4px;
  border-bottom-left-radius: 18px;
  border-bottom-right-radius: 18px;
  padding: 12px 16px;
  box-shadow: 0 0 14px rgba(0, 255, 255, 0.08);
  color: #c8ddf0;
}

.agent-answer-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 600;
  color: #00ffff;
  margin-bottom: 8px;
  letter-spacing: 1px;
}
.agent-answer-label svg {
  width: 14px;
  height: 14px;
}

/* 最终答案内的 Markdown 样式（与普通消息一致） */
.agent-answer :deep(h1),
.agent-answer :deep(h2),
.agent-answer :deep(h3),
.agent-answer :deep(h4),
.agent-answer :deep(h5),
.agent-answer :deep(h6) {
  margin: 8px 0;
  color: #00ffff;
}
.agent-answer :deep(a) {
  color: #00ffff;
  text-decoration: underline;
}
.agent-answer :deep(p) {
  margin: 0 0 8px 0;
}
.agent-answer :deep(p:last-child) {
  margin-bottom: 0;
}
.agent-answer :deep(pre) {
  background: rgba(0, 10, 30, 0.8);
  border: 1px solid rgba(0, 255, 255, 0.15);
  color: #abb2bf;
  padding: 10px;
  border-radius: 6px;
  overflow-x: auto;
  font-family: Consolas, Monaco, 'Andale Mono', 'Ubuntu Mono', monospace;
  margin: 8px 0;
}
.agent-answer :deep(code) {
  background: rgba(0, 255, 255, 0.08);
  padding: 2px 4px;
  border-radius: 3px;
  font-family: inherit;
  font-size: 0.9em;
  color: #00ff88;
}
.agent-answer :deep(pre code) {
  background: none;
  padding: 0;
  color: inherit;
  font-size: inherit;
}
.agent-answer :deep(ul),
.agent-answer :deep(ol) {
  margin: 8px 0;
  padding-left: 20px;
}
.agent-answer :deep(blockquote) {
  margin: 8px 0;
  padding-left: 10px;
  border-left: 3px solid rgba(0, 255, 255, 0.3);
  color: rgba(200, 220, 240, 0.6);
}

/* ========== 技能选择器 ========== */
.skill-selector-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  padding: 8px 16px;
  border-top: 1px solid rgba(0, 255, 255, 0.08);
  background: rgba(8, 16, 32, 0.55);
}
.skill-selector-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
  color: #00ffff;
  letter-spacing: 1px;
  white-space: nowrap;
  text-shadow: 0 0 8px rgba(0, 255, 255, 0.3);
}
.skill-selector-label svg {
  width: 15px;
  height: 15px;
  filter: drop-shadow(0 0 4px rgba(0, 255, 255, 0.4));
}
.skill-select {
  width: 260px;
  max-width: 100%;
}
.skill-select :deep(.el-select__wrapper) {
  background: rgba(0, 20, 40, 0.5);
  box-shadow: 0 0 0 1px rgba(0, 255, 255, 0.18) inset;
  border-radius: 9px;
}
.skill-select :deep(.el-select__wrapper:hover) {
  box-shadow: 0 0 0 1px rgba(0, 255, 255, 0.45) inset;
}
.skill-select :deep(.el-select__placeholder),
.skill-select :deep(.el-select__selected-item) {
  color: #dbe9f8;
  font-size: 13px;
}
.skill-select :deep(.el-select__caret) {
  color: #00ffff;
}
.skill-active-tag {
  font-size: 12px;
  color: #9fe8a0;
  padding: 3px 10px;
  border-radius: 999px;
  background: rgba(0, 255, 200, 0.08);
  border: 1px solid rgba(0, 255, 200, 0.3);
}
.skill-selector-hint {
  font-size: 12px;
  color: rgba(0, 255, 255, 0.35);
}
</style>

<style>
/* ========== 技能选择器下拉（el-select popper 挂到 body，需非 scoped） ========== */
.skill-select-popper.el-select__popper {
  background: #0d1a30;
  border: 1px solid rgba(0, 255, 255, 0.25);
  border-radius: 10px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.6);
}
.skill-select-popper .el-select-dropdown__item {
  color: #9fb4cf;
}
.skill-select-popper .el-select-dropdown__item.is-hovering,
.skill-select-popper .el-select-dropdown__item.is-selected {
  background: rgba(0, 255, 255, 0.12);
  color: #00ffff;
}
.skill-option-name {
  font-weight: 600;
}
.skill-option-path {
  float: right;
  font-size: 11px;
  color: rgba(0, 255, 255, 0.4);
  margin-left: 14px;
}
</style>