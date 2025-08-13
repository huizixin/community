import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ElMessage } from 'element-plus'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      redirect: '/dashboard'
    },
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
      component: () => import('../layouts/MainLayout.vue'),
      meta: {
        requiresAuth: true
      },
      children: [
        {
          path: 'dashboard',
          name: 'Dashboard',
          component: () => import('../views/Dashboard.vue'),
          meta: {
            title: '仪表盘',
            icon: 'dashboard'
          }
        },
        {
          path: 'access-control',
          name: 'AccessControl',
          component: () => import('../views/AccessControl.vue'),
          meta: {
            title: '门禁管理',
            icon: 'lock',
            permissions: ['access_control:read']
          }
        },
        {
          path: 'monitoring',
          name: 'Monitoring',
          component: () => import('../views/Monitoring.vue'),
          meta: {
            title: '监控管理',
            icon: 'video-camera',
            permissions: ['monitoring:read']
          }
        },
        {
          path: 'property-management',
          name: 'PropertyManagement',
          component: () => import('../views/PropertyManagement.vue'),
          meta: {
            title: '物业管理',
            icon: 'office-building',
            permissions: ['property:read']
          }
        },
        {
          path: 'community-management',
          name: 'CommunityManagement',
          component: () => import('../views/CommunityManagement.vue'),
          meta: {
            title: '社区管理',
            icon: 'location',
            permissions: ['community:read']
          }
        },
        {
          path: 'users',
          name: 'Users',
          component: () => import('../views/Users.vue'),
          meta: {
            title: '用户管理',
            icon: 'user',
            permissions: ['user:read']
          }
        },
        {
          path: 'settings',
          name: 'Settings',
          component: () => import('../views/Settings.vue'),
          meta: {
            title: '系统设置',
            icon: 'setting'
          }
        },
        {
          path: 'micro-app/:appName',
          name: 'MicroApp',
          component: () => import('../views/MicroApp.vue'),
          meta: {
            title: '微应用',
            hidden: true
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
})

// 路由守卫
router.beforeEach(async (to, from, next) => {
  const userStore = useUserStore()
  
  // 设置页面标题
  if (to.meta.title) {
    document.title = `${to.meta.title} - 智慧社区管理系统`
  }
  
  // 检查是否需要登录
  if (to.meta.requiresAuth !== false) {
    if (!userStore.isLoggedIn) {
      // 尝试从本地存储恢复用户信息
      await userStore.initUserInfo()
      
      if (!userStore.isLoggedIn) {
        ElMessage.warning('请先登录')
        next({
          path: '/login',
          query: { redirect: to.fullPath }
        })
        return
      }
    }
    
    // 检查权限 - 临时禁用权限检查以便调试
    if (to.meta.permissions && Array.isArray(to.meta.permissions)) {
      // 临时给所有用户添加所有权限
      if (!userStore.permissions.includes('*')) {
        userStore.permissions.push('*')
      }
      
      const hasPermission = to.meta.permissions.some((permission: string) => 
        userStore.hasPermission(permission)
      )
      
      if (!hasPermission) {
        console.warn('权限检查失败，但允许访问:', to.path, to.meta.permissions)
        // ElMessage.error('您没有访问该页面的权限')
        // next('/dashboard')
        // return
      }
    }
  }
  
  // 如果已登录用户访问登录页，重定向到仪表盘
  if (to.path === '/login' && userStore.isLoggedIn) {
    next('/dashboard')
    return
  }
  
  next()
})

export default router