<template>
  <div class="access-control">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-info">
          <h1 class="page-title">门禁管理</h1>
          <p class="page-description">智能门禁系统管理，支持多种认证方式和权限控制</p>
        </div>
        <div class="header-actions">
          <el-button type="primary" :icon="Plus" @click="showAddDeviceDialog = true">
            添加设备
          </el-button>
          <el-button :icon="Refresh" @click="refreshData">
            刷新数据
          </el-button>
        </div>
      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <div class="stat-card" v-for="stat in accessStats" :key="stat.key">
        <div class="stat-icon" :style="{ background: stat.gradient }">
          <el-icon size="24">
            <component :is="stat.icon" />
          </el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stat.value }}</div>
          <div class="stat-label">{{ stat.label }}</div>
          <div class="stat-change" :class="stat.trend">
            <el-icon size="12">
              <component :is="stat.trend === 'up' ? TrendCharts : Bottom" />
            </el-icon>
            <span>{{ stat.change }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 主要内容区域 -->
    <div class="main-content">
      <!-- 左侧：设备管理 -->
      <div class="content-section devices-section">
        <div class="section-header">
          <div class="section-title">
            <el-icon size="20"><Monitor /></el-icon>
            <span>门禁设备</span>
          </div>
          <div class="section-filters">
            <el-select v-model="deviceFilter" placeholder="设备状态" size="small" style="width: 120px">
              <el-option label="全部" value="all" />
              <el-option label="在线" value="online" />
              <el-option label="离线" value="offline" />
              <el-option label="故障" value="error" />
            </el-select>
          </div>
        </div>

        <div class="devices-grid">
          <div 
            v-for="device in filteredDevices" 
            :key="device.id"
            class="device-card"
            :class="device.status"
            @click="selectDevice(device)"
          >
            <div class="device-header">
              <div class="device-status" :class="device.status">
                <div class="status-dot"></div>
                <span>{{ getStatusText(device.status) }}</span>
              </div>
              <el-dropdown @command="handleDeviceAction">
                <el-button :icon="MoreFilled" circle size="small" />
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item :command="`edit-${device.id}`">编辑</el-dropdown-item>
                    <el-dropdown-item :command="`reset-${device.id}`">重启</el-dropdown-item>
                    <el-dropdown-item :command="`delete-${device.id}`" divided>删除</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
            
            <div class="device-info">
              <div class="device-icon">
                <el-icon size="32">
                  <component :is="getDeviceIcon(device.type)" />
                </el-icon>
              </div>
              <div class="device-details">
                <div class="device-name">{{ device.name }}</div>
                <div class="device-location">{{ device.location }}</div>
                <div class="device-type">{{ device.type }}</div>
              </div>
            </div>

            <div class="device-metrics">
              <div class="metric-item">
                <span class="metric-label">今日通行</span>
                <span class="metric-value">{{ device.todayAccess }}</span>
              </div>
              <div class="metric-item">
                <span class="metric-label">最后活动</span>
                <span class="metric-value">{{ device.lastActivity }}</span>
              </div>
            </div>

            <div class="device-actions">
              <el-button size="small" @click.stop="openDeviceControl(device)">
                控制
              </el-button>
              <el-button size="small" @click.stop="viewDeviceLogs(device)">
                日志
              </el-button>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧：通行记录 -->
      <div class="content-section records-section">
        <div class="section-header">
          <div class="section-title">
            <el-icon size="20"><Document /></el-icon>
            <span>通行记录</span>
          </div>
          <div class="section-filters">
            <el-date-picker
              v-model="dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              size="small"
              style="width: 240px"
            />
          </div>
        </div>

        <div class="records-container">
          <div class="records-header">
            <el-input
              v-model="searchKeyword"
              placeholder="搜索用户名或位置"
              :prefix-icon="Search"
              size="small"
              style="width: 200px"
            />
            <el-button :icon="Download" size="small">导出</el-button>
          </div>

          <div class="records-list">
            <div 
              v-for="record in filteredRecords" 
              :key="record.id"
              class="record-item"
              :class="record.status"
            >
              <div class="record-time">
                <div class="time-main">{{ record.time }}</div>
                <div class="time-date">{{ record.date }}</div>
              </div>
              
              <div class="record-user">
                <el-avatar :size="40" :src="record.avatar">
                  {{ record.userName.charAt(0) }}
                </el-avatar>
                <div class="user-details">
                  <div class="user-name">{{ record.userName }}</div>
                  <div class="user-type">{{ record.userType }}</div>
                </div>
              </div>

              <div class="record-details">
                <div class="record-action">{{ record.action }}</div>
                <div class="record-location">{{ record.location }}</div>
                <div class="record-method">
                  <el-tag :type="getMethodTagType(record.method)" size="small">
                    {{ record.method }}
                  </el-tag>
                </div>
              </div>

              <div class="record-status">
                <el-tag 
                  :type="record.status === 'success' ? 'success' : 'danger'" 
                  size="small"
                >
                  {{ record.status === 'success' ? '成功' : '失败' }}
                </el-tag>
              </div>

              <div class="record-actions">
                <el-button :icon="View" circle size="small" @click="viewRecordDetail(record)" />
              </div>
            </div>
          </div>

          <div class="records-pagination">
            <el-pagination
              v-model:current-page="currentPage"
              v-model:page-size="pageSize"
              :page-sizes="[10, 20, 50, 100]"
              :total="totalRecords"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="handleSizeChange"
              @current-change="handleCurrentChange"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- 权限管理区域 -->
    <div class="permissions-section">
      <div class="section-header">
        <div class="section-title">
          <el-icon size="20"><Key /></el-icon>
          <span>权限管理</span>
        </div>
        <div class="section-actions">
          <el-button type="primary" :icon="Plus" @click="showAddPermissionDialog = true">
            添加权限
          </el-button>
        </div>
      </div>

      <div class="permissions-grid">
        <div class="permission-card" v-for="permission in permissions" :key="permission.id">
          <div class="permission-header">
            <div class="permission-info">
              <div class="permission-name">{{ permission.name }}</div>
              <div class="permission-description">{{ permission.description }}</div>
            </div>
            <div class="permission-actions">
              <el-switch 
                v-model="permission.enabled" 
                @change="togglePermission(permission)"
              />
              <el-dropdown @command="handlePermissionAction">
                <el-button :icon="MoreFilled" circle size="small" />
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item :command="`edit-${permission.id}`">编辑</el-dropdown-item>
                    <el-dropdown-item :command="`copy-${permission.id}`">复制</el-dropdown-item>
                    <el-dropdown-item :command="`delete-${permission.id}`" divided>删除</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </div>

          <div class="permission-details">
            <div class="detail-item">
              <span class="detail-label">适用区域:</span>
              <span class="detail-value">{{ permission.areas.join(', ') }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">用户组:</span>
              <span class="detail-value">{{ permission.userGroups.join(', ') }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">时间限制:</span>
              <span class="detail-value">{{ permission.timeRestriction }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">认证方式:</span>
              <div class="auth-methods">
                <el-tag 
                  v-for="method in permission.authMethods" 
                  :key="method"
                  size="small"
                  :type="getMethodTagType(method)"
                >
                  {{ method }}
                </el-tag>
              </div>
            </div>
          </div>

          <div class="permission-stats">
            <div class="stat-item">
              <span class="stat-label">关联用户</span>
              <span class="stat-value">{{ permission.userCount }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">关联设备</span>
              <span class="stat-value">{{ permission.deviceCount }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 添加设备对话框 -->
    <el-dialog
      v-model="showAddDeviceDialog"
      title="添加门禁设备"
      width="600px"
      :before-close="handleCloseDialog"
    >
      <el-form :model="deviceForm" :rules="deviceRules" ref="deviceFormRef" label-width="100px">
        <el-form-item label="设备名称" prop="name">
          <el-input v-model="deviceForm.name" placeholder="请输入设备名称" />
        </el-form-item>
        <el-form-item label="设备位置" prop="location">
          <el-input v-model="deviceForm.location" placeholder="请输入设备位置" />
        </el-form-item>
        <el-form-item label="设备类型" prop="type">
          <el-select v-model="deviceForm.type" placeholder="请选择设备类型" style="width: 100%">
            <el-option label="门禁读卡器" value="card_reader" />
            <el-option label="人脸识别设备" value="face_recognition" />
            <el-option label="指纹识别设备" value="fingerprint" />
            <el-option label="密码键盘" value="keypad" />
          </el-select>
        </el-form-item>
        <el-form-item label="IP地址" prop="ipAddress">
          <el-input v-model="deviceForm.ipAddress" placeholder="请输入设备IP地址" />
        </el-form-item>
        <el-form-item label="端口" prop="port">
          <el-input-number v-model="deviceForm.port" :min="1" :max="65535" style="width: 100%" />
        </el-form-item>
        <el-form-item label="设备描述" prop="description">
          <el-input 
            v-model="deviceForm.description" 
            type="textarea" 
            :rows="3"
            placeholder="请输入设备描述"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showAddDeviceDialog = false">取消</el-button>
          <el-button type="primary" @click="handleAddDevice">确定</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 添加权限对话框 -->
    <el-dialog
      v-model="showAddPermissionDialog"
      title="添加权限规则"
      width="800px"
      :before-close="handleCloseDialog"
    >
      <el-form :model="permissionForm" :rules="permissionRules" ref="permissionFormRef" label-width="120px">
        <el-form-item label="权限名称" prop="name">
          <el-input v-model="permissionForm.name" placeholder="请输入权限名称" />
        </el-form-item>
        <el-form-item label="权限描述" prop="description">
          <el-input v-model="permissionForm.description" placeholder="请输入权限描述" />
        </el-form-item>
        <el-form-item label="适用区域" prop="areas">
          <el-select 
            v-model="permissionForm.areas" 
            multiple 
            placeholder="请选择适用区域"
            style="width: 100%"
          >
            <el-option label="小区大门" value="main_gate" />
            <el-option label="1号楼" value="building_1" />
            <el-option label="2号楼" value="building_2" />
            <el-option label="3号楼" value="building_3" />
            <el-option label="地下车库" value="parking" />
            <el-option label="会所" value="clubhouse" />
          </el-select>
        </el-form-item>
        <el-form-item label="用户组" prop="userGroups">
          <el-select 
            v-model="permissionForm.userGroups" 
            multiple 
            placeholder="请选择用户组"
            style="width: 100%"
          >
            <el-option label="住户" value="resident" />
            <el-option label="租户" value="tenant" />
            <el-option label="访客" value="visitor" />
            <el-option label="物业" value="property" />
            <el-option label="维修人员" value="maintenance" />
          </el-select>
        </el-form-item>
        <el-form-item label="认证方式" prop="authMethods">
          <el-checkbox-group v-model="permissionForm.authMethods">
            <el-checkbox label="门禁卡">门禁卡</el-checkbox>
            <el-checkbox label="人脸识别">人脸识别</el-checkbox>
            <el-checkbox label="指纹识别">指纹识别</el-checkbox>
            <el-checkbox label="密码">密码</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="时间限制" prop="timeRestriction">
          <el-radio-group v-model="permissionForm.timeRestriction">
            <el-radio label="全天">全天24小时</el-radio>
            <el-radio label="工作时间">工作时间(8:00-18:00)</el-radio>
            <el-radio label="自定义">自定义时间段</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="permissionForm.timeRestriction === '自定义'" label="时间段">
          <el-time-picker
            v-model="permissionForm.customTimeRange"
            is-range
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            format="HH:mm"
            value-format="HH:mm"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showAddPermissionDialog = false">取消</el-button>
          <el-button type="primary" @click="handleAddPermission">确定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import {
  Plus, Refresh, Monitor, Document, Key, Search, Download, View, MoreFilled,
  TrendCharts, Bottom, Lock, User, Camera, Fingerprint, CreditCard
} from '@element-plus/icons-vue'

// 响应式数据
const deviceFilter = ref('all')
const searchKeyword = ref('')
const dateRange = ref<[Date, Date] | null>(null)
const currentPage = ref(1)
const pageSize = ref(20)
const totalRecords = ref(0)
const showAddDeviceDialog = ref(false)
const showAddPermissionDialog = ref(false)

// 表单引用
const deviceFormRef = ref<FormInstance>()
const permissionFormRef = ref<FormInstance>()

// 统计数据
const accessStats = ref([
  {
    key: 'total_devices',
    label: '设备总数',
    value: '24',
    change: '+2',
    trend: 'up',
    icon: Monitor,
    gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  },
  {
    key: 'online_devices',
    label: '在线设备',
    value: '22',
    change: '+1',
    trend: 'up',
    icon: Lock,
    gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
  },
  {
    key: 'today_access',
    label: '今日通行',
    value: '1,567',
    change: '+12%',
    trend: 'up',
    icon: User,
    gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
  },
  {
    key: 'failed_attempts',
    label: '失败尝试',
    value: '8',
    change: '-3',
    trend: 'down',
    icon: Document,
    gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
  }
])

// 设备数据
const devices = ref([
  {
    id: 1,
    name: '大门门禁',
    location: '小区主入口',
    type: '人脸识别设备',
    status: 'online',
    todayAccess: 234,
    lastActivity: '2分钟前',
    ipAddress: '192.168.1.101',
    port: 8080
  },
  {
    id: 2,
    name: '1号楼A单元',
    location: '1号楼A单元入口',
    type: '门禁读卡器',
    status: 'online',
    todayAccess: 156,
    lastActivity: '5分钟前',
    ipAddress: '192.168.1.102',
    port: 8080
  },
  {
    id: 3,
    name: '地下车库',
    location: 'B1层车库入口',
    type: '指纹识别设备',
    status: 'offline',
    todayAccess: 89,
    lastActivity: '2小时前',
    ipAddress: '192.168.1.103',
    port: 8080
  },
  {
    id: 4,
    name: '会所门禁',
    location: '社区会所入口',
    type: '密码键盘',
    status: 'error',
    todayAccess: 45,
    lastActivity: '1天前',
    ipAddress: '192.168.1.104',
    port: 8080
  }
])

// 通行记录数据
const accessRecords = ref([
  {
    id: 1,
    userName: '张三',
    userType: '住户',
    action: '刷卡进入',
    location: '1号楼A单元',
    method: '门禁卡',
    time: '10:30:25',
    date: '2025-01-15',
    status: 'success',
    avatar: '/placeholder.svg?height=40&width=40'
  },
  {
    id: 2,
    userName: '李四',
    userType: '访客',
    action: '人脸识别',
    location: '小区大门',
    method: '人脸识别',
    time: '10:25:18',
    date: '2025-01-15',
    status: 'success',
    avatar: '/placeholder.svg?height=40&width=40'
  },
  {
    id: 3,
    userName: '王五',
    userType: '物业',
    action: '指纹开门',
    location: '2号楼B单元',
    method: '指纹识别',
    time: '10:15:42',
    date: '2025-01-15',
    status: 'failed',
    avatar: '/placeholder.svg?height=40&width=40'
  }
])

// 权限数据
const permissions = ref([
  {
    id: 1,
    name: '住户基础权限',
    description: '住户日常通行权限',
    enabled: true,
    areas: ['小区大门', '所属楼栋', '地下车库'],
    userGroups: ['住户'],
    timeRestriction: '全天',
    authMethods: ['门禁卡', '人脸识别', '指纹识别'],
    userCount: 1234,
    deviceCount: 12
  },
  {
    id: 2,
    name: '访客临时权限',
    description: '访客临时通行权限',
    enabled: true,
    areas: ['小区大门', '指定楼栋'],
    userGroups: ['访客'],
    timeRestriction: '工作时间',
    authMethods: ['人脸识别', '密码'],
    userCount: 45,
    deviceCount: 6
  }
])

// 表单数据
const deviceForm = ref({
  name: '',
  location: '',
  type: '',
  ipAddress: '',
  port: 8080,
  description: ''
})

const permissionForm = ref({
  name: '',
  description: '',
  areas: [],
  userGroups: [],
  authMethods: [],
  timeRestriction: '全天',
  customTimeRange: null
})

// 表单验证规则
const deviceRules: FormRules = {
  name: [{ required: true, message: '请输入设备名称', trigger: 'blur' }],
  location: [{ required: true, message: '请输入设备位置', trigger: 'blur' }],
  type: [{ required: true, message: '请选择设备类型', trigger: 'change' }],
  ipAddress: [
    { required: true, message: '请输入IP地址', trigger: 'blur' },
    { pattern: /^(\d{1,3}\.){3}\d{1,3}$/, message: 'IP地址格式不正确', trigger: 'blur' }
  ]
}

const permissionRules: FormRules = {
  name: [{ required: true, message: '请输入权限名称', trigger: 'blur' }],
  description: [{ required: true, message: '请输入权限描述', trigger: 'blur' }],
  areas: [{ required: true, message: '请选择适用区域', trigger: 'change' }],
  userGroups: [{ required: true, message: '请选择用户组', trigger: 'change' }],
  authMethods: [{ required: true, message: '请选择认证方式', trigger: 'change' }]
}

// 计算属性
const filteredDevices = computed(() => {
  if (deviceFilter.value === 'all') {
    return devices.value
  }
  return devices.value.filter(device => device.status === deviceFilter.value)
})

const filteredRecords = computed(() => {
  let filtered = accessRecords.value
  
  if (searchKeyword.value) {
    filtered = filtered.filter(record => 
      record.userName.includes(searchKeyword.value) ||
      record.location.includes(searchKeyword.value)
    )
  }
  
  return filtered
})

// 方法
const refreshData = () => {
  ElMessage.success('数据已刷新')
}

const selectDevice = (device: any) => {
  console.log('选择设备:', device.name)
}

const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    online: '在线',
    offline: '离线',
    error: '故障'
  }
  return statusMap[status] || '未知'
}

const getDeviceIcon = (type: string) => {
  const iconMap: Record<string, any> = {
    '人脸识别设备': Camera,
    '门禁读卡器': CreditCard,
    '指纹识别设备': Fingerprint,
    '密码键盘': Lock
  }
  return iconMap[type] || Monitor
}

const getMethodTagType = (method: string): 'primary' | 'success' | 'warning' | 'info' | 'danger' => {
  const typeMap: Record<string, 'primary' | 'success' | 'warning' | 'info' | 'danger'> = {
    '门禁卡': 'primary',
    '人脸识别': 'success',
    '指纹识别': 'warning',
    '密码': 'info'
  }
  return typeMap[method] || 'info'
}

const handleDeviceAction = (command: string) => {
  const [action, deviceId] = command.split('-')
  console.log('设备操作:', action, deviceId)
  
  switch (action) {
    case 'edit':
      ElMessage.info('编辑设备功能开发中...')
      break
    case 'reset':
      ElMessage.info('重启设备功能开发中...')
      break
    case 'delete':
      ElMessageBox.confirm('确定要删除这个设备吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        ElMessage.success('设备已删除')
      })
      break
  }
}

const handlePermissionAction = (command: string) => {
  const [action, permissionId] = command.split('-')
  console.log('权限操作:', action, permissionId)
  
  switch (action) {
    case 'edit':
      ElMessage.info('编辑权限功能开发中...')
      break
    case 'copy':
      ElMessage.info('复制权限功能开发中...')
      break
    case 'delete':
      ElMessageBox.confirm('确定要删除这个权限规则吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        ElMessage.success('权限规则已删除')
      })
      break
  }
}

const openDeviceControl = (device: any) => {
  console.log('打开设备控制:', device.name)
  ElMessage.info('设备控制功能开发中...')
}

const viewDeviceLogs = (device: any) => {
  console.log('查看设备日志:', device.name)
  ElMessage.info('设备日志功能开发中...')
}

const viewRecordDetail = (record: any) => {
  console.log('查看记录详情:', record.id)
  ElMessage.info('记录详情功能开发中...')
}

const togglePermission = (permission: any) => {
  ElMessage.success(`权限规则已${permission.enabled ? '启用' : '禁用'}`)
}

const handleSizeChange = (val: number) => {
  pageSize.value = val
  console.log('页面大小改变:', val)
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
  console.log('当前页改变:', val)
}

const handleCloseDialog = (done: () => void) => {
  done()
}

const handleAddDevice = async () => {
  if (!deviceFormRef.value) return
  
  try {
    await deviceFormRef.value.validate()
    console.log('添加设备:', deviceForm.value)
    ElMessage.success('设备添加成功')
    showAddDeviceDialog.value = false
    
    // 重置表单
    deviceForm.value = {
      name: '',
      location: '',
      type: '',
      ipAddress: '',
      port: 8080,
      description: ''
    }
  } catch (error) {
    console.error('表单验证失败:', error)
  }
}

const handleAddPermission = async () => {
  if (!permissionFormRef.value) return
  
  try {
    await permissionFormRef.value.validate()
    console.log('添加权限:', permissionForm.value)
    ElMessage.success('权限规则添加成功')
    showAddPermissionDialog.value = false
    
    // 重置表单
    permissionForm.value = {
      name: '',
      description: '',
      areas: [],
      userGroups: [],
      authMethods: [],
      timeRestriction: '全天',
      customTimeRange: null
    }
  } catch (error) {
    console.error('表单验证失败:', error)
  }
}

// 生命周期
onMounted(() => {
  totalRecords.value = accessRecords.value.length
})
</script>

<style scoped>
.access-control {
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

/* 统计卡片 */
.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.stat-card {
  background: var(--theme-bg-card);
  backdrop-filter: blur(20px);
  border: 1px solid var(--theme-border);
  border-radius: 16px;
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: var(--theme-shadow);
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--theme-shadow-hover);
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  box-shadow: var(--theme-shadow);
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  color: var(--theme-text-primary);
  line-height: 1;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: var(--theme-text-secondary);
  margin-bottom: 8px;
}

.stat-change {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 600;
}

.stat-change.up {
  color: var(--theme-success);
}

.stat-change.down {
  color: var(--theme-error);
}

/* 主要内容区域 */
.main-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  margin-bottom: 24px;
}

.content-section {
  background: var(--theme-bg-card);
  backdrop-filter: blur(20px);
  border: 1px solid var(--theme-border);
  border-radius: 16px;
  padding: 24px;
  box-shadow: var(--theme-shadow);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--theme-border);
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 600;
  color: var(--theme-text-primary);
}

/* 设备网格 */
.devices-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
  max-height: 600px;
  overflow-y: auto;
}

.device-card {
  background: var(--theme-bg-glass);
  border: 1px solid var(--theme-border);
  border-radius: 12px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.device-card:hover {
  background: var(--theme-bg-tertiary);
  border-color: var(--theme-primary);
  transform: translateY(-2px);
}

.device-card.online {
  border-left: 4px solid var(--theme-success);
}

.device-card.offline {
  border-left: 4px solid var(--theme-error);
}

.device-card.error {
  border-left: 4px solid var(--theme-warning);
}

.device-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.device-status {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 500;
}

.device-status.online {
  color: var(--theme-success);
}

.device-status.offline {
  color: var(--theme-error);
}

.device-status.error {
  color: var(--theme-warning);
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

.device-info {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.device-icon {
  width: 48px;
  height: 48px;
  background: var(--theme-gradient);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.device-details {
  flex: 1;
}

.device-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--theme-text-primary);
  margin-bottom: 4px;
}

.device-location {
  font-size: 14px;
  color: var(--theme-text-secondary);
  margin-bottom: 2px;
}

.device-type {
  font-size: 12px;
  color: var(--theme-text-tertiary);
}

.device-metrics {
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
  padding: 12px;
  background: var(--theme-bg-secondary);
  border-radius: 8px;
}

.metric-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.metric-label {
  font-size: 12px;
  color: var(--theme-text-tertiary);
}

.metric-value {
  font-size: 14px;
  font-weight: 600;
  color: var(--theme-text-primary);
}

.device-actions {
  display: flex;
  gap: 8px;
}

/* 记录列表 */
.records-container {
  height: 600px;
  display: flex;
  flex-direction: column;
}

.records-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.records-list {
  flex: 1;
  overflow-y: auto;
  margin-bottom: 16px;
}

.record-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  border-bottom: 1px solid var(--theme-border);
  transition: all 0.3s ease;
}

.record-item:hover {
  background: var(--theme-bg-glass);
}

.record-item.success {
  border-left: 4px solid var(--theme-success);
}

.record-item.failed {
  border-left: 4px solid var(--theme-error);
}

.record-time {
  min-width: 80px;
  text-align: center;
}

.time-main {
  font-size: 14px;
  font-weight: 600;
  color: var(--theme-text-primary);
}

.time-date {
  font-size: 12px;
  color: var(--theme-text-tertiary);
}

.record-user {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 150px;
}

.user-details {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-size: 14px;
  font-weight: 500;
  color: var(--theme-text-primary);
}

.user-type {
  font-size: 12px;
  color: var(--theme-text-tertiary);
}

.record-details {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.record-action {
  font-size: 14px;
  color: var(--theme-text-primary);
}

.record-location {
  font-size: 12px;
  color: var(--theme-text-secondary);
}

.record-method {
  margin-top: 4px;
}

.record-status {
  min-width: 80px;
}

.record-actions {
  min-width: 60px;
}

/* 权限管理区域 */
.permissions-section {
  background: var(--theme-bg-card);
  backdrop-filter: blur(20px);
  border: 1px solid var(--theme-border);
  border-radius: 16px;
  padding: 24px;
  box-shadow: var(--theme-shadow);
}

.permissions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 20px;
}

.permission-card {
  background: var(--theme-bg-glass);
  border: 1px solid var(--theme-border);
  border-radius: 12px;
  padding: 20px;
  transition: all 0.3s ease;
}

.permission-card:hover {
  background: var(--theme-bg-tertiary);
  border-color: var(--theme-primary);
}

.permission-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
}

.permission-info {
  flex: 1;
}

.permission-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--theme-text-primary);
  margin-bottom: 4px;
}

.permission-description {
  font-size: 14px;
  color: var(--theme-text-secondary);
}

.permission-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.permission-details {
  margin-bottom: 16px;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.detail-label {
  font-size: 12px;
  color: var(--theme-text-tertiary);
  min-width: 80px;
}

.detail-value {
  font-size: 12px;
  color: var(--theme-text-secondary);
}

.auth-methods {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.permission-stats {
  display: flex;
  justify-content: space-between;
  padding-top: 16px;
  border-top: 1px solid var(--theme-border);
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.stat-label {
  font-size: 12px;
  color: var(--theme-text-tertiary);
}

.stat-value {
  font-size: 16px;
  font-weight: 600;
  color: var(--theme-text-primary);
}

/* 对话框样式 */
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .main-content {
    grid-template-columns: 1fr;
  }
  
  .stats-cards {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .access-control {
    padding: 16px;
  }
  
  .header-content {
    flex-direction: column;
    gap: 16px;
    align-items: flex-start;
  }
  
  .stats-cards {
    grid-template-columns: 1fr;
  }
  
  .devices-grid {
    grid-template-columns: 1fr;
  }
  
  .permissions-grid {
    grid-template-columns: 1fr;
  }
  
  .record-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
}
</style>
