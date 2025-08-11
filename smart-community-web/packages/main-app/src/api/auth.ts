import request from '@/utils/request'
import type { LoginForm, UserInfo, ApiResponse } from '@/types/user'

// 用户登录
export const login = (data: LoginForm): Promise<ApiResponse<{ token: string; user: UserInfo }>> => {
  return request.post('/mock/auth/login', data)
}

// 获取用户信息
export const getUserInfo = (): Promise<ApiResponse<UserInfo>> => {
  return request.get('/mock/users/current')
}

// 用户登出
export const logout = (): Promise<ApiResponse<null>> => {
  return request.post('/mock/auth/logout')
}

// 刷新token
export const refreshToken = (): Promise<ApiResponse<{ token: string }>> => {
  return request.post('/mock/auth/refresh')
}