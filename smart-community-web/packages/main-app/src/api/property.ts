import request from '@/utils/request'
import type { ApiResponse, PaginationResponse } from '@/types/user'

// 维修工单接口
export interface MaintenanceRequest {
  id: string
  title: string
  description: string
  type: 'plumbing' | 'electrical' | 'elevator' | 'hvac' | 'other'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  status: 'pending' | 'assigned' | 'in_progress' | 'completed' | 'cancelled'
  reportedBy: string
  assignedTo?: string
  houseId?: string
  houseNumber?: string
  communityId: string
  images?: string[]
  estimatedCost?: number
  actualCost?: number
  scheduledDate?: string
  completedDate?: string
  createdAt: string
  updatedAt: string
  metadata?: any
}

// 访客记录接口
export interface Visitor {
  id: string
  name: string
  phone: string
  idCard: string
  purpose: string
  visitingHouse: string
  visitingResident: string
  authorizedBy: string
  entryTime: string
  exitTime?: string
  expectedDuration: number
  status: 'pending' | 'in_community' | 'completed' | 'cancelled'
  accessCode: string
  photo?: string
  createdAt: string
  updatedAt: string
}

// 物业费用接口
export interface PropertyFee {
  id: string
  houseId: string
  houseNumber: string
  ownerId: string
  tenantId?: string
  payerId: string
  feeType: 'property_management' | 'utilities' | 'parking' | 'maintenance' | 'other'
  period: string
  amount: number
  dueDate: string
  paidDate?: string
  status: 'unpaid' | 'paid' | 'overdue' | 'cancelled'
  description: string
  createdAt: string
  updatedAt: string
}

// 公告通知接口
export interface Announcement {
  id: string
  title: string
  content: string
  type: 'maintenance' | 'activity' | 'notice' | 'emergency'
  priority: 'low' | 'normal' | 'high' | 'urgent'
  publishedBy: string
  targetAudience: 'all' | 'owners' | 'tenants' | 'residents'
  communityId: string
  publishDate: string
  expiryDate: string
  status: 'draft' | 'published' | 'expired'
  readCount: number
  createdAt: string
  updatedAt: string
}

// 获取维修工单
export const getMaintenanceRequests = (params?: {
  status?: string
  priority?: string
  reportedBy?: string
  assignedTo?: string
  page?: number
  limit?: number
}): Promise<ApiResponse<PaginationResponse<MaintenanceRequest>>> => {
  return request.get('/mock/property/maintenance', { params })
}

// 创建维修工单
export const createMaintenanceRequest = (data: Partial<MaintenanceRequest>): Promise<ApiResponse<MaintenanceRequest>> => {
  return request.post('/mock/property/maintenance', data)
}

// 更新维修工单
export const updateMaintenanceRequest = (id: string, data: Partial<MaintenanceRequest>): Promise<ApiResponse<MaintenanceRequest>> => {
  return request.put(`/mock/property/maintenance/${id}`, data)
}

// 分配维修工单
export const assignMaintenanceRequest = (id: string, assignedTo: string): Promise<ApiResponse<MaintenanceRequest>> => {
  return request.put(`/mock/property/maintenance/${id}/assign`, { assignedTo })
}

// 获取访客记录
export const getVisitors = (params?: {
  status?: string
  authorizedBy?: string
  visitingHouse?: string
  page?: number
  limit?: number
}): Promise<ApiResponse<PaginationResponse<Visitor>>> => {
  return request.get('/mock/property/visitors', { params })
}

// 创建访客记录
export const createVisitor = (data: Partial<Visitor>): Promise<ApiResponse<Visitor>> => {
  return request.post('/mock/property/visitors', data)
}

// 更新访客状态
export const updateVisitorStatus = (id: string, status: string): Promise<ApiResponse<Visitor>> => {
  return request.put(`/mock/property/visitors/${id}/status`, { status })
}

// 获取物业费用
export const getPropertyFees = (params?: {
  payerId?: string
  status?: string
  feeType?: string
  period?: string
  page?: number
  limit?: number
}): Promise<ApiResponse<PaginationResponse<PropertyFee>>> => {
  return request.get('/mock/property/fees', { params })
}

// 缴纳物业费
export const payPropertyFee = (id: string, paymentData: {
  paymentMethod: string
  transactionId: string
}): Promise<ApiResponse<PropertyFee>> => {
  return request.post(`/mock/property/fees/${id}/pay`, paymentData)
}

// 获取公告通知
export const getAnnouncements = (params?: {
  type?: string
  status?: string
  targetAudience?: string
  page?: number
  limit?: number
}): Promise<ApiResponse<PaginationResponse<Announcement>>> => {
  return request.get('/mock/property/announcements', { params })
}

// 创建公告
export const createAnnouncement = (data: Partial<Announcement>): Promise<ApiResponse<Announcement>> => {
  return request.post('/mock/property/announcements', data)
}

// 更新公告
export const updateAnnouncement = (id: string, data: Partial<Announcement>): Promise<ApiResponse<Announcement>> => {
  return request.put(`/mock/property/announcements/${id}`, data)
}

// 标记公告已读
export const markAnnouncementRead = (id: string): Promise<ApiResponse<null>> => {
  return request.post(`/mock/property/announcements/${id}/read`)
}