# AgentBeforee (CodePilot AI Web)

CodePilot AI 的前端工作台（Vue 3 + Vite + Element Plus），面向 **Code Agent 智能编程、多智能体协同讨论、RAG 知识库文档管理** 与 **AI Skill 在线编排**。

## 核心功能

- **智能编程助手（Code Agent）**
  - 支持流式输出与结构化 Agent 事件解析（`step_start` / `reasoning` / `step_end` / `status` / `content` / `done` / `error`），可视化折叠展示执行步骤、工具调用与思考过程。
  - 支持 Markdown 渲染与多语言代码高亮（`markdown-it` + `highlight.js`），禁用原始 HTML 防止 XSS。
  - 支持历史会话管理以及在对话前多选挂载已创建的 Skill。
- **多智能体会话室（Multi-Agent）**
  - 支持按场景自由勾选参与讨论的专家角色（业务方、产品经理、用户研究员、前后端开发、测试、安全、产品运营等）。
  - 基于 SSE 流式接收各角色发言并实时渲染，支持历史会话回溯与删除。
- **RAG 文档管理**
  - 支持拖拽上传 `.txt` / `.pdf` / `.md` / `.doc` / `.docx` 文档。
  - 支持选择切分策略（按句切分 / 按段切分 / 递归切分 / 大模型切分），并在右侧实时预览文档切片与字符统计。
- **AI Skill 工作室与技能列表**
  - 基于「渐进式暴露」三级结构（`L1 元数据` / `L2 SKILL.md 核心指令` / `L3 references · assets · scripts`）在线创建、编辑与删除技能。
  - 内置 `CodeMirror 6` 多语言代码编辑器（脚本编写）与 `wangEditor` 富文本编辑器（参考文档编写），支持树形目录浏览。
- **用户认证与安全中心**
  - 邮箱验证码注册、登录、密码修改与 Token 登出（统一通过 `src/utils/request.js` 自动注入鉴权头与处理 `401` 过期跳转）。

## 技术栈

- **框架**：Vue 3 (`<script setup>`) + Vue Router 5 + Vite 7
- **UI 组件库**：Element Plus
- **网络请求**：Axios + 原生 Fetch ReadableStream（流式 / SSE）
- **Markdown 与编辑器**：`markdown-it`、`highlight.js`、`CodeMirror 6`、`@wangeditor/editor`

## 快速开始

### 1. 环境要求

- Node.js `>= 18`（推荐 LTS）
- npm `>= 9`

### 2. 克隆仓库并安装依赖

```bash
git clone https://github.com/xjwdsg/AgentBeforee.git
cd AgentBeforee
npm install
```

### 3. 配置后端地址（可选）

项目默认请求 `http://localhost:8080`。如果你的后端运行在其他地址或端口，可复制模板文件并修改：

```bash
cp .env.example .env.local
```

编辑 `.env.local`：

```env
VITE_API_BASE_URL=http://localhost:8080
```

> `.env.local` 已被 `.gitignore` 忽略，不会提交到 Git 仓库。

### 4. 本地启动与生产构建

```bash
# 启动开发服务器
npm run dev

# 生产环境构建（产物输出至 dist/）
npm run build

# 本地预览生产构建结果
npm run preview
```

## 目录结构

```text
├── .env.example                # 环境变量配置模板
├── index.html                  # 应用入口 HTML
├── package.json                # 依赖与脚本配置
├── vite.config.js              # Vite 构建配置
├── docs/                       # 接口契约与项目文档
└── src/
    ├── main.js                 # 应用初始化
    ├── App.vue                 # 根组件
    ├── router/
    │   └── router.js           # 路由配置与登录守卫
    ├── utils/
    │   └── request.js          # Axios 封装、环境变量读取与 401 拦截
    └── components/
        ├── Login.vue           # 登录页
        ├── Register.vue        # 注册页
        └── User/
            ├── menu.vue            # 主布局与侧边导航栏
            ├── boarddash.vue       # 主页仪表盘
            ├── llm.vue             # 智能编程助手（Code Agent）
            ├── multiAi.vue         # 多智能体会话室
            ├── document.vue        # RAG 文档与切片管理
            ├── createSkill.vue     # AI Skill 在线创建/编辑
            ├── skillList.vue       # 技能目录树列表
            ├── SkillTreeNode.vue   # 递归目录树节点组件
            ├── SkillFileEditor.vue # 代码/富文本文件编辑器
            └── UserInfo.vue        # 安全中心（修改密码）
```

## 开源协议

本项目基于 [MIT License](./LICENSE) 开源。
