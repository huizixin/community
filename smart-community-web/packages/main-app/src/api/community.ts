import request from '@/utils/request'
import type { ApiResponse, PaginationResponse } from '@/types/user'

// 社区接口定义
export interface Community {
  id: string
  name: string
  address: string
  type: 'residential' | 'commercial' | 'mixed'
  status: 'active' | 'construction' | 'maintenance' | 'inactive'
  totalBuildings: number
  totalUnits: number
  population: number
  area: number
  establishedDate: string
  managementCompany: string
  contactPhone: string
  description?: string
  facilities: string[]
  createdAt: string
  updatedAt: string
}

// 社区服务接口定义
export interface CommunityService {
  id: string
  communityId: string
  name: string
  category: 'healthcare' | 'education' | 'shopping' | 'transportation' | 'entertainment' | 'other'
  provider: string
  status: 'active' | 'inactive' | 'maintenance'
  usageCount: number
  rating: number
  description: string
  contactInfo: string
  operatingHours: string
  location: string
  createdAt: string
  updatedAt: string
}

// 人口统计接口定义
export interface Demographics {
  communityId: string
  communityName: string
  totalPopulation: number
  children: number
  adults: number
  elderly: number
  households: number
  averageHouseholdSize: number
  maleCount: number
  femaleCount: number
  birthRate: number
  deathRate: number
  migrationRate: number
  updatedAt: string
}

// 社区统计数据接口
export interface CommunityStats {
  totalCommunities: number
  totalPopulation: number
  totalHouseholds: number
  activeServices: number
  satisfactionRate: number
  serviceUtilization: number
  averageResponseTime: number
}

// 获取社区列表
export const getCommunities = (params?: {
  status?: string
  type?: string
  name?: string
  page?: number
  limit?: number
}): Promise<ApiResponse<PaginationResponse<Community>>> => {
  return request.get('/mock/community/communities', { params })
}

// 获取社区详情
export const getCommunityDetail = (id: string): Promise<ApiResponse<Community>> => {
  return request.get(`/mock/community/communities/${id}`)
}

// 创建社区
export const createCommunity = (data: Partial<Community>): Promise<ApiResponse<Community>> => {
  return request.post('/mock/community/communities', data)
}

// 更新社区信息
export const updateCommunity = (id: string, data: Partial<Community>): Promise<ApiResponse<Community>> => {
  return request.put(`/mock/community/communities/${id}`, data)
}

// 删除社区
export const deleteCommunity = (id: string): Promise<ApiResponse<null>> => {
  return request.delete(`/mock/community/communities/${id}`)
}

// 获取社区服务列表
export const getCommunityServices = (params?: {
  communityId?: string
  category?: string
  status?: string
  page?: number
  limit?: number
}): Promise<ApiResponse<PaginationResponse<CommunityService>>> => {
  return request.get('/mock/community/services', { params })
}

// 创建社区服务
export const createCommunityService = (data: Partial<CommunityService>): Promise<ApiResponse<CommunityService>> => {
  return request.post('/mock/community/services', data)
}

// 更新社区服务
export const updateCommunityService = (id: string, data: Partial<CommunityService>): Promise<ApiResponse<CommunityService>> => {
  return request.put(`/mock/community/services/${id}`, data)
}

// 删除社区服务
export const deleteCommunityService = (id: string): Promise<ApiResponse<null>> => {
  return request.delete(`/mock/community/services/${id}`)
}

// 获取人口统计数据
export const getDemographics = (params?: {
  communityId?: string
  startDate?: string
  endDate?: string
}): Promise<ApiResponse<Demographics[]>> => {
  return request.get('/mock/community/demographics', { params })
}

// 获取社区统计数据
export const getCommunityStats = (): Promise<ApiResponse<CommunityStats>> => {
  return request.get('/mock/community/stats')
}

// 获取年龄分布数据
export const getAgeDistribution = (communityId?: string): Promise<ApiResponse<{
  ageGroup: string
  count: number
  percentage: number
}[]>> => {
  return request.get('/mock/community/age-distribution', { 
    params: { communityId } 
  })
}

// 获取性别比例数据
export const getGenderRatio = (communityId?: string): Promise<ApiResponse<{
  gender: string
  count: number
  percentage: number
}[]>> => {
  return request.get('/mock/community/gender-ratio', { 
    params: { communityId } 
  })
}

// 获取人口趋势数据
export const getPopulationTrend = (params?: {
  communityId?: string
  period?: 'month' | 'quarter' | 'year'
  startDate?: string
  endDate?: string
}): Promise<ApiResponse<{
  date: string
  population: number
  households: number
  newResidents: number
  movedOut: number
}[]>> => {
  return request.get('/mock/community/population-trend', { params })
}

// 获取服务使用情况数据
export const getServiceUsage = (params?: {
  communityId?: string
  period?: 'week' | 'month' | 'quarter'
}): Promise<ApiResponse<{
  serviceName: string
  category: string
  usageCount: number
  rating: number
  trend: number
}[]>> => {
  return request.get('/mock/community/service-usage', { params })
}

// 获取问题处理效率数据
export const getProcessingEfficiency = (params?: {
  communityId?: string
  period?: 'week' | 'month' | 'quarter'
}): Promise<ApiResponse<{
  date: string
  totalIssues: number
  resolvedIssues: number
  averageResponseTime: number
  satisfactionRate: number
}[]>> => {
  return request.get('/mock/community/processing-efficiency', { params })
}

// 评价社区服务
export const rateService = (serviceId: string, data: {
  rating: number
  comment?: string
  userId: string
}): Promise<ApiResponse<null>> => {
  return request.post(`/mock/community/services/${serviceId}/rate`, data)
}

// 获取社区公告
export const getCommunityAnnouncements = (params?: {
  communityId?: string
  type?: string
  status?: string
  page?: number
  limit?: number
}): Promise<ApiResponse<PaginationResponse<{
  id: string
  title: string
  content: string
  type: string
  priority: string
  publishDate: string
  expiryDate: string
  status: string
  readCount: number
}>>> => {
  return request.get('/mock/community/announcements', { params })
}

// 获取社区活动
export const getCommunityActivities = (params?: {
  communityId?: string
  status?: string
  startDate?: string
  endDate?: string
  page?: number
  limit?: number
}): Promise<ApiResponse<PaginationResponse<{
  id: string
  title: string
  description: string
  type: string
  startTime: string
  endTime: string
  location: string
  maxParticipants: number
  currentParticipants: number
  status: string
  organizer: string
}>>> => {
  return request.get('/mock/community/activities', { params })
}

// 参加社区活动
export const joinActivity = (activityId: string, userId: string): Promise<ApiResponse<null>> => {
  return request.post(`/mock/community/activities/${activityId}/join`, { userId })
}

// 取消参加活动
export const leaveActivity = (activityId: string, userId: string): Promise<ApiResponse<null>> => {
  return request.post(`/mock/community/activities/${activityId}/leave`, { userId })
}