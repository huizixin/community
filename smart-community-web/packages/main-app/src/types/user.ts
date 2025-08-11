// 用户类型枚举
export enum UserType {
  ADMIN = 'admin',           // 总管
  COMMUNITY = 'community',   // 社区管理员
  PROPERTY = 'property',     // 物业管理员
  OWNER = 'owner',          // 住户
  TENANT = 'tenant',        // 租户
}

// 用户状态枚举
export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
  DELETED = 'deleted',
}

// 用户信息接口
export interface UserInfo {
  id: string
  username: string
  email: string
  phone?: string
  userType: UserType
  status: UserStatus
  realName?: string
  idCard?: string
  avatar?: string
  lastLoginAt?: string
  lastLoginIp?: string
  loginCount: number
  createdAt: string
  updatedAt: string
  roles?: string[]
  permissions?: string[]
}

// 登录表单接口
export interface LoginForm {
  username: string
  password: string
  userType: UserType
  remember?: boolean
}

// 注册表单接口
export interface RegisterForm {
  username: string
  email: string
  password: string
  confirmPassword: string
  phone?: string
  userType: UserType
  realName?: string
}

// 用户列表查询参数
export interface UserQuery {
  page?: number
  limit?: number
  search?: string
  userType?: UserType
  status?: UserStatus
}

// 用户创建/更新表单
export interface UserForm {
  username: string
  email: string
  password?: string
  phone?: string
  userType: UserType
  status: UserStatus
  realName?: string
  idCard?: string
  avatar?: string
}

// API响应接口
export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
  timestamp: string
}

// 分页响应接口
export interface PaginationResponse<T> {
  items: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

// 用户实体（与后端保持一致）
export interface User {
  id: string
  username: string
  email: string
  phone?: string
  userType: UserType
  status: UserStatus
  realName?: string
  idCard?: string
  avatar?: string
  lastLoginAt?: Date
  lastLoginIp?: string
  loginCount: number
  metadata?: Record<string, any>
  createdAt: Date
  updatedAt: Date
  roles?: Role[]
}

// 角色接口
export interface Role {
  id: string
  name: string
  code: string
  description?: string
  permissions?: Permission[]
}

// 权限接口
export interface Permission {
  id: string
  name: string
  code: string
  resource: string
  action: string
  description?: string
}