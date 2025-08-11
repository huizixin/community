import request from '../utils/request'
import type { LoginForm, RegisterForm, UserInfo, ApiResponse } from '../types/user'

// 用户登录
export const login = (data: LoginForm): Promise<ApiResponse<{ token: string; user: UserInfo }>> => {
  return request.post('/auth/login', data)
}

// 用户注册
export const register = (data: RegisterForm): Promise<ApiResponse<UserInfo>> => {
  return request.post('/auth/register', data)
}

// 获取用户信息
export const getUserInfo = (): Promise<ApiResponse<UserInfo>> => {
  return request.get('/auth/profile')
}

// 用户登出
export const logout = (): Promise<ApiResponse<null>> => {
  return request.post('/auth/logout')
}

// 刷新token
export const refreshToken = (): Promise<ApiResponse<{ token: string }>> => {
  return request.post('/auth/refresh')
}

// 修改密码
export const changePassword = (data: {
  oldPassword: string
  newPassword: string
}): Promise<ApiResponse<null>> => {
  return request.post('/auth/change-password', data)
}

// 忘记密码
export const forgotPassword = (email: string): Promise<ApiResponse<null>> => {
  return request.post('/auth/forgot-password', { email })
}

// 重置密码
export const resetPassword = (data: {
  token: string
  password: string
}): Promise<ApiResponse<null>> => {
  return request.post('/auth/reset-password', data)
}