<template>
  <div class="app-layout">
    <!-- 左侧侧边栏 -->
    <aside class="sidebar">
      <div class="logo">
        <h2>CodePilot AI</h2>
      </div>
      <nav class="menu">
        <router-link to="/userhome/dashboard" class="menu-item" active-class="active">
          <span class="icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="3" width="7" height="7" rx="1"/>
              <rect x="14" y="3" width="7" height="7" rx="1"/>
              <rect x="3" y="14" width="7" height="7" rx="1"/>
              <rect x="14" y="14" width="7" height="7" rx="1"/>
            </svg>
          </span>
          主页仪表盘
        </router-link>
        <router-link to="/userhome/profile" class="menu-item" active-class="active">
          <span class="icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
          </span>
          个人信息
        </router-link>
        <router-link to="/userhome/llm" class="menu-item" active-class="active">
          <span class="icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
            </svg>
          </span>
          智能助手
        </router-link>
        <router-link to="/userhome/document" class="menu-item" active-class="active">
          <span class="icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/>
              <polyline points="10 9 9 9 8 9"/>
            </svg>
          </span>
          RAG 文档管理
        </router-link>
        <router-link to="/userhome/multi" class="menu-item" active-class="active">
          <span class="icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="18" cy="5" r="3"/>
              <circle cx="6" cy="12" r="3"/>
              <circle cx="18" cy="19" r="3"/>
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
            </svg>
          </span>
          多智能体会话
        </router-link>
        <router-link to="/userhome/create-skill" class="menu-item" active-class="active">
          <span class="icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
            </svg>
          </span>
          技能工作室
        </router-link>
        <router-link to="/userhome/skills" class="menu-item" active-class="active">
          <span class="icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
              <line x1="8" y1="11" x2="16" y2="11"/><line x1="8" y1="15" x2="16" y2="15"/>
            </svg>
          </span>
          技能列表
        </router-link>
        <div class="menu-item logout" @click="handleLogout">
          <span class="icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
          </span>
          退出登录
        </div>
      </nav>
    </aside>

    <!-- 右侧主内容区域 -->
    <main class="main-content">
      <!-- 顶部栏 (可选，如果 boarddash 自带导航栏，这里可以简略或作为全局头部) -->
      <header class="top-bar">
        <div class="breadcrumb">
          当前位置: {{ currentRouteName }}
        </div>
        <div class="user-actions">
          <span>欢迎回来, {{ username }}</span>
        </div>
      </header>

      <!-- 子路由视图 -->
      <div class="content-view">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </div>
    </main>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import request from '../../utils/request.js';

const route = useRoute();
const router = useRouter();
const username = computed(() => localStorage.getItem('username') || 'User');

// 根据当前路由显式面包屑名称
const currentRouteName = computed(() => {
  switch (route.path) {
    case '/userhome/dashboard':
    case '/userhome':
      return '主页仪表盘';
    case '/userhome/profile':
      return '个人信息';
    case '/userhome/llm':
      return '智能助手';
    case '/userhome/document':
      return 'RAG 文档管理';
    case '/userhome/multi':
      return '多智能体会话';
    case '/userhome/create-skill':
      return '技能工作室';
    case '/userhome/skills':
      return '技能列表';
    default:
      return '未知页面';
  }
});

const handleLogout = async () => {
  // 1) 先调后端登出接口（后端会把当前 token 加入黑名单），再清理本地登录态，
  //    避免登出后 token 在剩余有效期（12 小时）内仍被盗用
  const token = localStorage.getItem('token');
  if (token) {
    try {
      await request.post('/logout');
    } catch (e) {
      // 后端不可达 / token 已失效（401 已由拦截器处理跳登录），继续本地登出
    }
  }
  // 2) 清理本地登录态，避免路由守卫把用户重定向回受保护页面
  localStorage.removeItem('token');
  sessionStorage.removeItem('token');
  localStorage.removeItem('userId');
  router.replace('/login');
};
</script>

<style scoped>
.app-layout {
  display: flex;
  height: 100vh;
  width: 100vw;
  background: radial-gradient(ellipse at 30% 50%, #0c1528 0%, #060d1a 100%);
  overflow: hidden;
}

/* 侧边栏样式 */
.sidebar {
  width: 250px;
  background: rgba(6, 12, 28, 0.92);
  backdrop-filter: blur(12px);
  color: white;
  display: flex;
  flex-direction: column;
  box-shadow: 2px 0 25px rgba(0, 0, 0, 0.5);
  border-right: 1px solid rgba(0, 255, 255, 0.08);
  flex-shrink: 0;
}

.logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 1px solid rgba(0, 255, 255, 0.1);
}

.logo h2 {
  margin: 0;
  font-size: 20px;
  font-weight: bold;
  letter-spacing: 3px;
  color: #00ffff;
  text-shadow: 0 0 15px rgba(0, 255, 255, 0.4);
}

.menu {
  flex: 1;
  padding: 20px 0;
  overflow-y: auto;
}

.menu::-webkit-scrollbar {
  width: 3px;
}

.menu::-webkit-scrollbar-thumb {
  background: rgba(0, 255, 255, 0.12);
  border-radius: 2px;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 12px 20px;
  margin: 4px 12px;
  border-radius: 8px;
  color: rgba(180, 200, 230, 0.6);
  text-decoration: none;
  transition: all 0.3s;
  cursor: pointer;
}

.menu-item:hover {
  background-color: rgba(0, 255, 255, 0.06);
  color: #c8e4ff;
}

.menu-item.active {
  background: rgba(0, 255, 255, 0.08);
  color: #00ffff;
  box-shadow: 0 0 15px rgba(0, 255, 255, 0.1);
  border: 1px solid rgba(0, 255, 255, 0.2);
  text-shadow: 0 0 8px rgba(0, 255, 255, 0.3);
}

.menu-item .icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  margin-right: 10px;
  flex-shrink: 0;
}

.menu-item.active .icon {
  filter: drop-shadow(0 0 4px rgba(0, 255, 255, 0.5));
}

.menu-item .icon svg {
  width: 20px;
  height: 20px;
}

.logout {
  margin-top: auto;
  border-top: 1px solid rgba(0, 255, 255, 0.08);
  color: rgba(255, 120, 120, 0.5);
}

.logout:hover {
  color: #ff6666;
  background-color: rgba(255, 80, 80, 0.08);
}

/* 主内容区样式 */
.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.top-bar {
  height: 60px;
  background: rgba(6, 12, 28, 0.7);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 30px;
  border-bottom: 1px solid rgba(0, 255, 255, 0.08);
  z-index: 10;
}

.breadcrumb {
  font-size: 15px;
  color: rgba(0, 255, 255, 0.6);
  letter-spacing: 1px;
}

.user-actions {
  font-size: 14px;
  color: rgba(180, 200, 230, 0.5);
}

.content-view {
  flex: 1;
  padding: 7px;
  overflow-y: auto;
  position: relative;
  background: transparent;
}

/* 给子路由内容加圆角和阴影 */
:deep(.content-view > *) {
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 0 25px rgba(0, 0, 0, 0.3);
  min-height: 100%;
}

/* 路由切换过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
