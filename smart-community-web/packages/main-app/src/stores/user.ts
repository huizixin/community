import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { UserInfo, UserType, LoginForm } from '@/types/user'
import { login as loginApi } from '@/api/auth'
import { ElMessage } from 'element-plus'

export const useUserStore = defineStore('user', () => {
  // 状态
  const token = ref<string>('')
  const userInfo = ref<UserInfo | null>(null)
  const roles = ref<string[]>([])
  const permissions = ref<string[]>([])

  // 计算属性
  const isLoggedIn = computed(() => !!token.value && !!userInfo.value)
  const userType = computed(() => userInfo.value?.userType)
  const userName = computed(() => userInfo.value?.realName || userInfo.value?.username)
  const userAvatar = computed(() => userInfo.value?.avatar || '/default-avatar.png')

  // 登录方法
  const loginAction = async (loginData: LoginForm) => {
    try {
      const response = await loginApi(loginData)
      
      if (response.code === 200) {
        // 保存token和用户信息
        token.value = response.data.token
        userInfo.value = response.data.user
        roles.value = response.data.user.roles || []
        permissions.value = response.data.user.permissions || []

        // 持久化存储
        localStorage.setItem('token', token.value)
        localStorage.setItem('userInfo', JSON.stringify(userInfo.value))
        localStorage.setItem('roles', JSON.stringify(roles.value))
        localStorage.setItem('permissions', JSON.stringify(permissions.value))

        ElMessage.success('登录成功！')
        return true
      } else {
        ElMessage.error(response.message || '登录失败')
        return false
      }
    } catch (error) {
      console.error('登录失败:', error)
      ElMessage.error('网络连接失败，请检查网络')
      return false
    }
  }

  // 登出方法
  const logoutAction = () => {
    token.value = ''
    userInfo.value = null
    roles.value = []
    permissions.value = []

    // 清除本地存储
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
    localStorage.removeItem('roles')
    localStorage.removeItem('permissions')

    ElMessage.success('已退出登录')
  }

  // 初始化用户信息
  const initUserInfo = async () => {
    const savedToken = localStorage.getItem('token')
    const savedUserInfo = localStorage.getItem('userInfo')
    const savedRoles = localStorage.getItem('roles')
    const savedPermissions = localStorage.getItem('permissions')
    
    if (savedToken && savedUserInfo) {
      token.value = savedToken
      try {
        userInfo.value = JSON.parse(savedUserInfo)
        roles.value = savedRoles ? JSON.parse(savedRoles) : ['admin']
        permissions.value = savedPermissions ? JSON.parse(savedPermissions) : ['*', 'access_control:read', 'monitoring:read', 'community:read', 'property:read', 'user:read']
      } catch (error) {
        console.error('解析用户信息失败:', error)
        logoutAction()
      }
    }
  }

  // 检查权限
  const hasPermission = (permission: string): boolean => {
    if (permissions.value.includes('*')) return true
    return permissions.value.includes(permission)
  }

  // 检查角色
  const hasRole = (role: string): boolean => {
    return roles.value.includes(role)
  }

  // 更新用户信息
  const updateUserInfo = (newUserInfo: Partial<UserInfo>) => {
    if (userInfo.value) {
      userInfo.value = { ...userInfo.value, ...newUserInfo }
      localStorage.setItem('userInfo', JSON.stringify(userInfo.value))
    }
  }

  return {
    // 状态
    token,
    userInfo,
    roles,
    permissions,
    
    // 计算属性
    isLoggedIn,
    userType,
    userName,
    userAvatar,
    
    // 方法
    loginAction,
    logoutAction,
    initUserInfo,
    hasPermission,
    hasRole,
    updateUserInfo
  }
})