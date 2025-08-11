<template>
  <PageContainer>
    <!-- 欢迎横幅 -->
    <div class="welcome-banner">
      <div class="banner-content">
        <div class="welcome-info">
          <h1 class="welcome-title">
            欢迎回来，<span class="highlight">{{ userStore.userName }}</span>
          </h1>
          <p class="welcome-subtitle">
            {{ currentDateTime }} | {{ userTypeText }}端 | 系统运行正常
          </p>
          <div class="system-status">
            <div class="status-indicator online"></div>
            <span>所有系统在线</span>
          </div>
        </div>
        <div class="welcome-visual">
          <div class="avatar-container">
            <el-avatar :size="80" :src="userStore.userAvatar" class="user-avatar">
              {{ userStore.userName?.charAt(0) }}
            </el-avatar>
            <div class="avatar-ring"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- 核心指标卡片 -->
    <div class="metrics-grid">
      <div 
        v-for="(metric, index) in coreMetrics" 
        :key="metric.key"
        class="metric-card"
        :class="`metric-${index + 1}`"
        @click="handleMetricClick(metric.path)"
      >
        <div class="metric-header">
          <div class="metric-icon" :style="{ background: metric.gradient }">
            <el-icon size="24">
              <component :is="metric.icon" />
            </el-icon>
          </div>
          <div class="metric-trend" :class="metric.trend">
            <el-icon size="16">
              <component :is="metric.trend === 'up' ? TrendCharts : Bottom" />
            </el-icon>
            <span>{{ metric.change }}</span>
          </div>
        </div>
        <div class="metric-content">
          <div class="metric-value">{{ metric.value }}</div>
          <div class="metric-label">{{ metric.label }}</div>
          <div class="metric-description">{{ metric.description }}</div>
        </div>
        <div class="metric-chart">
          <div class="mini-chart" :style="{ background: metric.chartGradient }"></div>
        </div>
      </div>
    </div>

    <!-- 主要功能区域 -->
    <div class="main-sections">
      <!-- 实时监控 -->
      <div class="section-card monitoring-section">
        <div class="section-header">
          <div class="section-title">
            <el-icon size="20"><Camera /></el-icon>
            <span>实时监控</span>
          </div>
          <div class="section-actions">
            <el-button type="primary" size="small" @click="router.push('/monitoring')">
              查看全部
            </el-button>
          </div>
        </div>
        <div class="monitoring-grid">
          <div 
            v-for="camera in monitoringData" 
            :key="camera.id"
            class="camera-preview"
            @click="handleCameraClick(camera)"
          >
            <div class="camera-image">
              <img :src="camera.thumbnail" :alt="camera.name" />
              <div class="camera-overlay">
                <div class="camera-status" :class="camera.status">
                  <div class="status-dot"></div>
                  <span>{{ camera.status === 'online' ? '在线' : '离线' }}</span>
                </div>
              </div>
            </div>
            <div class="camera-info">
              <div class="camera-name">{{ camera.name }}</div>
              <div class="camera-location">{{ camera.location }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 门禁记录 -->
      <div class="section-card access-section">
        <div class="section-header">
          <div class="section-title">
            <el-icon size="20"><Lock /></el-icon>
            <span>最新门禁记录</span>
          </div>
          <div class="section-actions">
            <el-button type="primary" size="small" @click="router.push('/access-control')">
              查看全部
            </el-button>
          </div>
        </div>
        <div class="access-timeline">
          <div 
            v-for="record in accessRecords" 
            :key="record.id"
            class="access-record"
          >
            <div class="record-time">
              <div class="time-dot" :class="record.type"></div>
              <span>{{ record.time }}</span>
            </div>
            <div class="record-content">
              <div class="record-user">
                <el-avatar :size="32" :src="record.avatar">
                  {{ record.userName.charAt(0) }}
                </el-avatar>
                <div class="user-info">
                  <div class="user-name">{{ record.userName }}</div>
                  <div class="user-type">{{ record.userType }}</div>
                </div>
              </div>
              <div class="record-action">
                <span class="action-text">{{ record.action }}</span>
                <span class="location-text">{{ record.location }}</span>
              </div>
              <div class="record-method">
                <el-tag :type="getMethodTagType(record.method)" size="small">
                  {{ record.method }}
                </el-tag>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 系统状态和快捷操作 -->
    <div class="bottom-sections">
      <!-- 系统状态 -->
      <div class="section-card system-status-section">
        <div class="section-header">
          <div class="section-title">
            <el-icon size="20"><Monitor /></el-icon>
            <span>系统状态</span>
          </div>
          <div class="refresh-time">
            最后更新: {{ lastUpdateTime }}
          </div>
        </div>
        <div class="system-services">
          <div 
            v-for="service in systemServices" 
            :key="service.name"
            class="service-item"
          >
            <div class="service-info">
              <div class="service-icon" :class="service.status">
                <el-icon size="16">
                  <component :is="service.icon" />
                </el-icon>
              </div>
              <div class="service-details">
                <div class="service-name">{{ service.name }}</div>
                <div class="service-description">{{ service.description }}</div>
              </div>
            </div>
            <div class="service-metrics">
              <div class="metric-item">
                <span class="metric-label">CPU</span>
                <div class="metric-bar">
                  <div class="metric-fill" :style="{ width: service.cpu + '%' }"></div>
                </div>
                <span class="metric-value">{{ service.cpu }}%</span>
              </div>
              <div class="metric-item">
                <span class="metric-label">内存</span>
                <div class="metric-bar">
                  <div class="metric-fill" :style="{ width: service.memory + '%' }"></div>
                </div>
                <span class="metric-value">{{ service.memory }}%</span>
              </div>
            </div>
            <div class="service-status">
              <el-tag 
                :type="service.status === 'running' ? 'success' : 'danger'" 
                size="small"
              >
                {{ service.status === 'running' ? '运行中' : '异常' }}
              </el-tag>
            </div>
          </div>
        </div>
      </div>

      <!-- 快捷操作 -->
      <div class="section-card quick-actions-section">
        <div class="section-header">
          <div class="section-title">
            <el-icon size="20"><Operation /></el-icon>
            <span>快捷操作</span>
          </div>
        </div>
        <div class="quick-actions-grid">
          <div 
            v-for="action in quickActions" 
            :key="action.name"
            class="quick-action-item"
            @click="handleQuickAction(action.path)"
          >
            <div class="action-icon" :style="{ background: action.gradient }">
              <el-icon size="24">
                <component :is="action.icon" />
              </el-icon>
            </div>
            <div class="action-content">
              <div class="action-name">{{ action.name }}</div>
              <div class="action-description">{{ action.description }}</div>
            </div>
            <div class="action-arrow">
              <el-icon size="16"><ArrowRight /></el-icon>
            </div>
          </div>
        </div>
      </div>
    </div>
  </PageContainer>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import PageContainer from '@/components/PageContainer.vue'
import {
  Camera, Lock, Monitor, Operation, ArrowRight, TrendCharts, Bottom,
  User, House, Setting, DataAnalysis, Bell, Document, VideoCamera,
  Server, Coin, Wifi
} from '@element-plus/icons-vue'

const router = useRouter()
const userStore = useUserStore()

// 响应式数据
const currentDateTime = ref('')
const lastUpdateTime = ref('')
let timeInterval: NodeJS.Timeout

// 计算属性
const userTypeText = computed(() => {
  const typeMap = {
    admin: '总管',
    community: '社区管理',
    property: '物业管理',
    resident: '住户',
    tenant: '租户'
  }
  return typeMap[userStore.userType as keyof typeof typeMap] || '用户'
})

// 核心指标数据
const coreMetrics = ref([
  {
    key: 'users',
    label: '在线用户',
    value: '1,234',
    change: '+12%',
    trend: 'up',
    description: '较昨日增长',
    icon: User,
    gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    chartGradient: 'linear-gradient(90deg, rgba(102, 126, 234, 0.2) 0%, rgba(118, 75, 162, 0.2) 100%)',
    path: '/users'
  },
  {
    key: 'devices',
    label: '在线设备',
    value: '89',
    change: '+5%',
    trend: 'up',
    description: '设备连接正常',
    icon: Monitor,
    gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    chartGradient: 'linear-gradient(90deg, rgba(240, 147, 251, 0.2) 0%, rgba(245, 87, 108, 0.2) 100%)',
    path: '/monitoring'
  },
  {
    key: 'access',
    label: '今日通行',
    value: '2,567',
    change: '+8%',
    trend: 'up',
    description: '门禁记录统计',
    icon: Lock,
    gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    chartGradient: 'linear-gradient(90deg, rgba(79, 172, 254, 0.2) 0%, rgba(0, 242, 254, 0.2) 100%)',
    path: '/access-control'
  },
  {
    key: 'alerts',
    label: '待处理告警',
    value: '3',
    change: '-2',
    trend: 'down',
    description: '系统告警信息',
    icon: Bell,
    gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    chartGradient: 'linear-gradient(90deg, rgba(67, 233, 123, 0.2) 0%, rgba(56, 249, 215, 0.2) 100%)',
    path: '/monitoring'
  }
])

// 监控数据
const monitoringData = ref([
  {
    id: 1,
    name: '大门监控',
    location: '小区主入口',
    status: 'online',
    thumbnail: '/placeholder.svg?height=120&width=160'
  },
  {
    id: 2,
    name: '1号楼监控',
    location: '1号楼大厅',
    status: 'online',
    thumbnail: '/placeholder.svg?height=120&width=160'
  },
  {
    id: 3,
    name: '地下车库',
    location: 'B1层车库',
    status: 'online',
    thumbnail: '/placeholder.svg?height=120&width=160'
  },
  {
    id: 4,
    name: '儿童游乐区',
    location: '中心花园',
    status: 'offline',
    thumbnail: '/placeholder.svg?height=120&width=160'
  }
])

// 门禁记录
const accessRecords = ref([
  {
    id: 1,
    userName: '张三',
    userType: '住户',
    action: '刷卡进入',
    location: '1号楼A单元',
    method: '门禁卡',
    time: '10:30',
    type: 'success',
    avatar: '/placeholder.svg?height=32&width=32'
  },
  {
    id: 2,
    userName: '李四',
    userType: '访客',
    action: '人脸识别',
    location: '小区大门',
    method: '人脸识别',
    time: '10:25',
    type: 'info',
    avatar: '/placeholder.svg?height=32&width=32'
  },
  {
    id: 3,
    userName: '王五',
    userType: '物业',
    action: '指纹开门',
    location: '2号楼B单元',
    method: '指纹识别',
    time: '10:15',
    type: 'warning',
    avatar: '/placeholder.svg?height=32&width=32'
  },
  {
    id: 4,
    userName: '赵六',
    userType: '住户',
    action: '密码开门',
    location: '3号楼C单元',
    method: '密码',
    time: '10:05',
    type: 'success',
    avatar: '/placeholder.svg?height=32&width=32'
  }
])

// 系统服务状态
const systemServices = ref([
  {
    name: '用户认证服务',
    description: '用户登录和权限管理',
    status: 'running',
    cpu: 25,
    memory: 45,
    icon: User
  },
  {
    name: '门禁控制服务',
    description: '门禁设备控制和记录',
    status: 'running',
    cpu: 15,
    memory: 32,
    icon: Lock
  },
  {
    name: '监控管理服务',
    description: '视频监控和录像管理',
    status: 'running',
    cpu: 65,
    memory: 78,
    icon: VideoCamera
  },
  {
    name: '数据存储服务',
    description: '数据库和文件存储',
    status: 'running',
    cpu: 35,
    memory: 55,
    icon: Coin
  }
])

// 快捷操作
const quickActions = ref([
  {
    name: '用户管理',
    description: '管理系统用户和权限',
    icon: User,
    gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    path: '/users'
  },
  {
    name: '门禁设置',
    description: '配置门禁设备和规则',
    icon: Lock,
    gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    path: '/access-control'
  },
  {
    name: '监控中心',
    description: '查看实时监控画面',
    icon: Camera,
    gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    path: '/monitoring'
  },
  {
    name: '物业服务',
    description: '物业管理和服务',
    icon: House,
    gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    path: '/property-management'
  },
  {
    name: '数据分析',
    description: '查看统计和分析报告',
    icon: DataAnalysis,
    gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    path: '/analytics'
  },
  {
    name: '系统设置',
    description: '系统配置和参数设置',
    icon: Setting,
    gradient: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
    path: '/settings'
  }
])

// 方法
const updateTime = () => {
  const now = new Date()
  currentDateTime.value = now.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    weekday: 'long'
  })
  lastUpdateTime.value = now.toLocaleTimeString('zh-CN')
}

const handleMetricClick = (path: string) => {
  router.push(path)
}

const handleCameraClick = (camera: any) => {
  console.log('查看摄像头:', camera.name)
  router.push('/monitoring')
}

const handleQuickAction = (path: string) => {
  router.push(path)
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

// 生命周期
onMounted(() => {
  updateTime()
  timeInterval = setInterval(updateTime, 1000)
})

onUnmounted(() => {
  if (timeInterval) {
    clearInterval(timeInterval)
  }
})
</script>

<style scoped>
/* 欢迎横幅 */
.welcome-banner {
  background: var(--theme-bg-card);
  backdrop-filter: blur(20px);
  border: 1px solid var(--theme-border);
  border-radius: 16px;
  padding: 32px;
  margin-bottom: 24px;
  box-shadow: var(--theme-shadow);
  position: relative;
  overflow: hidden;
}

.welcome-banner::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: var(--theme-gradient);
  opacity: 0.05;
  pointer-events: none;
}

.banner-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: relative;
  z-index: 1;
}

.welcome-title {
  font-size: 32px;
  font-weight: 700;
  color: var(--theme-text-primary);
  margin: 0 0 8px 0;
  line-height: 1.2;
}

.highlight {
  background: var(--theme-gradient);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.welcome-subtitle {
  font-size: 16px;
  color: var(--theme-text-secondary);
  margin: 0 0 16px 0;
}

.system-status {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: var(--theme-success);
}

.status-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--theme-success);
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7); }
  70% { box-shadow: 0 0 0 10px rgba(16, 185, 129, 0); }
  100% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }
}

.welcome-visual {
  display: flex;
  align-items: center;
}

.avatar-container {
  position: relative;
}

.user-avatar {
  border: 3px solid var(--theme-primary);
  box-shadow: var(--theme-shadow-hover);
}

.avatar-ring {
  position: absolute;
  top: -8px;
  left: -8px;
  right: -8px;
  bottom: -8px;
  border: 2px solid var(--theme-primary);
  border-radius: 50%;
  opacity: 0.3;
  animation: rotate 10s linear infinite;
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* 指标卡片网格 */
.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.metric-card {
  background: var(--theme-bg-card);
  backdrop-filter: blur(20px);
  border: 1px solid var(--theme-border);
  border-radius: 16px;
  padding: 24px;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
}

.metric-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--theme-shadow-hover);
  border-color: var(--theme-primary);
}

.metric-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.metric-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  box-shadow: var(--theme-shadow);
}

.metric-trend {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 600;
  padding: 4px 8px;
  border-radius: 8px;
  background: var(--theme-bg-glass);
}

.metric-trend.up {
  color: var(--theme-success);
}

.metric-trend.down {
  color: var(--theme-error);
}

.metric-value {
  font-size: 36px;
  font-weight: 700;
  color: var(--theme-text-primary);
  line-height: 1;
  margin-bottom: 8px;
}

.metric-label {
  font-size: 16px;
  font-weight: 600;
  color: var(--theme-text-primary);
  margin-bottom: 4px;
}

.metric-description {
  font-size: 12px;
  color: var(--theme-text-tertiary);
}

.metric-chart {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 4px;
  border-radius: 0 0 16px 16px;
}

.mini-chart {
  height: 100%;
  width: 100%;
}

/* 主要功能区域 */
.main-sections {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  margin-bottom: 24px;
}

.section-card {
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

/* 监控网格 */
.monitoring-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.camera-preview {
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid var(--theme-border);
}

.camera-preview:hover {
  transform: scale(1.02);
  box-shadow: var(--theme-shadow-hover);
}

.camera-image {
  position: relative;
  height: 120px;
  overflow: hidden;
}

.camera-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.camera-overlay {
  position: absolute;
  top: 8px;
  right: 8px;
}

.camera-status {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  background: rgba(0, 0, 0, 0.7);
  border-radius: 12px;
  font-size: 12px;
  color: white;
}

.camera-status.online .status-dot {
  width: 6px;
  height: 6px;
  background: var(--theme-success);
  border-radius: 50%;
}

.camera-status.offline .status-dot {
  width: 6px;
  height: 6px;
  background: var(--theme-error);
  border-radius: 50%;
}

.camera-info {
  padding: 12px;
  background: var(--theme-bg-tertiary);
}

.camera-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--theme-text-primary);
  margin-bottom: 4px;
}

.camera-location {
  font-size: 12px;
  color: var(--theme-text-tertiary);
}

/* 门禁记录时间线 */
.access-timeline {
  max-height: 400px;
  overflow-y: auto;
}

.access-record {
  display: flex;
  gap: 16px;
  padding: 16px 0;
  border-bottom: 1px solid var(--theme-border);
}

.access-record:last-child {
  border-bottom: none;
}

.record-time {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 80px;
  font-size: 12px;
  color: var(--theme-text-tertiary);
}

.time-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--theme-primary);
}

.time-dot.success {
  background: var(--theme-success);
}

.time-dot.warning {
  background: var(--theme-warning);
}

.time-dot.info {
  background: var(--theme-info);
}

.record-content {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 16px;
}

.record-user {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 120px;
}

.user-info {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-size: 14px;
  font-weight: 500;
  color: var(--theme-text-primary);
  line-height: 1.2;
}

.user-type {
  font-size: 12px;
  color: var(--theme-text-tertiary);
}

.record-action {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.action-text {
  font-size: 14px;
  color: var(--theme-text-primary);
}

.location-text {
  font-size: 12px;
  color: var(--theme-text-tertiary);
}

/* 底部区域 */
.bottom-sections {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 24px;
}

/* 系统状态 */
.refresh-time {
  font-size: 12px;
  color: var(--theme-text-tertiary);
}

.system-services {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.service-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: var(--theme-bg-glass);
  border: 1px solid var(--theme-border);
  border-radius: 12px;
  transition: all 0.3s ease;
}

.service-item:hover {
  background: var(--theme-bg-tertiary);
  border-color: var(--theme-primary);
}

.service-info {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
}

.service-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.service-icon.running {
  background: var(--theme-success);
}

.service-icon.error {
  background: var(--theme-error);
}

.service-details {
  flex: 1;
}

.service-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--theme-text-primary);
  margin-bottom: 4px;
}

.service-description {
  font-size: 12px;
  color: var(--theme-text-tertiary);
}

.service-metrics {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 120px;
}

.metric-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
}

.metric-label {
  min-width: 30px;
  color: var(--theme-text-tertiary);
}

.metric-bar {
  flex: 1;
  height: 4px;
  background: var(--theme-bg-tertiary);
  border-radius: 2px;
  overflow: hidden;
}

.metric-fill {
  height: 100%;
  background: var(--theme-primary);
  border-radius: 2px;
  transition: width 0.3s ease;
}

.metric-value {
  min-width: 35px;
  text-align: right;
  color: var(--theme-text-secondary);
}

.service-status {
  min-width: 80px;
}

/* 快捷操作网格 */
.quick-actions-grid {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.quick-action-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: var(--theme-bg-glass);
  border: 1px solid var(--theme-border);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.quick-action-item:hover {
  background: var(--theme-bg-tertiary);
  border-color: var(--theme-primary);
  transform: translateX(4px);
}

.action-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  box-shadow: var(--theme-shadow);
}

.action-content {
  flex: 1;
}

.action-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--theme-text-primary);
  margin-bottom: 4px;
}

.action-description {
  font-size: 12px;
  color: var(--theme-text-tertiary);
}

.action-arrow {
  color: var(--theme-text-tertiary);
  transition: all 0.3s ease;
}

.quick-action-item:hover .action-arrow {
  color: var(--theme-primary);
  transform: translateX(4px);
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .main-sections {
    grid-template-columns: 1fr;
  }
  
  .bottom-sections {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .banner-content {
    flex-direction: column;
    text-align: center;
    gap: 20px;
  }
  
  .welcome-title {
    font-size: 24px;
  }
  
  .metrics-grid {
    grid-template-columns: 1fr;
  }
  
  .monitoring-grid {
    grid-template-columns: 1fr;
  }
  
  .access-record {
    flex-direction: column;
    gap: 12px;
  }
  
  .record-content {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
}

@media (max-width: 480px) {
  .welcome-title {
    font-size: 20px;
  }
  
  .metric-value {
    font-size: 28px;
  }
  
  .section-card {
    padding: 16px;
  }
}
</style>
