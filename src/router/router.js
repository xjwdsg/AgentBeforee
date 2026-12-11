import {createRouter, createWebHistory} from 'vue-router'
const router = createRouter({
    history: createWebHistory(),
    routes:[
        {
             path: '/',
             redirect: '/login'
        },
        {
             path: '/login',
             component: () => import('../components/Login.vue')
        },
        {
             path: '/register',
             component: () => import('../components/Register.vue')
        },
        {
             path:'/userhome',  
             meta: { requiresAuth: true },
             component: () => import('../components/User/menu.vue'),
             children: [
                {
                    path: 'dashboard', 
                    alias: '', // Make dashboard the default view
                    component: () => import('../components/User/boarddash.vue')
                },
                {
                    path: 'profile',
                    component: () => import('../components/User/UserInfo.vue')
                },
                {
                    path: 'llm',
                    component: () => import('../components/User/llm.vue')
                },
                {
                    path:'document',
                    component: () => import('../components/User/document.vue')
                },
              {
                    path:'multi',
                    component: () => import('../components/User/multiAi.vue')
                },
              {
                    path:'create-skill',
                    component: () => import('../components/User/createSkill.vue')
                },
              {
                    path:'skills',
                    component: () => import('../components/User/skillList.vue')
                }
             ]
        },
     
    ]
})

router.beforeEach((to, from, next) => {
    const token = localStorage.getItem('token')
    // /login 和 /register 是公开页面，无需登录
    if (to.path !== '/login' && to.path !== '/register' && !token) {
        next('/login')
        return
    }
    if ((to.path === '/login' || to.path === '/register') && token) {
        next('/userhome/dashboard')
        return
    }
    next()
})

export default router;