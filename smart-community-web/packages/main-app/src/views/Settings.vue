<template>
  <div class="settings-page">
    <el-row :gutter="20">
      <!-- 左侧菜单 -->
      <el-col :xs="24" :sm="6" :md="5" :lg="4">
        <el-card class="settings-menu">
          <el-menu
            :default-active="activeTab"
            @select="handleMenuSelect"
            class="settings-menu-list"
          >
            <el-menu-item index="profile">
              <el-icon><User /></el-icon>
              <span>个人信息</span>
            </el-menu-item>
            <el-menu-item index="security">
              <el-icon><Lock /></el-icon>
              <span>安全设置</span>
            </el-menu-item>
            <el-menu-item index="notification">
              <el-icon><Bell /></el-icon>
              <span>通知设置</span>
            </el-menu-item>
            <el-menu-item index="system">
              <el-icon><Setting /></el-icon>
              <span>系统设置</span>
            </el-menu-item>
          </el-menu>
        </el-card>
      </el-col>
      
      <!-- 右侧内容 -->
      <el-col :xs="24" :sm="18" :md="19" :lg="20">
        <el-card class="settings-content">
          <!-- 个人信息 -->
          <div v-if="activeTab === 'profile'" class="settings-section">
            <div class="section-header">
              <h3>个人信息</h3>
              <p>管理您的个人资料和账户信息</p>
            </div>
            
            <el-form
              :model="profileForm"
              :rules="profileRules"
              ref="profileFormRef"
              label-width="100px"
              class="profile-form"
            >
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-form-item label="用户名" prop="username">
                    <el-input v-model="profileForm.username" disabled />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="真实姓名" prop="realName">
                    <el-input v-model="profileForm.realName" />
                  </el-form-item>
                </el-col>
              </el-row>
              
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-form-item label="手机号" prop="phone">
                    <el-input v-model="profileForm.phone" />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="邮箱" prop="email">
                    <el-input v-model="profileForm.email" />
                  </el-form-item>
                </el-col>
              </el-row>
              
              <el-form-item label="头像">
                <el-upload
                  class="avatar-uploader"
                  action="#"
                  :show-file-list="false"
                  :before-upload="beforeAvatarUpload"
                >
                  <el-avatar v-if="profileForm.avatar" :src="profileForm.avatar" :size="80" />
                  <el-icon v-else class="avatar-uploader-icon" :size="80"><Plus /></el-icon>
                </el-upload>
              </el-form-item>
              
              <el-form-item>
                <el-button type="primary" @click="handleSaveProfile">
                  保存修改
                </el-button>
              </el-form-item>
            </el-form>
          </div>
          
          <!-- 安全设置 -->
          <div v-if="activeTab === 'security'" class="settings-section">
            <div class="section-header">
              <h3>安全设置</h3>
              <p>管理您的密码和安全选项</p>
            </div>
            
            <el-form
              :model="securityForm"
              :rules="securityRules"
              ref="securityFormRef"
              label-width="120px"
              class="security-form"
            >
              <el-form-item label="当前密码" prop="currentPassword">
                <el-input
                  v-model="securityForm.currentPassword"
                  type="password"
                  show-password
                  placeholder="请输入当前密码"
                />
              </el-form-item>
              
              <el-form-item label="新密码" prop="newPassword">
                <el-input
                  v-model="securityForm.newPassword"
                  type="password"
                  show-password
                  placeholder="请输入新密码"
                />
              </el-form-item>
              
              <el-form-item label="确认新密码" prop="confirmPassword">
                <el-input
                  v-model="securityForm.confirmPassword"
                  type="password"
                  show-password
                  placeholder="请再次输入新密码"
                />
              </el-form-item>
              
              <el-form-item>
                <el-button type="primary" @click="handleChangePassword">
                  修改密码
                </el-button>
              </el-form-item>
            </el-form>
            
            <el-divider />
            
            <div class="security-options">
              <h4>安全选项</h4>
              <div class="security-item">
                <div class="security-info">
                  <div class="security-title">双因素认证</div>
                  <div class="security-desc">为您的账户添加额外的安全保护</div>
                </div>
                <el-switch v-model="securitySettings.twoFactor" />
              </div>
              
              <div class="security-item">
                <div class="security-info">
                  <div class="security-title">登录通知</div>
                  <div class="security-desc">当有新设备登录时发送通知</div>
                </div>
                <el-switch v-model="securitySettings.loginNotification" />
              </div>
            </div>
          </div>
          
          <!-- 通知设置 -->
          <div v-if="activeTab === 'notification'" class="settings-section">
            <div class="section-header">
              <h3>通知设置</h3>
              <p>管理您接收通知的方式和类型</p>
            </div>
            
            <div class="notification-settings">
              <div class="notification-group">
                <h4>系统通知</h4>
                <div class="notification-item">
                  <div class="notification-info">
                    <div class="notification-title">门禁通知</div>
                    <div class="notification-desc">门禁异常或通行记录通知</div>
                  </div>
                  <div class="notification-controls">
                    <el-switch v-model="notificationSettings.access.email" />
                    <span class="control-label">邮件</span>
                    <el-switch v-model="notificationSettings.access.sms" />
                    <span class="control-label">短信</span>
                  </div>
                </div>
                
                <div class="notification-item">
                  <div class="notification-info">
                    <div class="notification-title">监控告警</div>
                    <div class="notification-desc">监控设备异常或告警通知</div>
                  </div>
                  <div class="notification-controls">
                    <el-switch v-model="notificationSettings.monitor.email" />
                    <span class="control-label">邮件</span>
                    <el-switch v-model="notificationSettings.monitor.sms" />
                    <span class="control-label">短信</span>
                  </div>
                </div>
              </div>
              
              <div class="notification-group">
                <h4>业务通知</h4>
                <div class="notification-item">
                  <div class="notification-info">
                    <div class="notification-title">物业通知</div>
                    <div class="notification-desc">物业费、维修等相关通知</div>
                  </div>
                  <div class="notification-controls">
                    <el-switch v-model="notificationSettings.property.email" />
                    <span class="control-label">邮件</span>
                    <el-switch v-model="notificationSettings.property.sms" />
                    <span class="control-label">短信</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- 系统设置 -->
          <div v-if="activeTab === 'system'" class="settings-section">
            <div class="section-header">
              <h3>系统设置</h3>
              <p>管理系统的显示和行为设置</p>
            </div>
            
            <div class="system-settings">
              <div class="system-group">
                <h4>界面设置</h4>
                <div class="system-item">
                  <div class="system-info">
                    <div class="system-title">主题模式</div>
                    <div class="system-desc">选择您喜欢的界面主题</div>
                  </div>
                  <el-radio-group v-model="systemSettings.theme">
                    <el-radio label="light">浅色</el-radio>
                    <el-radio label="dark">深色</el-radio>
                    <el-radio label="auto">跟随系统</el-radio>
                  </el-radio-group>
                </div>
                
                <div class="system-item">
                  <div class="system-info">
                    <div class="system-title">语言设置</div>
                    <div class="system-desc">选择系统显示语言</div>
                  </div>
                  <el-select v-model="systemSettings.language" style="width: 120px">
                    <el-option label="简体中文" value="zh-CN" />
                    <el-option label="English" value="en-US" />
                  </el-select>
                </div>
              </div>
              
              <div class="system-group">
                <h4>功能设置</h4>
                <div class="system-item">
                  <div class="system-info">
                    <div class="system-title">自动刷新</div>
                    <div class="system-desc">页面数据自动刷新间隔</div>
                  </div>
                  <el-select v-model="systemSettings.autoRefresh" style="width: 120px">
                    <el-option label="关闭" :value="0" />
                    <el-option label="30秒" :value="30" />
                    <el-option label="1分钟" :value="60" />
                    <el-option label="5分钟" :value="300" />
                  </el-select>
                </div>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { User, Lock, Bell, Setting, Plus } from '@element-plus/icons-vue'

const activeTab = ref('profile')

const profileFormRef = ref<FormInstance>()
const securityFormRef = ref<FormInstance>()

// 个人信息表单
const profileForm = reactive({
  username: 'admin',
  realName: '系统管理员',
  phone: '13800138000',
  email: 'admin@example.com',
  avatar: ''
})

const profileRules: FormRules = {
  realName: [
    { required: true, message: '请输入真实姓名', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ]
}

// 安全设置表单
const securityForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const securityRules: FormRules = {
  currentPassword: [
    { required: true, message: '请输入当前密码', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== securityForm.newPassword) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

// 安全设置
const securitySettings = reactive({
  twoFactor: false,
  loginNotification: true
})

// 通知设置
const notificationSettings = reactive({
  access: {
    email: true,
    sms: true
  },
  monitor: {
    email: true,
    sms: false
  },
  property: {
    email: true,
    sms: false
  }
})

// 系统设置
const systemSettings = reactive({
  theme: 'light',
  language: 'zh-CN',
  autoRefresh: 60
})

// 菜单选择
const handleMenuSelect = (key: string) => {
  activeTab.value = key
}

// 保存个人信息
const handleSaveProfile = async () => {
  if (!profileFormRef.value) return
  
  try {
    await profileFormRef.value.validate()
    // 这里调用API保存个人信息
    ElMessage.success('个人信息保存成功')
  } catch (error) {
    console.error('保存失败:', error)
  }
}

// 修改密码
const handleChangePassword = async () => {
  if (!securityFormRef.value) return
  
  try {
    await securityFormRef.value.validate()
    // 这里调用API修改密码
    ElMessage.success('密码修改成功')
    
    // 清空表单
    securityForm.currentPassword = ''
    securityForm.newPassword = ''
    securityForm.confirmPassword = ''
  } catch (error) {
    console.error('修改失败:', error)
  }
}

// 头像上传前检查
const beforeAvatarUpload = (file: File) => {
  const isJPG = file.type === 'image/jpeg' || file.type === 'image/png'
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isJPG) {
    ElMessage.error('头像只能是 JPG/PNG 格式!')
    return false
  }
  if (!isLt2M) {
    ElMessage.error('头像大小不能超过 2MB!')
    return false
  }
  return true
}
</script>

<style scoped>
.settings-page {
  padding: 0;
}

.settings-menu {
  margin-bottom: 20px;
}

.settings-menu-list {
  border: none;
}

.settings-content {
  min-height: 600px;
}

.settings-section {
  padding: 0;
}

.section-header {
  margin-bottom: 32px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e8eaec;
}

.section-header h3 {
  margin: 0 0 8px 0;
  font-size: 20px;
  font-weight: 600;
  color: #2c3e50;
}

.section-header p {
  margin: 0;
  color: #7f8c8d;
  font-size: 14px;
}

.profile-form,
.security-form {
  max-width: 600px;
}

.avatar-uploader {
  display: inline-block;
}

.avatar-uploader-icon {
  border: 2px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: border-color 0.3s;
  color: #8c939d;
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-uploader-icon:hover {
  border-color: #409EFF;
  color: #409EFF;
}

.security-options {
  margin-top: 32px;
}

.security-options h4 {
  margin: 0 0 20px 0;
  font-size: 16px;
  font-weight: 600;
  color: #2c3e50;
}

.security-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 0;
  border-bottom: 1px solid #f0f0f0;
}

.security-item:last-child {
  border-bottom: none;
}

.security-info {
  flex: 1;
}

.security-title {
  font-size: 14px;
  font-weight: 500;
  color: #2c3e50;
  margin-bottom: 4px;
}

.security-desc {
  font-size: 12px;
  color: #7f8c8d;
}

.notification-settings {
  max-width: 800px;
}

.notification-group {
  margin-bottom: 32px;
}

.notification-group h4 {
  margin: 0 0 20px 0;
  font-size: 16px;
  font-weight: 600;
  color: #2c3e50;
}

.notification-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 0;
  border-bottom: 1px solid #f0f0f0;
}

.notification-item:last-child {
  border-bottom: none;
}

.notification-info {
  flex: 1;
}

.notification-title {
  font-size: 14px;
  font-weight: 500;
  color: #2c3e50;
  margin-bottom: 4px;
}

.notification-desc {
  font-size: 12px;
  color: #7f8c8d;
}

.notification-controls {
  display: flex;
  align-items: center;
  gap: 8px;
}

.control-label {
  font-size: 12px;
  color: #7f8c8d;
  margin-right: 16px;
}

.system-settings {
  max-width: 800px;
}

.system-group {
  margin-bottom: 32px;
}

.system-group h4 {
  margin: 0 0 20px 0;
  font-size: 16px;
  font-weight: 600;
  color: #2c3e50;
}

.system-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 0;
  border-bottom: 1px solid #f0f0f0;
}

.system-item:last-child {
  border-bottom: none;
}

.system-info {
  flex: 1;
}

.system-title {
  font-size: 14px;
  font-weight: 500;
  color: #2c3e50;
  margin-bottom: 4px;
}

.system-desc {
  font-size: 12px;
  color: #7f8c8d;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .settings-page :deep(.el-col) {
    margin-bottom: 20px;
  }
  
  .notification-item,
  .system-item,
  .security-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .notification-controls {
    width: 100%;
    justify-content: flex-start;
  }
}
</style>