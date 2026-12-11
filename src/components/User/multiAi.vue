<template>
  <div class="multi-ai-chat-layout">
    <!-- ===== 左侧面板：已选 Agent ===== -->
    <aside class="side-panel left-panel">
      <div class="panel-header">
        <span class="panel-icon">🤖</span>
        <h3>已选 Agent</h3>
        <span class="select-count">{{ selectedCount }}/{{ agents.length }}</span>
      </div>
      <div class="panel-body">
        <!-- 已选 Agent 列表 -->
        <div
          class="agent-card"
          v-for="agent in selectedAgents"
          :key="agent.role"
        >
          <div :class="['agent-avatar-mini', agent.colorClass]">{{ agent.icon }}</div>
          <div class="agent-info">
            <div class="agent-name">{{ agent.role }}</div>
            <div class="agent-desc">{{ agent.desc }}</div>
          </div>
        </div>

        <div v-if="selectedAgents.length === 0" class="empty-hint">
          点击上方「＋新建对话」组建团队
        </div>
      </div>
    </aside>

    <!-- ===== el-dialog：选择 Agent ===== -->
    <el-dialog
      v-model="dialogVisible"
      title="选择参与讨论的 Agent"
      width="520px"
      :close-on-click-modal="false"
      class="agent-dialog"
    >
      <div class="dialog-header">
        <span class="dialog-count">已选 {{ selectedCount }} / {{ agents.length }} 个 Agent</span>
      </div>
      <div class="dialog-agent-list">
        <label
          class="dialog-agent-item"
          v-for="agent in agents"
          :key="agent.role"
          :class="{ selected: agent.selected }"
          @click.prevent="agent.selected = !agent.selected"
        >
          <div :class="['agent-avatar-mini', agent.colorClass]">{{ agent.icon }}</div>
          <div class="agent-info">
            <div class="agent-name">{{ agent.role }}</div>
            <div class="agent-desc">{{ agent.desc }}</div>
            <div class="agent-long-desc">{{ agent.longDesc }}</div>
          </div>
          <span class="select-mark" v-show="agent.selected">✓</span>
        </label>
      </div>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmNewConversation" :disabled="selectedCount === 0">
          确认并创建对话
        </el-button>
      </template>
    </el-dialog>

    <!-- ===== 中间：聊天主区域 ===== -->
    <div class="multi-ai-chat-container">
      <div class="chat-header">
        <h2>多 Agent 会话室</h2>
        <button class="new-chat-btn" @click="newConversation" :disabled="loading">
          <span>＋</span> 新建对话
        </button>
      </div>

      <!-- 消息列表区 -->
      <div class="chat-messages" ref="messagesContainer">
        <!-- 无会话时的欢迎引导 -->
        <div v-if="!currentConversationId && messages.length === 0" class="welcome-screen">
          <div class="welcome-icon">
            <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="32" cy="32" r="30" stroke="#00ffff" stroke-width="1.5" stroke-dasharray="6 4" opacity="0.5"/>
              <circle cx="22" cy="22" r="6" fill="rgba(0,255,255,0.08)" stroke="#00ffff" stroke-width="1" opacity="0.6"/>
              <circle cx="42" cy="22" r="6" fill="rgba(0,255,255,0.08)" stroke="#00ffff" stroke-width="1" opacity="0.6"/>
              <circle cx="32" cy="40" r="8" fill="rgba(0,255,255,0.05)" stroke="#00ffff" stroke-width="1" opacity="0.4"/>
            </svg>
          </div>
          <h3 class="welcome-title">欢迎来到多 Agent 会话室</h3>
          <p class="welcome-desc">组建你的 AI 团队，协同分析解决问题</p>
          <div class="feature-cards">
            <div class="feature-card">
              <div class="feature-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
              </div>
              <h4>多角色协同讨论</h4>
              <p>产品经理、开发、测试等多角色 Agent 共同参与，从不同视角分析问题</p>
            </div>
            <div class="feature-card">
              <div class="feature-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
              </div>
              <h4>灵活组建团队</h4>
              <p>自由选择参与讨论的 Agent，根据场景定制你的专属智囊团</p>
            </div>
          </div>
          <p class="welcome-hint">👈 请在右侧选择一个历史对话，或点击上方「＋新建对话」开始</p>
        </div>

        <div
          v-for="(msg, index) in messages"
          :key="index"
          :class="['message-wrapper', msg.roleType]"
        >
          <div :class="['avatar', msg.roleType]">{{ getAvatarText(msg.roleName) }}</div>
          <div class="message-content">
            <div class="markdown-body" v-html="renderMarkdown(msg.content)"></div>
          </div>
        </div>

        <div v-if="loading" class="loading-indicator">
          AI 正在思考中...
        </div>
      </div>

      <!-- 输入区 -->
      <div class="chat-input-area">
        <input
          v-model="question"
          @keyup.enter="sendMessage"
          :placeholder="currentConversationId ? '向团队提出你的问题...' : '请先创建或选择一个会话'"
          :disabled="loading || !currentConversationId"
        />
        <button @click="sendMessage" :disabled="loading || !question.trim() || !currentConversationId">
          发送
        </button>
      </div>
    </div>

    <!-- ===== 右侧面板：会话信息 & 历史对话 ===== -->
    <aside class="side-panel right-panel">
      <div class="panel-header">
        <span class="panel-icon">📋</span>
        <h3>会话信息</h3>
      </div>
      <div class="panel-body">
        <div class="info-card">
          <div class="info-label">消息总数</div>
          <div class="info-value">{{ messages.length }}</div>
        </div>
        <div class="info-card">
          <div class="info-label">参与 Agent</div>
          <div class="info-value">{{ activeAgentCount }}</div>
        </div>
        <div class="info-card">
          <div class="info-label">当前状态</div>
          <div class="info-value status" :class="{ active: loading }">
            {{ loading ? '思考中...' : '待命中' }}
          </div>
        </div>
        <div class="divider"></div>

        <!-- 历史对话标题栏 -->
        <div class="history-header">
          <span class="history-title">📜 历史对话</span>
          <div class="history-header-right">
            <button class="history-refresh-btn" @click="fetchHistoryFromBackend" :disabled="historyLoading" title="刷新">
              {{ historyLoading ? '⏳' : '🔄' }}
            </button>
            <span class="history-count">{{ conversations.length }}</span>
          </div>
        </div>

        <!-- 历史对话列表 -->
        <div class="history-list" v-if="conversations.length > 0">
          <div
            class="history-item"
            v-for="conv in conversations"
            :key="conv.id"
            :class="{ active: conv.id === currentConversationId }"
            @click="loadConversation(conv.id)"
          >
            <div class="history-item-main">
              <div class="history-item-title">{{ conv.title }}</div>
              <div class="history-item-meta">
                <span>{{ conv.agentCount }} 个 Agent</span>
                <span>·</span>
                <span>{{ conv.messageCount }} 条消息</span>
              </div>
              <div class="history-item-agents" v-if="conv.agentNames && conv.agentNames.length > 0">
                {{ conv.agentNames.slice(0, 3).join('、') }}<span v-if="conv.agentNames.length > 3"> 等</span>
              </div>
            </div>
            <button
              class="history-delete-btn"
              @click.stop="deleteConversation(conv.id)"
              title="删除此对话"
            >
              🗑️
            </button>
          </div>
        </div>

        <div v-else class="history-empty">
          <span>暂无历史对话</span>
        </div>
      </div>
    </aside>
  </div>
</template>

<script setup>
import { ref, computed, nextTick } from 'vue';
import MarkdownIt from 'markdown-it';
import hljs from 'highlight.js';
import 'highlight.js/styles/atom-one-dark.css';
import request, { API_BASE_URL } from '../../utils/request.js';
import { ElMessage } from 'element-plus';

// 配置 markdown-it（禁止原始 HTML 以防 XSS，并支持代码高亮与换行）
const md = new MarkdownIt({
  html: false,
  breaks: true,
  linkify: true,
  typographer: true,
  highlight: function (str, lang) {
    if (lang && hljs.getLanguage(lang)) {
      try {
        return '<pre class="hljs"><code>' +
          hljs.highlight(str, { language: lang }).value +
          '</code></pre>';
      } catch (__) {}
    }
    try {
      return '<pre class="hljs"><code>' +
        hljs.highlightAuto(str).value +
        '</code></pre>';
    } catch (__) {}
    return '<pre><code>' + md.utils.escapeHtml(str) + '</code></pre>';
  }
});

const renderMarkdown = (text) => {
  if (!text) return '';
  return md.render(text);
};

// 头像展示文字
const getAvatarText = (roleName) => {
  if (!roleName) return '?';
  if (roleName === '用户') return '用户';
  if (roleName === '总结') return '总结';
  return roleName.slice(0, 2);
};

const question = ref('');
const messages = ref([]);
const loading = ref(false);
const messagesContainer = ref(null);

// ==================== 历史对话管理 ====================
const currentConversationId = ref(null);
const conversations = ref([]);
const historyLoading = ref(false);

// Agent ID 映射（包含特殊角色）
const idToRoleName = {
  '-1': '用户',
  0: '业务方',
  1: '产品经理',
  2: '用户研究员',
  3: '后端开发工程师',
  4: '前端开发工程师',
  5: '安全工程师',
  6: '质量保障',
  7: '产品运营',
  9: '总结',
};

// 从后端加载历史会话列表
const fetchHistoryFromBackend = async () => {
  historyLoading.value = true;
  try {
    const res = await request.get('/multiai/sessions');

    if (res.data.code === 200 && res.data.data) {
      const sessionList = res.data.data;

      // 将会话按 sessionId 分组
      const sessionMap = new Map();
      sessionList.forEach(item => {
        if (!sessionMap.has(item.sessionId)) {
          const agentIds = item.agentId
            ? item.agentId.split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id))
            : [];
          const agentNames = agentIds.map(id => idToRoleName[id] || `Agent${id}`);

          sessionMap.set(item.sessionId, {
            id: item.sessionId.toString(),
            title: item.title || '未命名对话',
            agentIds: agentIds,
            agentNames: agentNames,
            agentCount: agentIds.length,
            messageCount: 0,
          });
        }
      });

      conversations.value = Array.from(sessionMap.values());
    }
  } catch (e) {
    console.error('获取历史会话失败:', e);
  } finally {
    historyLoading.value = false;
  }
};

// 保存当前会话消息（更新列表中的消息数量）
const saveCurrentConversation = () => {
  if (messages.value.length === 0) return;
  const sessionId = currentConversationId.value;
  if (sessionId) {
    const conv = conversations.value.find(c => c.id === sessionId);
    if (conv) {
      conv.messageCount = messages.value.length;
    }
  }
};

// 新建对话：打开 Agent 选择弹窗
const newConversation = () => {
  if (loading.value) return;
  // 重置所有 Agent 为默认选中
  agents.value.forEach(a => { a.selected = true; });
  dialogVisible.value = true;
};

// 获取新会话 ID
const getNewSessionId = async () => {
  try {
    const res = await request.get('/multiai/sessions/next');
    if (res.data.code === 200 && res.data.data) {
      return res.data.data;
    }
    return null;
  } catch (e) {
    console.error('获取新会话ID失败:', e);
    return null;
  }
};

// 确认新建对话：选择完 Agent 后获取 sessionId
const confirmNewConversation = async () => {
  if (selectedCount.value === 0) {
    ElMessage.warning('请至少选择一个 Agent');
    return;
  }

  dialogVisible.value = false;

  // 保存当前对话
  saveCurrentConversation();

  // 获取新会话 ID
  const sessionId = await getNewSessionId();
  if (!sessionId) {
    ElMessage.error('创建会话失败，请稍后重试');
    return;
  }

  messages.value = [];
  currentConversationId.value = String(sessionId);
  question.value = '';
  ElMessage.success('会话创建成功，请开始对话');
};

// 加载历史对话：从后端获取消息内容
const loadConversation = async (id) => {
  if (loading.value) return;

  if (messages.value.length > 0 && currentConversationId.value !== id) {
    saveCurrentConversation();
  }

  const conv = conversations.value.find(c => c.id === id);
  if (!conv) return;

  try {
    const res = await request.get(`/multiai/sessions/${id}/messages`);

    if (res.data.code === 200 && res.data.data) {
      // 解析后端返回的消息列表
      messages.value = res.data.data.map(msg => {
        const roleName = idToRoleName[msg.role] || `Agent${msg.role}`;
        const roleType = msg.role === -1 ? 'role-用户' : `role-${roleName}`;
        return {
          roleName: roleName,
          roleType: roleType,
          content: msg.content
        };
      });
    } else {
      messages.value = [];
    }
  } catch (e) {
    console.error('加载对话内容失败:', e);
    ElMessage.error('加载对话内容失败');
    messages.value = [];
  }

  currentConversationId.value = conv.id;

  // 根据 agentIds 恢复 Agent 选中状态（优先使用后端返回的 agentIds）
  if (conv.agentIds && conv.agentIds.length > 0) {
    agents.value.forEach(a => { a.selected = false; });
    conv.agentIds.forEach(id => {
      const roleName = idToRoleName[id];
      const agent = agents.value.find(a => a.role === roleName);
      if (agent) agent.selected = true;
    });
  } else {
    // 兜底方案：从已加载的消息中提取参与会话的 Agent 角色
    const agentRolesFromMessages = new Set(
      messages.value
        .filter(m => m.roleName && m.roleName !== '用户' && m.roleName !== '总结' && m.roleName !== '?')
        .map(m => m.roleName)
    );
    if (agentRolesFromMessages.size > 0) {
      const agentNames = Array.from(agentRolesFromMessages);
      agents.value.forEach(a => { a.selected = false; });
      agentNames.forEach(roleName => {
        const agent = agents.value.find(a => a.role === roleName);
        if (agent) agent.selected = true;
      });
      // 同步更新右侧面板的会话信息
      conv.agentNames = agentNames;
      conv.agentCount = agentNames.length;
      conv.agentIds = agentNames.map(name => {
        for (const [id, roleName] of Object.entries(idToRoleName)) {
          if (roleName === name) return parseInt(id);
        }
        return null;
      }).filter(id => id !== null);
    }
  }

  nextTick(() => scrollToBottom());
};

// 删除历史对话（调用后端接口 + 清除本地缓存）
const deleteConversation = async (id) => {
  try {
    const res = await request.delete(`/multiai/sessions/${id}`);

    if (res.data.code === 200) {
      conversations.value = conversations.value.filter(c => c.id !== id);
      if (currentConversationId.value === id) {
        currentConversationId.value = null;
        messages.value = [];
      }
      ElMessage.success('删除成功');
    } else {
      ElMessage.error(res.data.message || '删除失败');
    }
  } catch (e) {
    console.error('删除历史会话失败:', e);
    ElMessage.error('网络请求失败');
  }
};

// 初始化加载
fetchHistoryFromBackend();

// Agent 团队数据
const agents = ref([
  { role: '产品经理', icon: '📋', desc: '需求分析与产品规划', longDesc: '负责需求挖掘、功能定义与产品路线图规划，确保产品方向符合用户与市场期望', colorClass: 'agent-pm', selected: true },
  { role: '产品运营', icon: '📊', desc: '运营策略与数据分析', longDesc: '制定运营策略，通过数据驱动优化产品表现，提升用户活跃与留存', colorClass: 'agent-po', selected: true },
  { role: '业务方', icon: '💼', desc: '商业分析与业务目标', longDesc: '从业务价值出发，分析市场机会与 ROI，确保方案满足商业目标', colorClass: 'agent-ba', selected: true },
  { role: '用户研究员', icon: '🔍', desc: '用户调研与体验分析', longDesc: '通过用户访谈、可用性测试等方法洞察用户行为，提供体验优化建议', colorClass: 'agent-uer', selected: true },
  { role: '前端开发工程师', icon: '🎨', desc: 'UI 实现与交互开发', longDesc: '负责界面还原、组件开发与交互实现，保障前端性能和用户体验', colorClass: 'agent-fe', selected: true },
  { role: '后端开发工程师', icon: '⚙️', desc: '服务端架构与接口', longDesc: '设计系统架构与 API 接口，保障数据一致性与服务高可用', colorClass: 'agent-be', selected: true },
  { role: '质量保障', icon: '🧪', desc: '测试策略与质量把控', longDesc: '制定测试计划，覆盖功能、性能与回归测试，确保交付质量', colorClass: 'agent-qa', selected: true },
  { role: '安全工程师', icon: '🔒', desc: '安全审计与风险防控', longDesc: '排查安全漏洞、制定防护策略，保障系统与数据的安全性', colorClass: 'agent-sec', selected: true },
]);

// 弹窗控制
const dialogVisible = ref(false);

// 已选 Agent 列表（左侧面板显示）
const selectedAgents = computed(() => agents.value.filter(a => a.selected));

// 选中数量
const selectedCount = computed(() => agents.value.filter(a => a.selected).length);

// role 名称到编号的映射
const roleNameToId = {
  '业务方': 0,
  '产品经理': 1,
  '用户研究员': 2,
  '后端开发工程师': 3,
  '前端开发工程师': 4,
  '安全工程师': 5,
  '质量保障': 6,
  '产品运营': 7,
};

const getSelectedRoleIds = () => agents.value.filter(a => a.selected).map(a => roleNameToId[a.role]);

const selectAll = () => agents.value.forEach(a => a.selected = true);
const deselectAll = () => agents.value.forEach(a => a.selected = false);

// 统计参与对话的 Agent 数量
const activeAgentCount = computed(() => {
  const roles = new Set(messages.value.filter(m => m.roleName !== '用户').map(m => m.roleName));
  return roles.size || selectedCount.value;
});

// 自动滚动到底部
const scrollToBottom = async () => {
  await nextTick();
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight;
  }
};

const sendMessage = () => {
  if (!question.value.trim() || loading.value) return;

  const currentQuestion = question.value;
  // 先把用户发的消息加入列表
  messages.value.push({ 
    roleName: '用户', 
    roleType: 'role-用户', 
    content: currentQuestion 
  });
  
  question.value = '';
  loading.value = true;
  scrollToBottom();

  // 将选中的角色编号传给后端
  const selectedRoleIds = getSelectedRoleIds();
  if (selectedRoleIds.length === 0) {
    ElMessage.warning('请至少选择一个 Agent');
    loading.value = false;
    return;
  }

  const url = `${API_BASE_URL}/multiai`;
  const token = localStorage.getItem('token') || '';

  fetch(url, {
    method: 'POST',
    headers: {
      'authorization': token,
      'Content-Type': 'application/json',
      'Accept': 'text/event-stream'
    },
    body: JSON.stringify({
      question: currentQuestion,
      role: selectedRoleIds,
      sessionId: parseInt(currentConversationId.value)
    })
  }).then(async (response) => {
    if (response.status === 401) {
      // token 缺失/过期：清登录态跳登录页
      localStorage.removeItem('token');
      window.location.href = '/login';
      throw new Error('登录已过期');
    }
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      
      buffer += decoder.decode(value, { stream: true });
      // SSE 标准数据块以两个换行符 \n\n 结束
      let boundary = buffer.indexOf('\n\n');
      while (boundary !== -1) {
        const chunk = buffer.slice(0, boundary);
        buffer = buffer.slice(boundary + 2);

        // 提取 data: 后的内容（后端返回纯字符串，不是 JSON）
        const dataPrefix = 'data:';
        const lines = chunk.split('\n');
        for (const line of lines) {
          if (line.startsWith(dataPrefix)) {
            const content = line.slice(dataPrefix.length);
            if (!content) continue;

            // 解析格式: 【角色名】内容（后端 Flux<String> 每个元素就是这个格式）
            const match = content.match(/^【(.+?)】(.*)$/s);
            if (match) {
              const roleName = match[1];
              const text = match[2];
              const roleType = `role-${roleName}`;

              // 每次推流都独立渲染为一条消息气泡，不再按角色合并
              messages.value.push({
                roleName: roleName,
                roleType: roleType,
                content: text
              });
              scrollToBottom();
            } else {
              // 兜底：未匹配到【角色名】格式，追加到最后一条消息
              const lastMsg = messages.value[messages.value.length - 1];
              if (lastMsg && lastMsg.roleType !== 'role-用户') {
                lastMsg.content += content;
              }
            }
          }
        }
        boundary = buffer.indexOf('\n\n');
      }
    }
  }).catch((e) => {
    console.error("SSE 连接出错", e);
  }).finally(() => {
    loading.value = false;
    saveCurrentConversation();
    // 延迟刷新后端历史列表（等待后端写入完成）
    setTimeout(() => fetchHistoryFromBackend(), 500);
  });
};
</script>

<style scoped>
/* ================= 整体三栏布局 ================= */

.multi-ai-chat-layout {
  display: flex;
  width: 100%;
  height: 100%;
  gap: 0;
  overflow: hidden;
  background: radial-gradient(ellipse at center, #0a0f1e 0%, #050a14 100%);
  border-radius: 12px;
  border: 1px solid rgba(0, 255, 255, 0.1);
}

/* ================= 侧边面板通用样式 ================= */

.side-panel {
  width: 240px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  background: rgba(6, 12, 28, 0.8);
  backdrop-filter: blur(10px);
  border-right: 1px solid rgba(0, 255, 255, 0.08);
}

.right-panel {
  border-right: none;
  border-left: 1px solid rgba(0, 255, 255, 0.08);
}

.panel-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 20px 18px 16px;
  border-bottom: 1px solid rgba(0, 255, 255, 0.08);
}

.panel-icon {
  font-size: 20px;
}

.panel-header h3 {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
  color: #00ffff;
  letter-spacing: 1px;
  text-shadow: 0 0 8px rgba(0, 255, 255, 0.3);
}

.select-count {
  margin-left: auto;
  font-size: 12px;
  color: rgba(0, 255, 255, 0.6);
  background: rgba(0, 255, 255, 0.06);
  border: 1px solid rgba(0, 255, 255, 0.12);
  padding: 3px 10px;
  border-radius: 10px;
  font-weight: 600;
}

/* 弹窗顶部计数栏 */
.dialog-header {
  display: flex;
  align-items: center;
  padding-top: 8px;
  margin-bottom: 14px;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(0, 255, 255, 0.1);
}

.dialog-count {
  font-size: 13px;
  color: rgba(0, 255, 255, 0.6);
  font-weight: 500;
}

.panel-body {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
}

/* 面板滚动条 */
.panel-body::-webkit-scrollbar {
  width: 4px;
}
.panel-body::-webkit-scrollbar-track {
  background: transparent;
}
.panel-body::-webkit-scrollbar-thumb {
  background: rgba(0, 255, 255, 0.12);
  border-radius: 2px;
}

/* ================= 左侧面板：已选 Agent ================= */

.choose-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding: 14px 16px;
  margin-bottom: 16px;
  border: 1px solid rgba(0, 255, 255, 0.25);
  border-radius: 12px;
  background: rgba(0, 255, 255, 0.08);
  color: #00ffff;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 0 15px rgba(0, 255, 255, 0.1);
  letter-spacing: 1px;
  font-family: inherit;
}

.choose-btn:hover {
  transform: translateY(-2px);
  background: rgba(0, 255, 255, 0.15);
  box-shadow: 0 0 25px rgba(0, 255, 255, 0.25);
  border-color: #00ffff;
}

.choose-btn:active {
  transform: translateY(0);
}

.choose-btn-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: rgba(0, 255, 255, 0.15);
}

.choose-btn-icon svg {
  width: 16px;
  height: 16px;
}

.choose-btn-text {
  letter-spacing: 1px;
}

.agent-card {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  border-radius: 10px;
  margin-bottom: 6px;
  transition: all 0.2s ease;
  position: relative;
  border: 1px solid transparent;
}

.agent-card:hover {
  background: rgba(0, 255, 255, 0.04);
  border-color: rgba(0, 255, 255, 0.1);
}

.empty-hint {
  text-align: center;
  color: rgba(0, 255, 255, 0.3);
  font-size: 13px;
  padding: 30px 10px;
}

.agent-avatar-mini {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  flex-shrink: 0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.agent-avatar-mini.agent-pm {
  background: linear-gradient(135deg, #7c3aed, #a78bfa);
}
.agent-avatar-mini.agent-po {
  background: linear-gradient(135deg, #f59e0b, #fbbf24);
}
.agent-avatar-mini.agent-ba {
  background: linear-gradient(135deg, #3b82f6, #60a5fa);
}
.agent-avatar-mini.agent-uer {
  background: linear-gradient(135deg, #14b8a6, #2dd4bf);
}
.agent-avatar-mini.agent-fe {
  background: linear-gradient(135deg, #ec4899, #f472b6);
}
.agent-avatar-mini.agent-be {
  background: linear-gradient(135deg, #22c55e, #4ade80);
}
.agent-avatar-mini.agent-qa {
  background: linear-gradient(135deg, #eab308, #facc15);
}
.agent-avatar-mini.agent-sec {
  background: linear-gradient(135deg, #ef4444, #f87171);
}

.agent-info {
  flex: 1;
  min-width: 0;
}

.agent-name {
  font-size: 13.5px;
  font-weight: 700;
  color: rgba(200, 220, 240, 0.9);
  margin-bottom: 2px;
}

.agent-desc {
  font-size: 11.5px;
  color: rgba(0, 255, 255, 0.4);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 弹窗中的详细描述 */
.agent-long-desc {
  font-size: 12px;
  color: rgba(180, 200, 230, 0.5);
  line-height: 1.5;
  margin-top: 4px;
}

/* ================= el-dialog 内 Agent 列表 ================= */

.dialog-agent-list {
  max-height: 360px;
  overflow-y: auto;
}

.dialog-agent-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border-radius: 12px;
  margin-bottom: 8px;
  cursor: pointer;
  transition: all 0.25s ease;
  border: 2px solid transparent;
  background: rgba(0, 20, 40, 0.4);
  position: relative;
}

.dialog-agent-item:hover {
  background: rgba(0, 255, 255, 0.05);
  border-color: rgba(0, 255, 255, 0.15);
  transform: translateY(-1px);
  box-shadow: 0 0 15px rgba(0, 255, 255, 0.06);
}

.dialog-agent-item.selected {
  background: rgba(0, 255, 255, 0.08);
  border-color: rgba(0, 255, 255, 0.35);
  box-shadow: 0 0 20px rgba(0, 255, 255, 0.12);
  transform: translateY(-2px);
}

.select-mark {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #00ffff;
  color: #050a14;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
  flex-shrink: 0;
  box-shadow: 0 0 12px rgba(0, 255, 255, 0.4);
}

/* ================= 右侧面板：会话信息 ================= */

.info-card {
  background: rgba(0, 20, 40, 0.35);
  border-radius: 12px;
  padding: 14px 16px;
  margin-bottom: 10px;
  border: 1px solid rgba(0, 255, 255, 0.1);
  transition: box-shadow 0.2s ease;
}

.info-card:hover {
  border-color: rgba(0, 255, 255, 0.2);
  box-shadow: 0 0 15px rgba(0, 255, 255, 0.06);
}

.info-label {
  font-size: 11.5px;
  color: rgba(0, 255, 255, 0.4);
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 6px;
}

.info-value {
  font-size: 22px;
  font-weight: 700;
  color: #00ffff;
  text-shadow: 0 0 8px rgba(0, 255, 255, 0.3);
}

.info-value.status {
  font-size: 14px;
  color: #00ff88;
}
.info-value.status.active {
  color: #ffaa00;
  animation: pulse 1.5s ease-in-out infinite;
}

.divider {
  height: 1px;
  background: rgba(0, 255, 255, 0.08);
  margin: 16px 0;
}

/* ==================== 历史对话 ==================== */

.history-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.history-title {
  font-size: 13px;
  font-weight: 700;
  color: rgba(0, 255, 255, 0.7);
  letter-spacing: 1px;
}

.history-header-right {
  display: flex;
  align-items: center;
  gap: 6px;
}

.history-refresh-btn {
  background: none;
  border: 1px solid rgba(0, 255, 255, 0.15);
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
  padding: 2px 6px;
  transition: all 0.2s ease;
  color: rgba(0, 255, 255, 0.5);
  line-height: 1;
}

.history-refresh-btn:hover:not(:disabled) {
  border-color: rgba(0, 255, 255, 0.4);
  color: #00ffff;
  background: rgba(0, 255, 255, 0.08);
}

.history-refresh-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.history-count {
  font-size: 12px;
  color: rgba(0, 255, 255, 0.5);
  background: rgba(0, 255, 255, 0.06);
  border: 1px solid rgba(0, 255, 255, 0.12);
  padding: 2px 8px;
  border-radius: 8px;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-height: 300px;
  overflow-y: auto;
}

.history-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 1px solid transparent;
  background: rgba(0, 20, 40, 0.3);
}

.history-item:hover {
  background: rgba(0, 255, 255, 0.06);
  border-color: rgba(0, 255, 255, 0.15);
}

.history-item.active {
  background: rgba(0, 255, 255, 0.1);
  border-color: rgba(0, 255, 255, 0.35);
  box-shadow: 0 0 12px rgba(0, 255, 255, 0.1);
}

.history-item-main {
  flex: 1;
  min-width: 0;
}

.history-item-title {
  font-size: 13px;
  font-weight: 600;
  color: rgba(200, 220, 240, 0.85);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-bottom: 3px;
}

.history-item-meta {
  font-size: 11px;
  color: rgba(0, 255, 255, 0.35);
  display: flex;
  gap: 4px;
  margin-bottom: 2px;
}

.history-item-agents {
  font-size: 10.5px;
  color: rgba(0, 255, 255, 0.3);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.history-delete-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 13px;
  padding: 4px 6px;
  border-radius: 6px;
  opacity: 0;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.history-item:hover .history-delete-btn {
  opacity: 0.6;
}

.history-delete-btn:hover {
  opacity: 1 !important;
  background: rgba(255, 68, 68, 0.15);
}

.history-empty {
  text-align: center;
  padding: 20px 10px;
  color: rgba(0, 255, 255, 0.2);
  font-size: 13px;
}

/* ==================== chat header 新建按钮 ==================== */

.new-chat-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 8px 16px;
  background: rgba(0, 255, 255, 0.08);
  border: 1px solid rgba(0, 255, 255, 0.25);
  border-radius: 20px;
  color: #00ffff;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  letter-spacing: 1px;
  font-family: inherit;
  white-space: nowrap;
  z-index: 1;
}

.new-chat-btn span {
  font-size: 16px;
  font-weight: 700;
}

.new-chat-btn:hover:not(:disabled) {
  background: rgba(0, 255, 255, 0.18);
  border-color: #00ffff;
  box-shadow: 0 0 18px rgba(0, 255, 255, 0.25);
  transform: translateY(-1px);
}

.new-chat-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

/* ================= 中间：聊天容器 ================= */

.multi-ai-chat-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  background: transparent;
  position: relative;
}

.multi-ai-chat-container::before {
  content: '';
  position: absolute;
  inset: 0;
  background:
    linear-gradient(rgba(0, 255, 255, 0.012) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0, 255, 255, 0.012) 1px, transparent 1px);
  background-size: 30px 30px;
  pointer-events: none;
  z-index: 0;
  mask-image: radial-gradient(ellipse 70% 70% at 50% 50%, black 30%, transparent 70%);
}

/* ================= 头部 ================= */

.chat-header {
  padding: 20px 24px;
  background: rgba(0, 20, 40, 0.5);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid rgba(0, 255, 255, 0.1);
  color: #00ffff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: relative;
  overflow: hidden;
  flex-shrink: 0;
  z-index: 1;
}

.chat-header::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle at 30% 50%, rgba(0, 255, 255, 0.04) 0%, transparent 60%);
  pointer-events: none;
}

.chat-header h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 3px;
  position: relative;
  z-index: 1;
  text-shadow: 0 0 10px rgba(0, 255, 255, 0.4);
}

/* ================= 消息列表区 ================= */

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 24px 20px;
  display: flex;
  flex-direction: column;
  gap: 18px;
  position: relative;
  z-index: 1;
}

/* 自定义滚动条 */
.chat-messages::-webkit-scrollbar {
  width: 6px;
}
.chat-messages::-webkit-scrollbar-track {
  background: transparent;
  border-radius: 3px;
}
.chat-messages::-webkit-scrollbar-thumb {
  background: rgba(0, 255, 255, 0.1);
  border-radius: 3px;
}
.chat-messages::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 255, 255, 0.2);
}

/* ================= 消息气泡 ================= */

.message-wrapper {
  display: flex;
  align-items: flex-start;
  max-width: 85%;
  animation: fadeInUp 0.35s ease-out;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.avatar {
  width: 46px;
  height: 46px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 14px;
  color: white;
  margin-right: 14px;
  flex-shrink: 0;
  box-shadow: 0 0 15px rgba(0, 0, 0, 0.3);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  letter-spacing: 1px;
  background: linear-gradient(135deg, #444, #666);
}

.message-wrapper:hover .avatar {
  transform: scale(1.06);
  box-shadow: 0 0 20px rgba(0, 0, 0, 0.4);
}

.message-content {
  padding: 14px 18px;
  border-radius: 16px;
  background: rgba(0, 20, 40, 0.45);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(0, 255, 255, 0.1);
  line-height: 1.7;
  overflow-x: auto;
  transition: box-shadow 0.2s ease;
  font-size: 14.5px;
  color: rgba(200, 220, 240, 0.85);
}

.message-wrapper:hover .message-content {
  border-color: rgba(0, 255, 255, 0.2);
  box-shadow: 0 0 20px rgba(0, 255, 255, 0.08);
}

/* Markdown 内容样式 */
.message-content :deep(p) {
  margin: 0 0 10px 0;
}
.message-content :deep(p:last-child) {
  margin-bottom: 0;
}
.message-content :deep(pre) {
  white-space: pre-wrap;
  word-wrap: break-word;
  background: rgba(0, 10, 25, 0.7);
  border: 1px solid rgba(0, 255, 255, 0.1);
  color: #cdd6f4;
  padding: 14px 16px;
  border-radius: 10px;
  font-family: 'JetBrains Mono', 'Fira Code', 'Consolas', monospace;
  font-size: 13px;
  margin: 10px 0;
}
.message-content :deep(code) {
  background: rgba(0, 255, 255, 0.08);
  padding: 3px 7px;
  border-radius: 6px;
  color: #00ff88;
  font-size: 13px;
  font-family: 'JetBrains Mono', 'Fira Code', 'Consolas', monospace;
}
.message-content :deep(pre code) {
  background: none;
  padding: 0;
  color: #cdd6f4;
}
.message-content :deep(ul),
.message-content :deep(ol) {
  padding-left: 20px;
  margin: 8px 0;
}
.message-content :deep(li) {
  margin: 4px 0;
}
.message-content :deep(blockquote) {
  border-left: 3px solid rgba(0, 255, 255, 0.25);
  padding-left: 14px;
  margin: 10px 0;
  color: rgba(180, 200, 230, 0.5);
}
.message-content :deep(strong) {
  font-weight: 700;
  color: #00ffff;
}
.message-content :deep(a) {
  color: #00ffff;
  text-decoration: none;
}
.message-content :deep(a:hover) {
  text-decoration: underline;
}

/* ================= 角色样式定义 ================= */

/* 用户消息 - 靠右 */
.role-用户 {
  align-self: flex-end;
  flex-direction: row-reverse;
}
.role-用户 .avatar {
  margin-right: 0;
  margin-left: 14px;
  background: linear-gradient(135deg, #00ff88 0%, #00cc6a 100%);
  box-shadow: 0 0 18px rgba(0, 255, 136, 0.3);
}
.role-用户 .message-content {
  background: rgba(0, 40, 30, 0.4);
  border: 1px solid rgba(0, 255, 136, 0.2);
  border-radius: 16px 4px 16px 16px;
}

/* 产品经理 */
.role-产品经理 .avatar {
  background: linear-gradient(135deg, #7c3aed 0%, #a78bfa 100%);
  box-shadow: 0 0 18px rgba(124, 58, 237, 0.35);
}
.role-产品经理 .message-content {
  border-left: 3px solid #a78bfa;
  border-radius: 4px 16px 16px 16px;
}

/* 产品运营 */
.role-产品运营 .avatar {
  background: linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%);
  box-shadow: 0 0 18px rgba(245, 158, 11, 0.35);
}
.role-产品运营 .message-content {
  border-left: 3px solid #fbbf24;
  border-radius: 4px 16px 16px 16px;
}

/* 业务方 */
.role-业务方 .avatar {
  background: linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%);
  box-shadow: 0 0 18px rgba(59, 130, 246, 0.35);
}
.role-业务方 .message-content {
  border-left: 3px solid #60a5fa;
  border-radius: 4px 16px 16px 16px;
}

/* 用户研究员 */
.role-用户研究员 .avatar {
  background: linear-gradient(135deg, #14b8a6 0%, #2dd4bf 100%);
  box-shadow: 0 0 18px rgba(20, 184, 166, 0.35);
}
.role-用户研究员 .message-content {
  border-left: 3px solid #2dd4bf;
  border-radius: 4px 16px 16px 16px;
}

/* 前端开发工程师 */
.role-前端开发工程师 .avatar {
  background: linear-gradient(135deg, #ec4899 0%, #f472b6 100%);
  box-shadow: 0 0 18px rgba(236, 72, 153, 0.35);
}
.role-前端开发工程师 .message-content {
  border-left: 3px solid #f472b6;
  border-radius: 4px 16px 16px 16px;
  font-family: 'JetBrains Mono', 'Fira Code', 'Consolas', monospace;
}

/* 后端开发工程师 */
.role-后端开发工程师 .avatar {
  background: linear-gradient(135deg, #22c55e 0%, #4ade80 100%);
  box-shadow: 0 0 18px rgba(34, 197, 94, 0.35);
}
.role-后端开发工程师 .message-content {
  border-left: 3px solid #4ade80;
  border-radius: 4px 16px 16px 16px;
  font-family: 'JetBrains Mono', 'Fira Code', 'Consolas', monospace;
}

/* 质量保障 */
.role-质量保障 .avatar {
  background: linear-gradient(135deg, #eab308 0%, #facc15 100%);
  box-shadow: 0 0 18px rgba(234, 179, 8, 0.35);
}
.role-质量保障 .message-content {
  border-left: 3px solid #facc15;
  border-radius: 4px 16px 16px 16px;
}

/* 安全工程师 */
.role-安全工程师 .avatar {
  background: linear-gradient(135deg, #ef4444 0%, #f87171 100%);
  box-shadow: 0 0 18px rgba(239, 68, 68, 0.35);
}
.role-安全工程师 .message-content {
  border-left: 3px solid #f87171;
  border-radius: 4px 16px 16px 16px;
}

/* 总结 */
.role-总结 .avatar {
  background: linear-gradient(135deg, #6366f1 0%, #818cf8 100%);
  box-shadow: 0 0 18px rgba(99, 102, 241, 0.35);
}
.role-总结 .message-content {
  border-left: 3px solid #818cf8;
  border-radius: 4px 16px 16px 16px;
  background: rgba(30, 20, 60, 0.5);
  border-color: rgba(99, 102, 241, 0.25);
}

/* ================= 输入区 ================= */

.chat-input-area {
  display: flex;
  padding: 16px 20px;
  background: rgba(0, 10, 30, 0.6);
  backdrop-filter: blur(10px);
  border-top: 1px solid rgba(0, 255, 255, 0.1);
  gap: 12px;
  align-items: center;
  flex-shrink: 0;
  z-index: 1;
}

.chat-input-area input {
  flex: 1;
  padding: 12px 18px;
  border: 1px solid rgba(0, 255, 255, 0.15);
  border-radius: 25px;
  outline: none;
  font-size: 14.5px;
  background: rgba(0, 20, 40, 0.4);
  transition: all 0.25s ease;
  color: #c8ddf0;
}

.chat-input-area input::placeholder {
  color: rgba(0, 255, 255, 0.2);
  letter-spacing: 1px;
}

.chat-input-area input:focus {
  border-color: #00ffff;
  background: rgba(0, 30, 60, 0.5);
  box-shadow: 0 0 20px rgba(0, 255, 255, 0.1);
}

.chat-input-area input:disabled {
  background: rgba(255, 255, 255, 0.03);
  cursor: not-allowed;
  color: rgba(255, 255, 255, 0.2);
}

.chat-input-area button {
  padding: 12px 28px;
  background: rgba(0, 255, 255, 0.12);
  color: #00ffff;
  border: 1px solid rgba(0, 255, 255, 0.3);
  border-radius: 25px;
  cursor: pointer;
  font-size: 14.5px;
  font-weight: 600;
  letter-spacing: 1px;
  transition: all 0.25s ease;
  box-shadow: 0 0 15px rgba(0, 255, 255, 0.1);
  white-space: nowrap;
  font-family: inherit;
}

.chat-input-area button:hover:not(:disabled) {
  transform: translateY(-1px);
  background: rgba(0, 255, 255, 0.22);
  border-color: #00ffff;
  box-shadow: 0 0 25px rgba(0, 255, 255, 0.3);
}

.chat-input-area button:active:not(:disabled) {
  transform: translateY(0);
}

.chat-input-area button:disabled {
  background: rgba(255, 255, 255, 0.03);
  border-color: rgba(255, 255, 255, 0.05);
  color: rgba(255, 255, 255, 0.2);
  box-shadow: none;
  cursor: not-allowed;
  opacity: 0.6;
}

/* ================= 加载动画 ================= */

.loading-indicator {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  color: rgba(0, 255, 255, 0.5);
  font-size: 14px;
  animation: pulse 1.5s ease-in-out infinite;
}

.loading-indicator::before {
  content: '';
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #00ffff;
  box-shadow: 0 0 10px rgba(0, 255, 255, 0.5);
  animation: dotBounce 1.4s ease-in-out infinite;
}

.loading-indicator::after {
  content: '';
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #00ffff;
  box-shadow: 0 0 10px rgba(0, 255, 255, 0.5);
  animation: dotBounce 1.4s ease-in-out 0.2s infinite;
}

@keyframes dotBounce {
  0%, 80%, 100% {
    transform: scale(0.6);
    opacity: 0.4;
  }
  40% {
    transform: scale(1);
    opacity: 1;
  }
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.6; }
}

/* ==================== 欢迎引导页 ==================== */

.welcome-screen {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 40px 20px;
  animation: fadeInUp 0.5s ease-out;
  height: 100%;
}

@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(15px); }
  to { opacity: 1; transform: translateY(0); }
}

.welcome-icon {
  width: 90px;
  height: 90px;
  margin-bottom: 20px;
  filter: drop-shadow(0 0 20px rgba(0, 255, 255, 0.25));
}

.welcome-icon svg {
  width: 100%;
  height: 100%;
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
  max-width: 500px;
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

/* ================= 响应式：窄屏隐藏侧面板 ================= */

@media (max-width: 960px) {
  .side-panel {
    display: none;
  }
}
</style>

<style>
/* el-dialog 全局赛博朋克深色样式 */
.agent-dialog {
  --el-dialog-bg-color: rgba(6, 14, 30, 0.98) !important;
}

.agent-dialog .el-dialog {
  background: rgba(6, 14, 30, 0.98) !important;
  border: 1px solid rgba(0, 255, 255, 0.2) !important;
  border-radius: 16px !important;
  box-shadow: 0 0 60px rgba(0, 255, 255, 0.1), 0 0 120px rgba(0, 0, 0, 0.6) !important;
  backdrop-filter: blur(20px);
}

.agent-dialog .el-dialog__header {
  padding: 20px 24px 16px;
  border-bottom: 1px solid rgba(0, 255, 255, 0.1);
  margin-right: 0;
}

.agent-dialog .el-dialog__title {
  color: #00ffff !important;
  font-size: 17px;
  font-weight: 700;
  letter-spacing: 2px;
  text-shadow: 0 0 10px rgba(0, 255, 255, 0.3);
}

.agent-dialog .el-dialog__headerbtn {
  top: 20px;
  right: 20px;
}

.agent-dialog .el-dialog__headerbtn .el-dialog__close {
  color: rgba(0, 255, 255, 0.5) !important;
  font-size: 20px;
}

.agent-dialog .el-dialog__headerbtn .el-dialog__close:hover {
  color: #00ffff !important;
}

.agent-dialog .el-dialog__body {
  padding: 16px 24px 20px;
}

.agent-dialog .el-dialog__footer {
  padding: 16px 24px 20px;
  border-top: 1px solid rgba(0, 255, 255, 0.08);
}

.agent-dialog .dialog-agent-list::-webkit-scrollbar {
  width: 4px;
}

.agent-dialog .dialog-agent-list::-webkit-scrollbar-thumb {
  background: rgba(0, 255, 255, 0.15);
  border-radius: 2px;
}

.agent-dialog .dialog-agent-list::-webkit-scrollbar-track {
  background: transparent;
}

/* dialog 底部按钮 */
.agent-dialog .el-button {
  background: rgba(0, 255, 255, 0.06) !important;
  border: 1px solid rgba(0, 255, 255, 0.2) !important;
  color: rgba(0, 255, 255, 0.7) !important;
  border-radius: 8px !important;
  font-weight: 600;
  letter-spacing: 1px;
  transition: all 0.3s;
}

.agent-dialog .el-button:hover {
  background: rgba(0, 255, 255, 0.12) !important;
  border-color: rgba(0, 255, 255, 0.4) !important;
  color: #00ffff !important;
}

.agent-dialog .el-button--primary {
  background: rgba(0, 255, 255, 0.15) !important;
  border-color: rgba(0, 255, 255, 0.35) !important;
  color: #00ffff !important;
  box-shadow: 0 0 15px rgba(0, 255, 255, 0.15);
}

.agent-dialog .el-button--primary:hover {
  background: rgba(0, 255, 255, 0.25) !important;
  border-color: #00ffff !important;
  box-shadow: 0 0 25px rgba(0, 255, 255, 0.3) !important;
}
</style>