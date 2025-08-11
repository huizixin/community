<template>
  <div class="settings">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-info">
          <h1 class="page-title">系统设置</h1>
          <p class="page-description">系统配置、参数管理与安全设置</p>
        </div>
        <div class="header-actions">
          <el-button type="primary" :icon="DocumentCopy" @click="exportSettings">
            导出配置
          </el-button>
          <el-button :icon="Upload" @click="showImportDialog = true">
            导入配置
          </el-button>
          <el-button :icon="Refresh" @click="refreshSettings">
            刷新
          </el-button>
        </div>
      </div>
    </div>

    <!-- 设置内容 -->
    <div class="settings-content">
      <el-tabs v-model="activeTab" tab-position="left" class="settings-tabs">
        <!-- 基础设置 -->
        <el-tab-pane label="基础设置" name="basic">
          <div class="settings-panel">
            <div class="panel-header">
              <h3>基础设置</h3>
              <p>配置系统基本信息和运行参数</p>
            </div>
            
            <el-form :model="basicSettings" label-width="120px" class="settings-form">
              <el-form-item label="系统名称">
                <el-input v-model="basicSettings.systemName" placeholder="请输入系统名称" />
              </el-form-item>
              <el-form-item label="系统版本">
                <el-input v-model="basicSettings.version" placeholder="请输入系统版本" />
              </el-form-item>
              <el-form-item label="公司名称">
                <el-input v-model="basicSettings.companyName" placeholder="请输入公司名称" />
              </el-form-item>
              <el-form-item label="联系电话">
                <el-input v-model="basicSettings.contactPhone" placeholder="请输入联系电话" />
              </el-form-item>
              <el-form-item label="系统描述">
                <el-input 
                  v-model="basicSettings.description" 
                  type="textarea" 
                  :rows="3"
                  placeholder="请输入系统描述"
                />
              </el-form-item>
              <el-form-item label="时区设置">
                <el-select v-model="basicSettings.timezone" placeholder="请选择时区">
                  <el-option label="北京时间 (UTC+8)" value="Asia/Shanghai" />
                  <el-option label="东京时间 (UTC+9)" value="Asia/Tokyo" />
                  <el-option label="纽约时间 (UTC-5)" value="America/New_York" />
                  <el-option label="伦敦时间 (UTC+0)" value="Europe/London" />
                </el-select>
              </el-form-item>
              <el-form-item label="语言设置">
                <el-select v-model="basicSettings.language" placeholder="请选择语言">
                  <el-option label="简体中文" value="zh-CN" />
                  <el-option label="繁体中文" value="zh-TW" />
                  <el-option label="English" value="en-US" />
                  <el-option label="日本語" value="ja-JP" />
                </el-select>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="saveBasicSettings">保存设置</el-button>
                <el-button @click="resetBasicSettings">重置</el-button>
              </el-form-item>
            </el-form>
          </div>
        </el-tab-pane>

        <!-- 安全设置 -->
        <el-tab-pane label="安全设置" name="security">
          <div class="settings-panel">
            <div class="panel-header">
              <h3>安全设置</h3>
              <p>配置系统安全策略和访问控制</p>
            </div>
            
            <el-form :model="securitySettings" label-width="150px" class="settings-form">
              <el-form-item label="密码最小长度">
                <el-input-number 
                  v-model="securitySettings.minPasswordLength" 
                  :min="6" 
                  :max="20"
                  style="width: 200px"
                />
              </el-form-item>
              <el-form-item label="密码复杂度要求">
                <el-checkbox-group v-model="securitySettings.passwordComplexity">
                  <el-checkbox label="uppercase">包含大写字母</el-checkbox>
                  <el-checkbox label="lowercase">包含小写字母</el-checkbox>
                  <el-checkbox label="numbers">包含数字</el-checkbox>
                  <el-checkbox label="symbols">包含特殊字符</el-checkbox>
                </el-checkbox-group>
              </el-form-item>
              <el-form-item label="会话超时时间">
                <el-select v-model="securitySettings.sessionTimeout" style="width: 200px">
                  <el-option label="30分钟" :value="30" />
                  <el-option label="1小时" :value="60" />
                  <el-option label="2小时" :value="120" />
                  <el-option label="4小时" :value="240" />
                  <el-option label="8小时" :value="480" />
                </el-select>
              </el-form-item>
              <el-form-item label="登录失败锁定">
                <el-switch 
                  v-model="securitySettings.loginLockEnabled"
                  active-text="启用"
                  inactive-text="禁用"
                />
              </el-form-item>
              <el-form-item label="最大失败次数" v-if="securitySettings.loginLockEnabled">
                <el-input-number 
                  v-model="securitySettings.maxLoginAttempts" 
                  :min="3" 
                  :max="10"
                  style="width: 200px"
                />
              </el-form-item>
              <el-form-item label="锁定时间(分钟)" v-if="securitySettings.loginLockEnabled">
                <el-input-number 
                  v-model="securitySettings.lockDuration" 
                  :min="5" 
                  :max="60"
                  style="width: 200px"
                />
              </el-form-item>
              <el-form-item label="双因子认证">
                <el-switch 
                  v-model="securitySettings.twoFactorEnabled"
                  active-text="启用"
                  inactive-text="禁用"
                />
              </el-form-item>
              <el-form-item label="IP白名单">
                <el-input 
                  v-model="securitySettings.ipWhitelist" 
                  type="textarea" 
                  :rows="3"
                  placeholder="请输入IP地址，每行一个"
                />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="saveSecuritySettings">保存设置</el-button>
                <el-button @click="resetSecuritySettings">重置</el-button>
              </el-form-item>
            </el-form>
          </div>
        </el-tab-pane>

        <!-- 通知设置 -->
        <el-tab-pane label="通知设置" name="notification">
          <div class="settings-panel">
            <div class="panel-header">
              <h3>通知设置</h3>
              <p>配置系统通知方式和推送策略</p>
            </div>
            
            <el-form :model="notificationSettings" label-width="120px" class="settings-form">
              <el-form-item label="邮件通知">
                <el-switch 
                  v-model="notificationSettings.emailEnabled"
                  active-text="启用"
                  inactive-text="禁用"
                />
              </el-form-item>
              <div v-if="notificationSettings.emailEnabled" class="sub-settings">
                <el-form-item label="SMTP服务器">
                  <el-input v-model="notificationSettings.smtpHost" placeholder="请输入SMTP服务器地址" />
                </el-form-item>
                <el-form-item label="SMTP端口">
                  <el-input-number v-model="notificationSettings.smtpPort" :min="1" :max="65535" />
                </el-form-item>
                <el-form-item label="发送邮箱">
                  <el-input v-model="notificationSettings.senderEmail" placeholder="请输入发送邮箱" />
                </el-form-item>
                <el-form-item label="邮箱密码">
                  <el-input 
                    v-model="notificationSettings.senderPassword" 
                    type="password" 
                    placeholder="请输入邮箱密码"
                    show-password
                  />
                </el-form-item>
              </div>
              
              <el-form-item label="短信通知">
                <el-switch 
                  v-model="notificationSettings.smsEnabled"
                  active-text="启用"
                  inactive-text="禁用"
                />
              </el-form-item>
              <div v-if="notificationSettings.smsEnabled" class="sub-settings">
                <el-form-item label="短信服务商">
                  <el-select v-model="notificationSettings.smsProvider" placeholder="请选择短信服务商">
                    <el-option label="阿里云" value="aliyun" />
                    <el-option label="腾讯云" value="tencent" />
                    <el-option label="华为云" value="huawei" />
                  </el-select>
                </el-form-item>
                <el-form-item label="AccessKey">
                  <el-input v-model="notificationSettings.smsAccessKey" placeholder="请输入AccessKey" />
                </el-form-item>
                <el-form-item label="SecretKey">
                  <el-input 
                    v-model="notificationSettings.smsSecretKey" 
                    type="password" 
                    placeholder="请输入SecretKey"
                    show-password
                  />
                </el-form-item>
              </div>
              
              <el-form-item label="推送通知">
                <el-switch 
                  v-model="notificationSettings.pushEnabled"
                  active-text="启用"
                  inactive-text="禁用"
                />
              </el-form-item>
              
              <el-form-item label="通知类型">
                <el-checkbox-group v-model="notificationSettings.notificationTypes">
                  <el-checkbox label="system">系统通知</el-checkbox>
                  <el-checkbox label="security">安全警报</el-checkbox>
                  <el-checkbox label="maintenance">维护通知</el-checkbox>
                  <el-checkbox label="emergency">紧急通知</el-checkbox>
                </el-checkbox-group>
              </el-form-item>
              
              <el-form-item>
                <el-button type="primary" @click="saveNotificationSettings">保存设置</el-button>
                <el-button @click="resetNotificationSettings">重置</el-button>
                <el-button type="success" @click="testNotification">测试通知</el-button>
              </el-form-item>
            </el-form>
          </div>
        </el-tab-pane>

        <!-- 数据备份 -->
        <el-tab-pane label="数据备份" name="backup">
          <div class="settings-panel">
            <div class="panel-header">
              <h3>数据备份</h3>
              <p>配置数据备份策略和恢复选项</p>
            </div>
            
            <div class="backup-section">
              <el-form :model="backupSettings" label-width="120px" class="settings-form">
                <el-form-item label="自动备份">
                  <el-switch 
                    v-model="backupSettings.autoBackupEnabled"
                    active-text="启用"
                    inactive-text="禁用"
                  />
                </el-form-item>
                <el-form-item label="备份频率" v-if="backupSettings.autoBackupEnabled">
                  <el-select v-model="backupSettings.backupFrequency">
                    <el-option label="每天" value="daily" />
                    <el-option label="每周" value="weekly" />
                    <el-option label="每月" value="monthly" />
                  </el-select>
                </el-form-item>
                <el-form-item label="备份时间" v-if="backupSettings.autoBackupEnabled">
                  <el-time-picker 
                    v-model="backupSettings.backupTime" 
                    format="HH:mm"
                    placeholder="选择备份时间"
                  />
                </el-form-item>
                <el-form-item label="保留天数">
                  <el-input-number 
                    v-model="backupSettings.retentionDays" 
                    :min="1" 
                    :max="365"
                    style="width: 200px"
                  />
                </el-form-item>
                <el-form-item label="备份路径">
                  <el-input v-model="backupSettings.backupPath" placeholder="请输入备份路径" />
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="saveBackupSettings">保存设置</el-button>
                  <el-button @click="resetBackupSettings">重置</el-button>
                </el-form-item>
              </el-form>
              
              <el-divider />
              
              <div class="backup-operations">
                <h4>备份操作</h4>
                <div class="operation-buttons">
                  <el-button type="primary" :icon="Download" @click="createBackup">
                    立即备份
                  </el-button>
                  <el-button type="success" :icon="Upload" @click="showRestoreDialog = true">
                    恢复数据
                  </el-button>
                  <el-button type="info" :icon="FolderOpened" @click="viewBackupHistory">
                    备份历史
                  </el-button>
                </div>
              </div>
              
              <div class="backup-history" v-if="showBackupHistory">
                <h4>备份历史</h4>
                <el-table :data="backupHistory" style="width: 100%" size="small">
                  <el-table-column prop="fileName" label="文件名" />
                  <el-table-column prop="createTime" label="创建时间" width="180" />
                  <el-table-column prop="fileSize" label="文件大小" width="120" />
                  <el-table-column prop="status" label="状态" width="100">
                    <template #default="scope">
                      <el-tag :type="scope.row.status === 'success' ? 'success' : 'danger'" size="small">
                        {{ scope.row.status === 'success' ? '成功' : '失败' }}
                      </el-tag>
                    </template>
                  </el-table-column>
                  <el-table-column label="操作" width="150">
                    <template #default="scope">
                      <el-button size="small" @click="downloadBackup(scope.row)">
                        下载
                      </el-button>
                      <el-button size="small" type="danger" @click="deleteBackup(scope.row)">
                        删除
                      </el-button>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </div>
          </div>
        </el-tab-pane>

        <!-- 系统监控 -->
        <el-tab-pane label="系统监控" name="monitor">
          <div class="settings-panel">
            <div class="panel-header">
              <h3>系统监控</h3>
              <p>查看系统运行状态和性能指标</p>
            </div>
            
            <div class="monitor-section">
              <!-- 系统状态 -->
              <div class="status-cards">
                <div class="status-card" v-for="status in systemStatus" :key="status.key">
                  <div class="status-icon" :class="status.status">
                    <el-icon size="24">
                      <component :is="status.icon" />
                    </el-icon>
                  </div>
                  <div class="status-content">
                    <div class="status-title">{{ status.title }}</div>
                    <div class="status-value">{{ status.value }}</div>
                    <div class="status-description">{{ status.description }}</div>
                  </div>
                </div>
              </div>
              
              <!-- 性能指标 -->
              <div class="performance-metrics">
                <h4>性能指标</h4>
                <div class="metrics-grid">
                  <div class="metric-item" v-for="metric in performanceMetrics" :key="metric.key">
                    <div class="metric-label">{{ metric.label }}</div>
                    <div class="metric-value">{{ metric.value }}</div>
                    <div class="metric-progress">
                      <el-progress 
                        :percentage="metric.percentage" 
                        :color="getProgressColor(metric.percentage)"
                        :show-text="false"
                      />
                    </div>
                  </div>
                </div>
              </div>
              
              <!-- 日志查看 -->
              <div class="log-section">
                <h4>系统日志</h4>
                <div class="log-filters">
                  <el-select v-model="logLevel" placeholder="日志级别" size="small" style="width: 120px">
                    <el-option label="全部" value="" />
                    <el-option label="错误" value="error" />
                    <el-option label="警告" value="warning" />
                    <el-option label="信息" value="info" />
                    <el-option label="调试" value="debug" />
                  </el-select>
                  <el-button size="small" @click="refreshLogs">刷新日志</el-button>
                  <el-button size="small" @click="clearLogs">清空日志</el-button>
                </div>
                <div class="log-content">
                  <div 
                    v-for="log in filteredLogs" 
                    :key="log.id"
                    class="log-item"
                    :class="log.level"
                  >
                    <span class="log-time">{{ log.timestamp }}</span>
                    <span class="log-level">{{ log.level.toUpperCase() }}</span>
                    <span class="log-message">{{ log.message }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 恢复数据对话框 -->
    <el-dialog v-model="showRestoreDialog" title="恢复数据" width="500px">
      <el-upload
        class="upload-demo"
        drag
        :auto-upload="false"
        :on-change="handleFileChange"
        accept=".sql,.zip"
      >
        <el-icon class="el-icon--upload"><upload-filled /></el-icon>
        <div class="el-upload__text">
          将备份文件拖到此处，或<em>点击上传</em>
        </div>
        <template #tip>
          <div class="el-upload__tip">
            只能上传 .sql/.zip 文件，且不超过 500MB
          </div>
        </template>
      </el-upload>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showRestoreDialog = false">取消</el-button>
          <el-button type="primary" @click="restoreData">确定恢复</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  DocumentCopy, Upload, Refresh, Download, FolderOpened, UploadFilled,
  Monitor, Cpu, HardDisk, Wifi
} from '@element-plus/icons-vue'

// 响应式数据
const activeTab = ref('basic')
const showImportDialog = ref(false)
const showRestoreDialog = ref(false)
const showBackupHistory = ref(false)
const logLevel = ref('')

// 基础设置
const basicSettings = ref({
  systemName: '智慧社区管理系统',
  version: '1.0.0',
  companyName: '智慧科技有限公司',
  contactPhone: '400-123-4567',
  description: '基于物联网技术的智慧社区综合管理平台',
  timezone: 'Asia/Shanghai',
  language: 'zh-CN'
})

// 安全设置
const securitySettings = ref({
  minPasswordLength: 8,
  passwordComplexity: ['lowercase', 'numbers'],
  sessionTimeout: 120,
  loginLockEnabled: true,
  maxLoginAttempts: 5,
  lockDuration: 15,
  twoFactorEnabled: false,
  ipWhitelist: ''
})

// 通知设置
const notificationSettings = ref({
  emailEnabled: true,
  smtpHost: 'smtp.qq.com',
  smtpPort: 587,
  senderEmail: '',
  senderPassword: '',
  smsEnabled: false,
  smsProvider: 'aliyun',
  smsAccessKey: '',
  smsSecretKey: '',
  pushEnabled: true,
  notificationTypes: ['system', 'security', 'emergency']
})

// 备份设置
const backupSettings = ref({
  autoBackupEnabled: true,
  backupFrequency: 'daily',
  backupTime: new Date(),
  retentionDays: 30,
  backupPath: '/data/backups'
})

// 备份历史
const backupHistory = ref([
  {
    id: 1,
    fileName: 'backup_20250115_020000.sql',
    createTime: '2025-01-15 02:00:00',
    fileSize: '125.6 MB',
    status: 'success'
  },
  {
    id: 2,
    fileName: 'backup_20250114_020000.sql',
    createTime: '2025-01-14 02:00:00',
    fileSize: '123.2 MB',
    status: 'success'
  }
])

// 系统状态
const systemStatus = ref([
  {
    key: 'database',
    title: '数据库',
    value: '正常',
    description: 'MySQL 8.0.32',
    status: 'healthy',
    icon: HardDisk
  },
  {
    key: 'redis',
    title: '缓存服务',
    value: '正常',
    description: 'Redis 7.0.8',
    status: 'healthy',
    icon: Cpu
  },
  {
    key: 'network',
    title: '网络连接',
    value: '正常',
    description: '延迟 < 10ms',
    status: 'healthy',
    icon: Wifi
  },
  {
    key: 'storage',
    title: '存储空间',
    value: '75%',
    description: '剩余 250GB',
    status: 'warning',
    icon: HardDisk
  }
])

// 性能指标
const performanceMetrics = ref([
  { key: 'cpu', label: 'CPU使用率', value: '45%', percentage: 45 },
  { key: 'memory', label: '内存使用率', value: '68%', percentage: 68 },
  { key: 'disk', label: '磁盘使用率', value: '75%', percentage: 75 },
  { key: 'network', label: '网络带宽', value: '32%', percentage: 32 }
])

// 系统日志
const systemLogs = ref([
  {
    id: 1,
    timestamp: '2025-01-15 17:30:15',
    level: 'info',
    message: '用户 admin 登录系统'
  },
  {
    id: 2,
    timestamp: '2025-01-15 17:25:32',
    level: 'warning',
    message: '磁盘空间使用率超过70%'
  },
  {
    id: 3,
    timestamp: '2025-01-15 17:20:45',
    level: 'error',
    message: '数据库连接超时'
  },
  {
    id: 4,
    timestamp: '2025-01-15 17:15:12',
    level: 'info',
    message: '系统备份完成'
  }
])

// 计算属性
const filteredLogs = computed(() => {
  if (!logLevel.value) {
    return systemLogs.value
  }
  return systemLogs.value.filter(log => log.level === logLevel.value)
})

// 方法
const refreshSettings = () => {
  ElMessage.success('设置已刷新')
}

const exportSettings = () => {
  ElMessage.info('配置导出功能开发中...')
}

const saveBasicSettings = () => {
  ElMessage.success('基础设置保存成功')
}

const resetBasicSettings = () => {
  ElMessageBox.confirm('确定要重置基础设置吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    // 重置逻辑
    ElMessage.success('基础设置已重置')
  })
}

const saveSecuritySettings = () => {
  ElMessage.success('安全设置保存成功')
}

const resetSecuritySettings = () => {
  ElMessage.success('安全设置已重置')
}

const saveNotificationSettings = () => {
  ElMessage.success('通知设置保存成功')
}

const resetNotificationSettings = () => {
  ElMessage.success('通知设置已重置')
}

const testNotification = () => {
  ElMessage.success('测试通知发送成功')
}

const saveBackupSettings = () => {
  ElMessage.success('备份设置保存成功')
}

const resetBackupSettings = () => {
  ElMessage.success('备份设置已重置')
}

const createBackup = () => {
  ElMessage.success('备份任务已启动')
}

const viewBackupHistory = () => {
  showBackupHistory.value = !showBackupHistory.value
}

const downloadBackup = (backup: any) => {
  ElMessage.success(`开始下载 ${backup.fileName}`)
}

const deleteBackup = (backup: any) => {
  ElMessageBox.confirm(`确定要删除备份文件 ${backup.fileName} 吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const index = backupHistory.value.findIndex(b => b.id === backup.id)
    if (index > -1) {
      backupHistory.value.splice(index, 1)
      ElMessage.success('备份文件已删除')
    }
  })
}

const handleFileChange = (file: any) => {
  console.log('选择文件:', file.name)
}

const restoreData = () => {
  ElMessage.success('数据恢复任务已启动')
  showRestoreDialog.value = false
}

const getProgressColor = (percentage: number) => {
  if (percentage < 50) return '#67c23a'
  if (percentage < 80) return '#e6a23c'
  return '#f56c6c'
}

const refreshLogs = () => {
  ElMessage.success('日志已刷新')
}

const clearLogs = () => {
  ElMessageBox.confirm('确定要清空所有日志吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    systemLogs.value = []
    ElMessage.success('日志已清空')
  })
}

// 生命周期
onMounted(() => {
  console.log('系统设置页面已加载')
})
</script>

<style scoped>
.settings {
  padding: 24px;
  background: var(--theme-bg-secondary);
  min-height: 100vh;
}

/* 页面头部 */
.page-header {
  background: var(--theme-bg-card);
  backdrop-filter: blur(20px);
  border: 1px solid var(--theme-border);
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: var(--theme-shadow);
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  font-size: 28px;
  font-weight: 700;
  color: var(--theme-text-primary);
  margin: 0 0 8px 0;
  background: var(--theme-gradient);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.page-description {
  font-size: 16px;
  color: var(--theme-text-secondary);
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 12px;
}

/* 设置内容 */
.settings-content {
  background: var(--theme-bg-card);
  backdrop-filter: blur(20px);
  border: 1px solid var(--theme-border);
  border-radius: 16px;
  box-shadow: var(--theme-shadow);
  overflow: hidden;
}

.settings-tabs {
  min-height: 600px;
}

.settings-panel {
  padding: 24px;
}

.panel-header {
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--theme-border);
}

.panel-header h3 {
  font-size: 20px;
  font-weight: 600;
  color: var(--theme-text-primary);
  margin: 0 0 8px 0;
}

.panel-header p {
  font-size: 14px;
  color: var(--theme-text-secondary);
  margin: 0;
}

.settings-form {
  max-width: 600px;
}

.sub-settings {
  margin-left: 20px;
  padding-left: 20px;
  border-left: 2px solid var(--theme-border);
}

/* 备份操作 */
.backup-operations {
  margin-top: 24px;
}

.backup-operations h4 {
  font-size: 16px;
  font-weight: 600;
  color: var(--theme-text-primary);
  margin-bottom: 16px;
}

.operation-buttons {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
}

.backup-history h4 {
  font-size: 16px;
  font-weight: 600;
  color: var(--theme-text-primary);
  margin-bottom: 16px;
}

/* 系统监控 */
.monitor-section {
  space-y: 24px;
}

.status-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.status-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: var(--theme-bg-glass);
  border: 1px solid var(--theme-border);
  border-radius: 12px;
  transition: all 0.3s ease;
}

.status-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--theme-shadow-hover);
}

.status-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.status-icon.healthy {
  background: var(--theme-success);
}

.status-icon.warning {
  background: var(--theme-warning);
}

.status-icon.error {
  background: var(--theme-error);
}

.status-content {
  flex: 1;
}

.status-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--theme-text-primary);
  margin-bottom: 4px;
}

.status-value {
  font-size: 20px;
  font-weight: 700;
  color: var(--theme-text-primary);
  margin-bottom: 4px;
}

.status-description {
  font-size: 12px;
  color: var(--theme-text-secondary);
}

/* 性能指标 */
.performance-metrics {
  margin-bottom: 24px;
}

.performance-metrics h4 {
  font-size: 16px;
  font-weight: 600;
  color: var(--theme-text-primary);
  margin-bottom: 16px;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.metric-item {
  padding: 16px;
  background: var(--theme-bg-glass);
  border: 1px solid var(--theme-border);
  border-radius: 8px;
}

.metric-label {
  font-size: 14px;
  color: var(--theme-text-secondary);
  margin-bottom: 8px;
}

.metric-value {
  font-size: 24px;
  font-weight: 700;
  color: var(--theme-text-primary);
  margin-bottom: 8px;
}

.metric-progress {
  margin-top: 8px;
}

/* 日志查看 */
.log-section h4 {
  font-size: 16px;
  font-weight: 600;
  color: var(--theme-text-primary);
  margin-bottom: 16px;
}

.log-filters {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.log-content {
  max-height: 400px;
  overflow-y: auto;
  background: var(--theme-bg-glass);
  border: 1px solid var(--theme-border);
  border-radius: 8px;
  padding: 16px;
}

.log-item {
  display: flex;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px solid var(--theme-border);
  font-family: 'Courier New', monospace;
  font-size: 12px;
}

.log-item:last-child {
  border-bottom: none;
}

.log-time {
  color: var(--theme-text-tertiary);
  min-width: 140px;
}

.log-level {
  min-width: 60px;
  font-weight: 600;
}

.log-item.error .log-level {
  color: var(--theme-error);
}

.log-item.warning .log-level {
  color: var(--theme-warning);
}

.log-item.info .log-level {
  color: var(--theme-info);
}

.log-item.debug .log-level {
  color: var(--theme-text-tertiary);
}

.log-message {
  color: var(--theme-text-primary);
  flex: 1;
}

/* 对话框样式 */
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

/* Element Plus 标签页样式覆盖 */
:deep(.el-tabs--left .el-tabs__header) {
  background: var(--theme-bg-glass);
  border-radius: 12px 0 0 12px;
  margin-right: 0;
}

:deep(.el-tabs--left .el-tabs__nav-wrap) {
  background: transparent;
}

:deep(.el-tabs--left .el-tabs__nav) {
  background: transparent;
}

:deep(.el-tabs--left .el-tabs__item) {
  color: var(--theme-text-secondary);
  border-radius: 8px;
  margin: 4px 8px;
  padding: 12px 16px;
  transition: all 0.3s ease;
}

:deep(.el-tabs--left .el-tabs__item.is-active) {
  background: var(--theme-primary);
  color: white;
  box-shadow: var(--theme-shadow);
}

:deep(.el-tabs--left .el-tabs__item:hover) {
  background: var(--theme-bg-tertiary);
  color: var(--theme-text-primary);
}

:deep(.el-tabs__content) {
  padding: 0;
}

/* Element Plus 表格样式覆盖 */
:deep(.el-table) {
  background: transparent !important;
  color: var(--theme-text-primary) !important;
}

:deep(.el-table th) {
  background: var(--theme-bg-tertiary) !important;
  color: var(--theme-text-primary) !important;
  border-bottom: 1px solid var(--theme-border) !important;
}

:deep(.el-table td) {
  border-bottom: 1px solid var(--theme-border) !important;
}

:deep(.el-table tr) {
  background: transparent !important;
}

:deep(.el-table tr:hover) {
  background: var(--theme-bg-glass) !important;
}

/* Element Plus 上传组件样式覆盖 */
:deep(.el-upload-dragger) {
  background: var(--theme-bg-glass) !important;
  border: 2px dashed var(--theme-border) !important;
  border-radius: 12px !important;
  color: var(--theme-text-primary) !important;
}

:deep(.el-upload-dragger:hover) {
  border-color: var(--theme-primary) !important;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .status-cards {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .metrics-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .settings {
    padding: 16px;
  }
  
  .header-content {
    flex-direction: column;
    gap: 16px;
    align-items: flex-start;
  }
  
  .settings-tabs {
    min-height: auto;
  }
  
  :deep(.el-tabs--left) {
    flex-direction: column;
  }
  
  :deep(.el-tabs--left .el-tabs__header) {
    width: 100%;
    border-radius: 12px 12px 0 0;
  }
  
  :deep(.el-tabs--left .el-tabs__nav) {
    display: flex;
    overflow-x: auto;
  }
  
  :deep(.el-tabs--left .el-tabs__item) {
    flex-shrink: 0;
    margin: 4px;
  }
  
  .status-cards {
    grid-template-columns: 1fr;
  }
  
  .metrics-grid {
    grid-template-columns: 1fr;
  }
  
  .operation-buttons {
    flex-direction: column;
  }
  
  .log-filters {
    flex-direction: column;
  }
  
  .log-item {
    flex-direction: column;
    gap: 4px;
  }
  
  .log-time,
  .log-level {
    min-width: auto;
  }
}
</style>
