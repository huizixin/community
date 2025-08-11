import request from '@/utils/request'
import type { ApiResponse, PaginationResponse } from '@/types/user'

// 门禁设备接口
export interface Door {
  id: string
  name: string
  type: 'main_gate' | 'unit_door' | 'fire_door'
  location: string
  communityId: string
  buildingId?: string
  unitId?: string
  floorId?: string
  status: 'online' | 'offline' | 'maintenance'
  authMethods: string[]
  deviceId: string
  ipAddress: string
  lastHeartbeat: string
  createdAt: string
  updatedAt: string
}

// 门禁记录接口
export interface AccessRecord {
  id: string
  doorId: string
  userId?: string
  authMethod: string
  result: 'success' | 'failed'
  timestamp: string
  ipAddress: string
  metadata?: any
}

// 门禁权限接口
export interface AccessPermission {
  id: string
  userId: string
  doorId: string
  authMethods: string[]
  validFrom: string
  validTo: string
  status: 'active' | 'inactive' | 'expired'
  createdAt: string
  updatedAt: string
}

// 访客码接口
export interface VisitorCode {
  id: string
  code: string
  type: 'temporary' | 'permanent'
  doorIds: string[]
  visitorName: string
  visitorPhone: string
  authorizedBy: string
  validFrom: string
  validTo: string
  usageCount: number
  maxUsage: number
  status: 'active' | 'expired' | 'used'
  createdAt: string
  updatedAt: string
}

// 获取门禁设备列表
export const getDoors = (params?: {
  communityId?: string
  type?: string
  status?: string
}): Promise<ApiResponse<Door[]>> => {
  return request.get('/mock/access-control/doors', { params })
}

// 获取门禁记录
export const getAccessRecords = (params?: {
  doorId?: string
  userId?: string
  result?: string
  page?: number
  limit?: number
}): Promise<ApiResponse<PaginationResponse<AccessRecord>>> => {
  return request.get('/mock/access-control/records', { params })
}

// 获取门禁权限
export const getAccessPermissions = (params?: {
  userId?: string
  doorId?: string
  status?: string
}): Promise<ApiResponse<AccessPermission[]>> => {
  return request.get('/mock/access-control/permissions', { params })
}

// 获取访客码列表
export const getVisitorCodes = (params?: {
  authorizedBy?: string
  status?: string
}): Promise<ApiResponse<VisitorCode[]>> => {
  return request.get('/mock/access-control/visitor-codes', { params })
}

// 创建访客码
export const createVisitorCode = (data: Partial<VisitorCode>): Promise<ApiResponse<VisitorCode>> => {
  return request.post('/mock/access-control/visitor-codes', data)
}

// 更新门禁设备状态
export const updateDoorStatus = (doorId: string, status: string): Promise<ApiResponse<Door>> => {
  return request.put(`/mock/access-control/doors/${doorId}/status`, { status })
}