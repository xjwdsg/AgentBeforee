<template>
  <div class="dashboard-wrapper">
    <!-- 背景氛围光与微弱点阵 -->
    <div class="bg-dots"></div>
    <div class="bg-orb orb-1"></div>
    <div class="bg-orb orb-2"></div>

    <div class="dashboard-inner">
      <!-- ==================== Hero 主展示区（固定高度，切换零跳变） ==================== -->
      <section class="hero-card" @mouseenter="stopAutoPlay" @mouseleave="startAutoPlay">
        <div class="hero-slides">
          <div
            v-for="(slide, index) in slides"
            :key="index"
            class="hero-slide"
            :class="{ active: currentSlide === index }"
          >
            <!-- 左侧文案区 -->
            <div class="hero-left">
              <div class="hero-badge" :class="slide.accent">
                <span class="badge-dot"></span>
                <span>{{ slide.badge }}</span>
              </div>

              <h1 class="hero-title">
                <span class="title-sub">{{ slide.title1 }}</span>
                <span class="title-main">{{ slide.title2 }}</span>
              </h1>

              <p class="hero-subtitle">{{ slide.subtitle }}</p>

              <div class="hero-actions">
                <router-link :to="slide.ctaTo" class="btn-primary">
                  <span>{{ slide.ctaText }}</span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </router-link>
                <router-link to="/userhome/skills" class="btn-secondary">
                  浏览技能库
                </router-link>
              </div>
            </div>

            <!-- 右侧拟真预览窗口（统一固定高度） -->
            <div class="hero-right">
              <!-- Slide 0: Code Agent 执行过程预览 -->
              <div v-if="index === 0" class="preview-window">
                <div class="win-bar">
                  <span class="win-dot red"></span>
                  <span class="win-dot yellow"></span>
                  <span class="win-dot green"></span>
                  <span class="win-title">CodePilot Agent · Live Execution</span>
                </div>
                <div class="win-body">
                  <div class="trace-step done">
                    <span class="step-icon">✓</span>
                    <div class="step-info">
                      <span class="step-name">检索项目代码结构</span>
                      <span class="step-tool">grep_search · src/api/</span>
                    </div>
                  </div>
                  <div class="trace-step done">
                    <span class="step-icon">✓</span>
                    <div class="step-info">
                      <span class="step-name">加载挂载技能指令</span>
                      <span class="step-tool">SKILL.md · code-reviewer</span>
                    </div>
                  </div>
                  <div class="trace-step running">
                    <span class="step-icon pulse">●</span>
                    <div class="step-info">
                      <span class="step-name">生成修复补丁并验证</span>
                      <span class="step-tool">replace_string_in_file</span>
                    </div>
                  </div>
                  <div class="mini-code">
                    <span class="code-kw">export const</span> <span class="code-fn">streamAgent</span> = <span class="code-kw">async</span> (prompt) =&gt; {<br />
                    &nbsp;&nbsp;<span class="code-kw">return await</span> fetch(<span class="code-str">`${API_BASE_URL}/chat`</span>);<br />
                    };
                  </div>
                </div>
              </div>

              <!-- Slide 1: 多智能体协作预览 -->
              <div v-else-if="index === 1" class="preview-window">
                <div class="win-bar">
                  <span class="win-dot red"></span>
                  <span class="win-dot yellow"></span>
                  <span class="win-dot green"></span>
                  <span class="win-title">Multi-Agent Room · SSE Stream</span>
                </div>
                <div class="win-body">
                  <div class="agent-pill">
                    <span class="pill-avatar pm">产</span>
                    <div class="pill-text">
                      <strong>产品经理</strong>
                      <span>明确需求边界与核心验收标准</span>
                    </div>
                    <span class="pill-status">已发言</span>
                  </div>
                  <div class="agent-pill">
                    <span class="pill-avatar be">后</span>
                    <div class="pill-text">
                      <strong>后端开发工程师</strong>
                      <span>设计流式接口与 Token 鉴权方案</span>
                    </div>
                    <span class="pill-status">已发言</span>
                  </div>
                  <div class="agent-pill active-pill">
                    <span class="pill-avatar sec">安</span>
                    <div class="pill-text">
                      <strong>安全工程师</strong>
                      <span>正在审计输入转义与越权风险...</span>
                    </div>
                    <span class="pill-status live">输出中</span>
                  </div>
                  <div class="agent-pill">
                    <span class="pill-avatar qa">测</span>
                    <div class="pill-text">
                      <strong>质量保障</strong>
                      <span>等待汇总测试用例与回归清单</span>
                    </div>
                    <span class="pill-status">待命中</span>
                  </div>
                </div>
              </div>

              <!-- Slide 2: Skill 工作室与 RAG 预览 -->
              <div v-else class="preview-window">
                <div class="win-bar">
                  <span class="win-dot red"></span>
                  <span class="win-dot yellow"></span>
                  <span class="win-dot green"></span>
                  <span class="win-title">Skill Studio · Progressive Structure</span>
                </div>
                <div class="win-body tree-body">
                  <div class="tree-row root">skills / code-reviewer /</div>
                  <div class="tree-row"><span class="lv-chip l1">L1</span> metadata.name &amp; description</div>
                  <div class="tree-row"><span class="lv-chip l2">L2</span> SKILL.md <span class="tree-note">意图匹配加载</span></div>
                  <div class="tree-row"><span class="lv-chip l3">L3</span> references / guidelines.md</div>
                  <div class="tree-row"><span class="lv-chip l3">L3</span> scripts / check.py <span class="tree-note">CodeMirror 6</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 底部轮播控制条 -->
        <div class="hero-footer">
          <div class="slide-tabs">
            <button
              v-for="(slide, index) in slides"
              :key="index"
              type="button"
              class="slide-tab"
              :class="{ active: currentSlide === index }"
              @click="goToSlide(index)"
            >
              <span class="tab-index">0{{ index + 1 }}</span>
              <span class="tab-label">{{ slide.shortLabel }}</span>
              <span class="tab-bar"></span>
            </button>
          </div>
          <div class="slide-arrows">
            <button type="button" class="arrow-btn" @click="prevSlide" aria-label="上一页">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
            <button type="button" class="arrow-btn" @click="nextSlide" aria-label="下一页">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </div>
        </div>
      </section>

      <!-- ==================== 核心功能快捷入口 ==================== -->
      <section class="modules-section">
        <div class="section-header">
          <div>
            <h3>核心工作区</h3>
            <p class="section-sub">选择下方模块快速进入，或通过左侧导航栏随时切换</p>
          </div>
          <span class="section-en">WORKSPACE MODULES</span>
        </div>

        <div class="cards-grid">
          <router-link
            v-for="item in quickModules"
            :key="item.to"
            :to="item.to"
            class="module-card"
            :class="item.accent"
          >
            <div class="module-top">
              <div class="module-icon-box">
                <svg v-if="item.icon === 'agent'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                </svg>
                <svg v-else-if="item.icon === 'multi'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="18" cy="5" r="3" />
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="19" r="3" />
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                  <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                </svg>
                <svg v-else-if="item.icon === 'rag'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                </svg>
                <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="16 18 22 12 16 6" />
                  <polyline points="8 6 2 12 8 18" />
                </svg>
              </div>
              <span class="module-tag">{{ item.tag }}</span>
            </div>

            <h4>{{ item.title }}</h4>
            <p>{{ item.desc }}</p>

            <div class="module-footer">
              <span class="module-enter">进入工作区</span>
              <svg class="enter-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </div>
          </router-link>
        </div>
      </section>

      <!-- ==================== 底部两栏：推荐工作流 + 平台能力概览 ==================== -->
      <section class="bottom-grid">
        <!-- 左栏：快速上手工作流 -->
        <div class="panel-card">
          <div class="panel-head">
            <div>
              <h3>推荐开发工作流</h3>
              <p class="panel-sub">按步骤串联知识库、自定义技能与多智能体能力</p>
            </div>
            <span class="panel-tag">QUICK START</span>
          </div>

          <div class="workflow-list">
            <router-link
              v-for="(wf, idx) in workflows"
              :key="wf.to"
              :to="wf.to"
              class="workflow-item"
            >
              <span class="wf-num">0{{ idx + 1 }}</span>
              <div class="wf-body">
                <strong>{{ wf.title }}</strong>
                <span>{{ wf.desc }}</span>
              </div>
              <span class="wf-go">{{ wf.action }} →</span>
            </router-link>
          </div>
        </div>

        <!-- 右栏：平台特性与快捷管理 -->
        <div class="panel-card">
          <div class="panel-head">
            <div>
              <h3>平台能力概览</h3>
              <p class="panel-sub">开箱即用的 Code Agent 基础设施</p>
            </div>
            <span class="panel-tag">CAPABILITIES</span>
          </div>

          <div class="cap-grid">
            <div v-for="cap in capabilities" :key="cap.label" class="cap-item">
              <span class="cap-value">{{ cap.value }}</span>
              <span class="cap-label">{{ cap.label }}</span>
              <span class="cap-note">{{ cap.note }}</span>
            </div>
          </div>

          <div class="quick-links">
            <router-link to="/userhome/skills" class="quick-link-btn">
              <span>管理已有技能树</span>
              <span>→</span>
            </router-link>
            <router-link to="/userhome/profile" class="quick-link-btn">
              <span>账户与安全中心</span>
              <span>→</span>
            </router-link>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

const slides = [
  {
    accent: 'accent-cyan',
    shortLabel: '智能代码助手',
    badge: 'CODE AGENT',
    title1: 'CodePilot AI',
    title2: '智能代码助手平台',
    subtitle: '可视化展示 Agent 推理步骤与工具调用过程，支持流式输出、Markdown 高亮与技能动态挂载。',
    ctaText: '开始智能编程对话',
    ctaTo: '/userhome/llm'
  },
  {
    accent: 'accent-indigo',
    shortLabel: '多角色协同',
    badge: 'MULTI-AGENT ROOM',
    title1: 'Multi-Agent',
    title2: '多角色协同讨论',
    subtitle: '自由组建产品、前后端、测试、安全等 AI 专家团队，SSE 实时流式输出多视角分析方案。',
    ctaText: '进入多智能体会话',
    ctaTo: '/userhome/multi'
  },
  {
    accent: 'accent-emerald',
    shortLabel: '技能与知识库',
    badge: 'SKILL STUDIO & RAG',
    title1: 'Skills & RAG',
    title2: '技能工作室与知识库',
    subtitle: '按 L1/L2/L3 渐进式结构在线编排 Skill，结合多种文档切片策略提升知识检索准确度。',
    ctaText: '前往技能工作室',
    ctaTo: '/userhome/create-skill'
  }
];

const quickModules = [
  {
    icon: 'agent',
    accent: 'card-cyan',
    tag: '流式推理',
    title: '智能助手',
    desc: '单 Agent 代码问答与任务执行，支持步骤拆解、思考链折叠、代码高亮与多选 Skill。',
    to: '/userhome/llm'
  },
  {
    icon: 'multi',
    accent: 'card-indigo',
    tag: '多角色协作',
    title: '多智能体会话',
    desc: '自定义参与讨论的专家角色，从产品、架构、开发、测试、安全等多视角共同给出方案。',
    to: '/userhome/multi'
  },
  {
    icon: 'rag',
    accent: 'card-emerald',
    tag: '知识增强',
    title: 'RAG 文档管理',
    desc: '支持 txt/pdf/md/doc/docx 上传，按句、按段、递归或大模型切分并实时预览切片。',
    to: '/userhome/document'
  },
  {
    icon: 'skill',
    accent: 'card-sky',
    tag: 'L1 / L2 / L3',
    title: '技能工作室',
    desc: '在线组装 SKILL.md、参考文档与脚本文件，内置 CodeMirror 6 多语言代码高亮编辑器。',
    to: '/userhome/create-skill'
  }
];

const workflows = [
  {
    title: '导入项目知识库文档',
    desc: '上传接口文档或规范说明，选择合适的切片策略构建 RAG 索引',
    action: '去上传',
    to: '/userhome/document'
  },
  {
    title: '编排团队专属 AI Skill',
    desc: '配置元数据、SKILL.md 核心指令及参考脚本，沉淀可复用工作流',
    action: '去创建',
    to: '/userhome/create-skill'
  },
  {
    title: '挂载技能启动 Code Agent',
    desc: '在对话前多选技能，实时查看 Agent 步骤推理、工具调用与最终代码',
    action: '去对话',
    to: '/userhome/llm'
  },
  {
    title: '发起多角色技术评审',
    desc: '拉齐产品、研发、测试与安全视角，快速输出架构与风险评估结论',
    action: '去讨论',
    to: '/userhome/multi'
  }
];

const capabilities = [
  { value: '8+', label: '内置专家角色', note: '多智能体自由组队' },
  { value: '4 种', label: 'RAG 切分策略', note: '句/段/递归/大模型' },
  { value: 'L1-L3', label: '渐进式 Skill', note: '按需加载上下文' },
  { value: 'SSE', label: '实时流式渲染', note: '步骤与答案分离' }
];

const currentSlide = ref(0);
let timer = null;

const nextSlide = () => {
  currentSlide.value = (currentSlide.value + 1) % slides.length;
};

const prevSlide = () => {
  currentSlide.value = (currentSlide.value - 1 + slides.length) % slides.length;
};

const goToSlide = (index) => {
  currentSlide.value = index;
};

const startAutoPlay = () => {
  stopAutoPlay();
  timer = setInterval(nextSlide, 6000);
};

const stopAutoPlay = () => {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
};

onMounted(() => {
  startAutoPlay();
});

onUnmounted(() => {
  stopAutoPlay();
});
</script>

<style scoped>
.dashboard-wrapper {
  position: relative;
  min-height: 100%;
  width: 100%;
  box-sizing: border-box;
  padding: 22px 26px 32px;
  color: #e2e8f0;
  background: linear-gradient(160deg, #070d1b 0%, #0a1326 55%, #060b16 100%);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Microsoft YaHei", sans-serif;
  overflow-x: hidden;
}

.bg-dots {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(rgba(148, 163, 184, 0.12) 1px, transparent 1px);
  background-size: 28px 28px;
  mask-image: radial-gradient(ellipse 85% 75% at 50% 25%, #000 40%, transparent 100%);
  pointer-events: none;
  z-index: 0;
}

.bg-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(95px);
  pointer-events: none;
  z-index: 0;
}

.orb-1 {
  width: 440px;
  height: 440px;
  top: -130px;
  right: 6%;
  background: rgba(56, 189, 248, 0.14);
}

.orb-2 {
  width: 380px;
  height: 380px;
  bottom: -90px;
  left: 4%;
  background: rgba(99, 102, 241, 0.12);
}

.dashboard-inner {
  position: relative;
  z-index: 1;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* ==================== Hero 卡片（严格固定高度，彻底消除跳变） ==================== */
.hero-card {
  position: relative;
  border-radius: 18px;
  background: linear-gradient(135deg, rgba(15, 23, 42, 0.86) 0%, rgba(10, 18, 36, 0.94) 100%);
  border: 1px solid rgba(148, 163, 184, 0.16);
  box-shadow:
    0 20px 50px rgba(0, 0, 0, 0.42),
    inset 0 1px 0 rgba(255, 255, 255, 0.08);
  overflow: hidden;
  backdrop-filter: blur(14px);
}

.hero-slides {
  position: relative;
  height: 356px; /* 固定高度：无论哪一页激活，容器高度完全一致 */
}

.hero-slide {
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  align-items: center;
  gap: 32px;
  padding: 28px 40px;
  opacity: 0;
  transition: opacity 0.45s ease;
  pointer-events: none;
}

.hero-slide.active {
  opacity: 1;
  pointer-events: auto;
  z-index: 2;
}

/* 左侧文案 */
.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1.6px;
  margin-bottom: 14px;
  background: rgba(56, 189, 248, 0.1);
  border: 1px solid rgba(56, 189, 248, 0.25);
  color: #38bdf8;
}

.hero-badge.accent-indigo {
  background: rgba(129, 140, 248, 0.12);
  border-color: rgba(129, 140, 248, 0.3);
  color: #a5b4fc;
}

.hero-badge.accent-emerald {
  background: rgba(52, 211, 153, 0.1);
  border-color: rgba(52, 211, 153, 0.28);
  color: #6ee7b7;
}

.badge-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  box-shadow: 0 0 8px currentColor;
}

.hero-title {
  margin: 0 0 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.title-sub {
  font-size: 17px;
  font-weight: 500;
  color: #94a3b8;
  letter-spacing: 0.5px;
}

.title-main {
  font-size: 38px;
  line-height: 1.18;
  font-weight: 800;
  letter-spacing: -0.5px;
  background: linear-gradient(135deg, #f8fafc 20%, #7dd3fc 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hero-subtitle {
  margin: 0 0 24px;
  font-size: 14.5px;
  line-height: 1.7;
  color: #94a3b8;
  max-width: 560px;
}

.hero-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.btn-primary {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 22px;
  border-radius: 10px;
  background: linear-gradient(135deg, #38bdf8 0%, #6366f1 100%);
  color: #ffffff;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  box-shadow: 0 8px 24px rgba(56, 189, 248, 0.24);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.btn-primary svg {
  width: 16px;
  height: 16px;
  transition: transform 0.2s ease;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 28px rgba(56, 189, 248, 0.34);
}

.btn-primary:hover svg {
  transform: translateX(3px);
}

.btn-secondary {
  display: inline-flex;
  align-items: center;
  padding: 10px 20px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(148, 163, 184, 0.22);
  color: #cbd5e1;
  font-size: 14px;
  font-weight: 500;
  text-decoration: none;
  transition: background 0.2s ease, border-color 0.2s ease, color 0.2s ease;
}

.btn-secondary:hover {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(148, 163, 184, 0.4);
  color: #f8fafc;
}

/* 右侧拟真窗口（固定高度 292px） */
.hero-right {
  display: flex;
  justify-content: flex-end;
}

.preview-window {
  width: 100%;
  max-width: 460px;
  height: 292px;
  display: flex;
  flex-direction: column;
  border-radius: 14px;
  background: rgba(6, 11, 23, 0.9);
  border: 1px solid rgba(148, 163, 184, 0.16);
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.4);
  overflow: hidden;
}

.win-bar {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 14px;
  background: rgba(15, 23, 42, 0.88);
  border-bottom: 1px solid rgba(148, 163, 184, 0.12);
  flex-shrink: 0;
}

.win-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
}
.win-dot.red { background: #f87171; opacity: 0.85; }
.win-dot.yellow { background: #fbbf24; opacity: 0.85; }
.win-dot.green { background: #34d399; opacity: 0.85; }

.win-title {
  margin-left: 8px;
  font-size: 11.5px;
  color: #64748b;
  font-family: 'Consolas', 'Courier New', monospace;
}

.win-body {
  flex: 1;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 8px;
}

/* Preview 0: Agent Trace */
.trace-step {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 10px;
  border-radius: 8px;
  background: rgba(30, 41, 59, 0.45);
  border: 1px solid rgba(148, 163, 184, 0.1);
}

.trace-step.running {
  background: rgba(56, 189, 248, 0.08);
  border-color: rgba(56, 189, 248, 0.28);
}

.step-icon {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 700;
  flex-shrink: 0;
  background: rgba(52, 211, 153, 0.15);
  color: #34d399;
}

.step-icon.pulse {
  background: rgba(56, 189, 248, 0.18);
  color: #38bdf8;
  animation: softPulse 1.6s ease-in-out infinite;
}

@keyframes softPulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}

.step-info {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.step-name {
  font-size: 12.5px;
  font-weight: 600;
  color: #e2e8f0;
}

.step-tool {
  font-size: 11px;
  color: #64748b;
  font-family: 'Consolas', 'Courier New', monospace;
}

.mini-code {
  padding: 9px 12px;
  border-radius: 8px;
  background: rgba(2, 6, 17, 0.85);
  border: 1px solid rgba(148, 163, 184, 0.1);
  font-family: 'Consolas', 'Courier New', monospace;
  font-size: 11.5px;
  line-height: 1.55;
  color: #cbd5e1;
}

.code-kw { color: #c084fc; }
.code-fn { color: #38bdf8; }
.code-str { color: #6ee7b7; }

/* Preview 1: Multi-Agent */
.agent-pill {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border-radius: 9px;
  background: rgba(30, 41, 59, 0.45);
  border: 1px solid rgba(148, 163, 184, 0.1);
}

.agent-pill.active-pill {
  background: rgba(99, 102, 241, 0.12);
  border-color: rgba(129, 140, 248, 0.35);
}

.pill-avatar {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  color: #fff;
  flex-shrink: 0;
}
.pill-avatar.pm { background: linear-gradient(135deg, #7c3aed, #a78bfa); }
.pill-avatar.be { background: linear-gradient(135deg, #059669, #34d399); }
.pill-avatar.sec { background: linear-gradient(135deg, #e11d48, #fb7185); }
.pill-avatar.qa { background: linear-gradient(135deg, #d97706, #fbbf24); }

.pill-text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.pill-text strong {
  font-size: 12.5px;
  color: #f1f5f9;
}

.pill-text span {
  font-size: 11px;
  color: #94a3b8;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pill-status {
  font-size: 11px;
  color: #64748b;
  flex-shrink: 0;
}

.pill-status.live {
  color: #818cf8;
  font-weight: 600;
}

/* Preview 2: Skill Tree */
.tree-body {
  font-family: 'Consolas', 'Courier New', monospace;
}

.tree-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 8px;
  font-size: 12px;
  color: #cbd5e1;
  background: rgba(30, 41, 59, 0.4);
  border: 1px solid rgba(148, 163, 184, 0.08);
}

.tree-row.root {
  background: transparent;
  border: none;
  padding: 2px 4px;
  color: #38bdf8;
  font-weight: 700;
}

.lv-chip {
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 10px;
  font-weight: 700;
}
.lv-chip.l1 { background: rgba(56, 189, 248, 0.16); color: #38bdf8; }
.lv-chip.l2 { background: rgba(129, 140, 248, 0.18); color: #a5b4fc; }
.lv-chip.l3 { background: rgba(52, 211, 153, 0.16); color: #6ee7b7; }

.tree-note {
  margin-left: auto;
  font-size: 10.5px;
  color: #64748b;
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif;
}

/* Hero 底部切换栏 */
.hero-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 13px 40px;
  border-top: 1px solid rgba(148, 163, 184, 0.12);
  background: rgba(6, 11, 23, 0.48);
}

.slide-tabs {
  display: flex;
  gap: 24px;
  flex-wrap: wrap;
}

.slide-tab {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 5px 2px;
  background: none;
  border: none;
  color: #64748b;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: color 0.2s ease;
}

.slide-tab:hover { color: #cbd5e1; }
.slide-tab.active { color: #f8fafc; }

.tab-index {
  font-family: 'Consolas', monospace;
  font-size: 11.5px;
  color: #475569;
}

.slide-tab.active .tab-index { color: #38bdf8; }

.tab-bar {
  position: absolute;
  left: 0;
  right: 0;
  bottom: -13px;
  height: 2px;
  background: transparent;
  transition: background 0.25s ease;
}

.slide-tab.active .tab-bar {
  background: linear-gradient(90deg, #38bdf8, #818cf8);
}

.slide-arrows {
  display: flex;
  gap: 8px;
}

.arrow-btn {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  border: 1px solid rgba(148, 163, 184, 0.18);
  background: rgba(15, 23, 42, 0.7);
  color: #94a3b8;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.arrow-btn svg { width: 15px; height: 15px; }

.arrow-btn:hover {
  border-color: rgba(56, 189, 248, 0.45);
  color: #f8fafc;
  background: rgba(56, 189, 248, 0.1);
}

/* ==================== 核心工作区卡片 ==================== */
.section-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  margin-bottom: 14px;
  gap: 12px;
}

.section-header h3 {
  margin: 0 0 3px;
  font-size: 18px;
  font-weight: 700;
  color: #f1f5f9;
}

.section-sub {
  margin: 0;
  font-size: 13px;
  color: #64748b;
}

.section-en {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 2px;
  color: #475569;
}

.cards-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.module-card {
  display: flex;
  flex-direction: column;
  padding: 20px;
  border-radius: 15px;
  background: rgba(15, 23, 42, 0.74);
  border: 1px solid rgba(148, 163, 184, 0.14);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05);
  text-decoration: none;
  color: inherit;
  transition: transform 0.22s ease, border-color 0.22s ease, background 0.22s ease, box-shadow 0.22s ease;
}

.module-card:hover {
  transform: translateY(-3px);
  background: rgba(15, 23, 42, 0.94);
  box-shadow: 0 14px 32px rgba(0, 0, 0, 0.36);
}

.module-card.card-cyan:hover { border-color: rgba(56, 189, 248, 0.45); }
.module-card.card-indigo:hover { border-color: rgba(129, 140, 248, 0.45); }
.module-card.card-emerald:hover { border-color: rgba(52, 211, 153, 0.45); }
.module-card.card-sky:hover { border-color: rgba(96, 165, 250, 0.45); }

.module-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.module-icon-box {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.module-icon-box svg { width: 20px; height: 20px; }

.card-cyan .module-icon-box { background: rgba(56, 189, 248, 0.12); border: 1px solid rgba(56, 189, 248, 0.25); color: #38bdf8; }
.card-indigo .module-icon-box { background: rgba(129, 140, 248, 0.12); border: 1px solid rgba(129, 140, 248, 0.25); color: #a5b4fc; }
.card-emerald .module-icon-box { background: rgba(52, 211, 153, 0.12); border: 1px solid rgba(52, 211, 153, 0.25); color: #34d399; }
.card-sky .module-icon-box { background: rgba(96, 165, 250, 0.12); border: 1px solid rgba(96, 165, 250, 0.25); color: #60a5fa; }

.module-tag {
  font-size: 11px;
  font-weight: 600;
  padding: 3px 9px;
  border-radius: 999px;
  color: #94a3b8;
  background: rgba(148, 163, 184, 0.1);
  border: 1px solid rgba(148, 163, 184, 0.14);
}

.module-card h4 {
  margin: 0 0 8px;
  font-size: 16px;
  font-weight: 700;
  color: #f1f5f9;
}

.module-card p {
  margin: 0 0 16px;
  flex: 1;
  font-size: 13px;
  line-height: 1.62;
  color: #94a3b8;
}

.module-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 12px;
  border-top: 1px solid rgba(148, 163, 184, 0.1);
  font-size: 12.5px;
  font-weight: 600;
  color: #cbd5e1;
}

.enter-arrow {
  width: 15px;
  height: 15px;
  color: #64748b;
  transition: transform 0.2s ease, color 0.2s ease;
}

.module-card:hover .enter-arrow {
  transform: translateX(4px);
  color: #38bdf8;
}

/* ==================== 底部两栏：工作流 + 能力概览 ==================== */
.bottom-grid {
  display: grid;
  grid-template-columns: 1.45fr 1fr;
  gap: 18px;
}

.panel-card {
  display: flex;
  flex-direction: column;
  padding: 22px 24px;
  border-radius: 16px;
  background: rgba(15, 23, 42, 0.72);
  border: 1px solid rgba(148, 163, 184, 0.14);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05);
}

.panel-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 16px;
  gap: 12px;
}

.panel-head h3 {
  margin: 0 0 4px;
  font-size: 16.5px;
  font-weight: 700;
  color: #f1f5f9;
}

.panel-sub {
  margin: 0;
  font-size: 12.5px;
  color: #64748b;
}

.panel-tag {
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 1.5px;
  color: #64748b;
  padding: 3px 8px;
  border-radius: 6px;
  background: rgba(148, 163, 184, 0.08);
}

.workflow-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.workflow-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 14px;
  border-radius: 11px;
  background: rgba(6, 11, 23, 0.55);
  border: 1px solid rgba(148, 163, 184, 0.1);
  text-decoration: none;
  color: inherit;
  transition: border-color 0.2s ease, background 0.2s ease, transform 0.2s ease;
}

.workflow-item:hover {
  border-color: rgba(56, 189, 248, 0.35);
  background: rgba(15, 23, 42, 0.9);
  transform: translateX(3px);
}

.wf-num {
  font-family: 'Consolas', monospace;
  font-size: 12px;
  font-weight: 700;
  color: #38bdf8;
  background: rgba(56, 189, 248, 0.1);
  border: 1px solid rgba(56, 189, 248, 0.2);
  padding: 4px 8px;
  border-radius: 7px;
  flex-shrink: 0;
}

.wf-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.wf-body strong {
  font-size: 13.5px;
  color: #e2e8f0;
}

.wf-body span {
  font-size: 12px;
  color: #94a3b8;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.wf-go {
  font-size: 12px;
  font-weight: 600;
  color: #38bdf8;
  flex-shrink: 0;
}

/* 右栏能力网格 */
.cap-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 16px;
}

.cap-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 14px 16px;
  border-radius: 11px;
  background: rgba(6, 11, 23, 0.55);
  border: 1px solid rgba(148, 163, 184, 0.1);
}

.cap-value {
  font-size: 22px;
  font-weight: 800;
  background: linear-gradient(135deg, #f8fafc 10%, #38bdf8 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.cap-label {
  font-size: 13px;
  font-weight: 600;
  color: #e2e8f0;
}

.cap-note {
  font-size: 11.5px;
  color: #64748b;
}

.quick-links {
  margin-top: auto;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.quick-link-btn {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 11px 14px;
  border-radius: 10px;
  background: rgba(56, 189, 248, 0.08);
  border: 1px solid rgba(56, 189, 248, 0.2);
  color: #7dd3fc;
  font-size: 12.5px;
  font-weight: 600;
  text-decoration: none;
  transition: background 0.2s ease, border-color 0.2s ease, color 0.2s ease;
}

.quick-link-btn:hover {
  background: rgba(56, 189, 248, 0.16);
  border-color: rgba(56, 189, 248, 0.45);
  color: #f8fafc;
}

/* 响应式适配 */
@media (max-width: 1160px) {
  .cards-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .bottom-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 960px) {
  .hero-slides {
    height: auto;
    min-height: 540px;
  }
  .hero-slide {
    grid-template-columns: 1fr;
    gap: 20px;
    padding: 24px 22px;
  }
  .hero-right {
    justify-content: flex-start;
  }
  .preview-window {
    max-width: 100%;
  }
}

@media (max-width: 680px) {
  .dashboard-wrapper {
    padding: 16px;
  }
  .cards-grid {
    grid-template-columns: 1fr;
  }
  .hero-footer {
    padding: 12px 18px;
  }
  .title-main {
    font-size: 28px;
  }
}
</style>
