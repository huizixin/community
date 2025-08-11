export enum UserType {
  ADMIN = 'admin',
  COMMUNITY = 'community',
  PROPERTY = 'property',
  RESIDENT = 'resident',
  TENANT = 'tenant'
}

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  BANNED = 'banned'
}

export interface CreateUserDto {
  username: string;
  password: string;
  realName: string;
  phone?: string;
  email?: string;
  avatar?: string;
  userType: UserType;
}

export interface UpdateUserDto {
  realName?: string;
  phone?: string;
  email?: string;
  avatar?: string;
  status?: UserStatus;
}

export interface UserLoginDto {
  username: string;
  password: string;
}

export interface UserResponse {
  id: number;
  username: string;
  realName: string;
  phone?: string;
  email?: string;
  avatar?: string;
  userType: UserType;
  status: UserStatus;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface LoginResponse {
  user: UserResponse;
  token: string;
  expiresIn: number;
}