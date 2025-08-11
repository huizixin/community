import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { useUserStore } from '../stores/user'

// 路由配置
const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue'),
    meta: {
      title: '登录',
      requiresAuth: false
    }
  },
  {
    path: '/',
    name: 'Layout',
    component: () => import('../layouts/MainLayout.vue'),
    redirect: '/dashboard',
    meta: {
      requiresAuth: true
    },
    children: [
      {
        path: '/dashboard',
        name: 'Dashboard',
        component: () => import('../views/Dashboard.vue'),
        meta: {
          title: '总控台',
          icon: 'Dashboard'
        }
      },
      {
        path: '/access',
        name: 'Access',
        component: () => import('../views/MicroApp.vue'),
        meta: {
          title: '门禁管理',
          icon: 'Lock',
          microApp: 'access-app'
        }
      },
      {
        path: '/surveillance',
        name: 'Surveillance',
        component: () => import('../views/MicroApp.vue'),
        meta: {
          title: '监控中心',
          icon: 'VideoCamera',
          microApp: 'surveillance-app'
        }
      },
      {
        path: '/property',
        name: 'Property',
        component: () => import('../views/MicroApp.vue'),
        meta: {
          title: '物业管理',
          icon: 'OfficeBuilding',
          microApp: 'property-app'
        }
      },
      {
        path: '/community',
        name: 'Community',
        component: () => import('../views/MicroApp.vue'),
        meta: {
          title: '社区服务',
          icon: 'House',
          microApp: 'community-app'
        }
      },
      {
        path: '/users',
        name: 'Users',
        component: () => import('../views/Users.vue'),
        meta: {
          title: '用户管理',
          icon: 'User'
        }
      },
      {
        path: '/settings',
        name: 'Settings',
        component: () => import('../views/Settings.vue'),
        meta: {
          title: '系统设置',
          icon: 'Setting'
        }
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('../views/NotFound.vue'),
    meta: {
      title: '页面不存在'
    }
  }
]

// 创建路由实例
const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    } else {
      return { top: 0 }
    }
  }
})

// 路由守卫
router.beforeEach(async (to, from, next) => {
  const userStore = useUserStore()
  
  // 设置页面标题
  if (to.meta.title) {
    document.title = `${to.meta.title} - 智慧社区管理系统`
  }

  // 检查是否需要认证
  if (to.meta.requiresAuth !== false) {
    if (!userStore.isLoggedIn) {
      // 尝试从本地存储恢复用户信息
      await userStore.initUserInfo()
      
      if (!userStore.isLoggedIn) {
        next('/login')
        return
      }
    }
  }

  // 如果已登录用户访问登录页，重定向到首页
  if (to.path === '/login' && userStore.isLoggedIn) {
    next('/')
    return
  }

  next()
})

export default router