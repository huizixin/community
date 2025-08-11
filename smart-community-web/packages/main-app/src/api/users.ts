import request from '@/utils/request'

export interface User {
  id: string
  username: string
  realName: string
  email: string
  phone?: string
  avatar?: string
  userType: 'admin' | 'community' | 'property' | 'owner' | 'tenant'
  status: 'active' | 'inactive' | 'suspended' | 'deleted'
  lastLoginAt?: string
  createdAt: string
  updatedAt: string
}

export interface UserStats {
  total: number
  byType: Record<string, number>
  byStatus: Record<string, number>
}

export interface CreateUserDto {
  username: string
  password: string
  email: string
  phone?: string
  realName: string
  userType: string
  idCard?: string
}

// 获取用户列表
export function getUserList(params?: {
  page?: number
  limit?: number
  userType?: string
}) {
  return request.get('/mock/users', { params })
}

// 获取用户详情
export function getUserDetail(id: string) {
  return request.get(`/mock/users/${id}`)
}

// 创建用户
export function createUser(data: CreateUserDto) {
  return request.post('/users', data)
}

// 更新用户
export function updateUser(id: string, data: Partial<CreateUserDto>) {
  return request.put(`/users/${id}`, data)
}

// 删除用户
export function deleteUser(id: string) {
  return request.delete(`/users/${id}`)
}

// 获取用户统计
export function getUserStats() {
  return request.get('/mock/users/stats')
}

// 修改密码
export function changePassword(id: string, data: { oldPassword: string; newPassword: string }) {
  return request.post(`/users/${id}/change-password`, data)
}