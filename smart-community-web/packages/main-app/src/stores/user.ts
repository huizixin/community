import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User, LoginForm, UserInfo } from '../types/user'
import { login, getUserInfo, logout } from '../api/auth'
import { ElMessage } from 'element-plus'

export const useUserStore = defineStore('user', () => {
  // 状态
  const token = ref<string>('')
  const userInfo = ref<UserInfo | null>(null)
  const permissions = ref<string[]>([])
  const roles = ref<string[]>([])

  // 计算属性
  const isLoggedIn = computed(() => !!token.value && !!userInfo.value)
  const userName = computed(() => userInfo.value?.username || '')
  const userType = computed(() => userInfo.value?.userType || '')
  const avatar = computed(() => userInfo.value?.avatar || '')

  // 登录
  const loginAction = async (loginForm: LoginForm) => {
    try {
      const response = await login(loginForm)
      const { token: accessToken, user } = response.data
      
      // 保存token和用户信息
      token.value = accessToken
      userInfo.value = user
      roles.value = user.roles || []
      permissions.value = user.permissions || []
      
      // 保存到本地存储
      localStorage.setItem('token', accessToken)
      localStorage.setItem('userInfo', JSON.stringify(user))
      
      ElMessage.success('登录成功')
      return true
    } catch (error: any) {
      ElMessage.error(error.message || '登录失败')
      return false
    }
  }

  // 登出
  const logoutAction = async () => {
    try {
      await logout()
    } catch (error) {
      console.error('登出接口调用失败:', error)
    } finally {
      // 清除状态
      token.value = ''
      userInfo.value = null
      permissions.value = []
      roles.value = []
      
      // 清除本地存储
      localStorage.removeItem('token')
      localStorage.removeItem('userInfo')
      
      ElMessage.success('已退出登录')
    }
  }

  // 初始化用户信息
  const initUserInfo = async () => {
    const savedToken = localStorage.getItem('token')
    const savedUserInfo = localStorage.getItem('userInfo')
    
    if (savedToken && savedUserInfo) {
      token.value = savedToken
      try {
        userInfo.value = JSON.parse(savedUserInfo)
        
        // 验证token有效性
        const response = await getUserInfo()
        userInfo.value = response.data
        roles.value = response.data.roles || []
        permissions.value = response.data.permissions || []
      } catch (error) {
        // token无效，清除本地存储
        await logoutAction()
      }
    }
  }

  // 更新用户信息
  const updateUserInfo = (newUserInfo: Partial<UserInfo>) => {
    if (userInfo.value) {
      userInfo.value = { ...userInfo.value, ...newUserInfo }
      localStorage.setItem('userInfo', JSON.stringify(userInfo.value))
    }
  }

  // 检查权限
  const hasPermission = (permission: string) => {
    return permissions.value.includes(permission)
  }

  // 检查角色
  const hasRole = (role: string) => {
    return roles.value.includes(role)
  }

  return {
    // 状态
    token,
    userInfo,
    permissions,
    roles,
    
    // 计算属性
    isLoggedIn,
    userName,
    userType,
    avatar,
    
    // 方法
    loginAction,
    logoutAction,
    initUserInfo,
    updateUserInfo,
    hasPermission,
    hasRole
  }
})