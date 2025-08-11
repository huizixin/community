import request from '@/utils/request'
import type { ApiResponse } from '@/types/user'

// 摄像头接口
export interface Camera {
  id: string
  name: string
  type: 'entrance' | 'corridor' | 'parking' | 'perimeter'
  location: string
  communityId: string
  buildingId?: string
  position: {
    x: number
    y: number
    floor: number
  }
  status: 'online' | 'offline' | 'maintenance'
  ipAddress: string
  rtspUrl: string
  webUrl: string
  resolution: string
  features: string[]
  lastHeartbeat: string
  createdAt: string
  updatedAt: string
}

// 监控告警接口
export interface MonitoringAlert {
  id: string
  cameraId: string
  type: string
  level: 'low' | 'medium' | 'high' | 'critical'
  title: string
  description: string
  timestamp: string
  status: 'pending' | 'handled' | 'ignored'
  handledBy?: string
  handledAt?: string
  metadata?: any
}

// 录像记录接口
export interface Recording {
  id: string
  cameraId: string
  startTime: string
  endTime: string
  duration: number
  fileSize: number
  filePath: string
  status: 'recording' | 'completed' | 'failed'
  createdAt: string
}

// 获取摄像头列表
export const getCameras = (params?: {
  communityId?: string
  type?: string
  status?: string
}): Promise<ApiResponse<Camera[]>> => {
  return request.get('/mock/monitoring/cameras', { params })
}

// 获取摄像头详情
export const getCameraById = (id: string): Promise<ApiResponse<Camera>> => {
  return request.get(`/mock/monitoring/cameras/${id}`)
}

// 获取监控告警
export const getAlerts = (params?: {
  status?: string
  level?: string
  cameraId?: string
  page?: number
  limit?: number
}): Promise<ApiResponse<MonitoringAlert[]>> => {
  return request.get('/mock/monitoring/alerts', { params })
}

// 处理告警
export const handleAlert = (alertId: string, data: {
  status: string
  handledBy: string
  remark?: string
}): Promise<ApiResponse<MonitoringAlert>> => {
  return request.put(`/mock/monitoring/alerts/${alertId}/handle`, data)
}

// 获取录像记录
export const getRecordings = (params?: {
  cameraId?: string
  startTime?: string
  endTime?: string
  status?: string
}): Promise<ApiResponse<Recording[]>> => {
  return request.get('/mock/monitoring/recordings', { params })
}

// 开始录像
export const startRecording = (cameraId: string): Promise<ApiResponse<Recording>> => {
  return request.post(`/mock/monitoring/cameras/${cameraId}/record/start`)
}

// 停止录像
export const stopRecording = (recordingId: string): Promise<ApiResponse<Recording>> => {
  return request.post(`/mock/monitoring/recordings/${recordingId}/stop`)
}

// 获取实时流地址
export const getLiveStreamUrl = (cameraId: string): Promise<ApiResponse<{ url: string }>> => {
  return request.get(`/mock/monitoring/cameras/${cameraId}/live`)
}