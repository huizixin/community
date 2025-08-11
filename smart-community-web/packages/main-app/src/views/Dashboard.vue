<template>
  <div class="dashboard">
    <!-- 欢迎区域 -->
    <div class="welcome-section">
      <el-card class="welcome-card">
        <div class="welcome-content">
          <div class="welcome-text">
            <h2>欢迎回来，{{ userStore.userName }}！</h2>
            <p>今天是 {{ currentDate }}，{{ userTypeText }}端</p>
          </div>
          <div class="welcome-avatar">
            <el-avatar :size="60" :src="avatarUrl">
              {{ userStore.userName?.charAt(0) }}
            </el-avatar>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :xs="12" :sm="6" :md="6" :lg="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon user-icon">
              <el-icon size="24"><User /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">1,234</div>
              <div class="stat-label">总用户数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :xs="12" :sm="6" :md="6" :lg="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon device-icon">
              <el-icon size="24"><Monitor /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">56</div>
              <div class="stat-label">在线设备</div>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :xs="12" :sm="6" :md="6" :lg="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon access-icon">
              <el-icon size="24"><Lock /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">89</div>
              <div class="stat-label">门禁记录</div>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :xs="12" :sm="6" :md="6" :lg="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon alert-icon">
              <el-icon size="24"><Warning /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">3</div>
              <div class="stat-label">待处理告警</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 主要内容区域 -->
    <el-row :gutter="20" class="content-row">
      <!-- 最近活动 -->
      <el-col :xs="24" :sm="12" :md="12" :lg="12">
        <el-card class="activity-card">
          <template #header>
            <div class="card-header">
              <span>最近活动</span>
              <el-button type="text" size="small">查看更多</el-button>
            </div>
          </template>
          
          <el-timeline class="activity-timeline">
            <el-timeline-item
              v-for="activity in recentActivities"
              :key="activity.id"
              :timestamp="activity.timestamp"
              :type="activity.type"
            >
              <div class="activity-item">
                <div class="activity-title">{{ activity.title }}</div>
                <div class="activity-desc">{{ activity.description }}</div>
              </div>
            </el-timeline-item>
          </el-timeline>
        </el-card>
      </el-col>
      
      <!-- 系统状态 -->
      <el-col :xs="24" :sm="12" :md="12" :lg="12">
        <el-card class="status-card">
          <template #header>
            <div class="card-header">
              <span>系统状态</span>
              <el-button type="text" size="small">刷新</el-button>
            </div>
          </template>
          
          <div class="status-list">
            <div
              v-for="service in systemServices"
              :key="service.name"
              class="status-item"
            >
              <div class="service-info">
                <div class="service-name">{{ service.name }}</div>
                <div class="service-desc">{{ service.description }}</div>
              </div>
              <el-tag
                :type="service.status === 'running' ? 'success' : 'danger'"
                size="small"
              >
                {{ service.status === 'running' ? '正常' : '异常' }}
              </el-tag>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 快捷操作 -->
    <el-card class="quick-actions-card">
      <template #header>
        <span>快捷操作</span>
      </template>
      
      <el-row :gutter="16">
        <el-col :xs="12" :sm="8" :md="6" :lg="4" v-for="action in quickActions" :key="action.name">
          <div class="quick-action-item" @click="handleQuickAction(action.path)">
            <div class="action-icon">
              <el-icon size="32" :color="action.color">
                <component :is="action.icon" />
              </el-icon>
            </div>
            <div class="action-name">{{ action.name }}</div>
          </div>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'
import {
  User,
  Monitor,
  Lock,
  Warning,
  House,
  Camera,
  Setting,
  Document,
  Bell,
  DataAnalysis
} from '@element-plus/icons-vue'

const router = useRouter()
const userStore = useUserStore()

const currentDate = ref('')
const avatarUrl = ref('')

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

const recentActivities = ref([
  {
    id: 1,
    title: '用户张三通过门禁',
    description: '1号楼A单元门禁',
    timestamp: '2025-01-15 10:30',
    type: 'success'
  },
  {
    id: 2,
    title: '设备001状态异常',
    description: '监控摄像头离线',
    timestamp: '2025-01-15 10:25',
    type: 'warning'
  },
  {
    id: 3,
    title: '物业费缴纳提醒',
    description: '2025年1月物业费',
    timestamp: '2025-01-15 09:15',
    type: 'info'
  },
  {
    id: 4,
    title: '访客登记',
    description: '李四访问3号楼',
    timestamp: '2025-01-15 08:45',
    type: 'primary'
  }
])

const systemServices = ref([
  {
    name: '用户服务',
    description: '用户认证和管理',
    status: 'running'
  },
  {
    name: '门禁服务',
    description: '门禁控制和记录',
    status: 'running'
  },
  {
    name: '监控服务',
    description: '视频监控系统',
    status: 'running'
  },
  {
    name: '通知服务',
    description: '消息推送服务',
    status: 'running'
  }
])

const quickActions = ref([
  {
    name: '用户管理',
    icon: User,
    color: '#409EFF',
    path: '/users'
  },
  {
    name: '门禁管理',
    icon: Lock,
    color: '#67C23A',
    path: '/access'
  },
  {
    name: '监控系统',
    icon: Camera,
    color: '#E6A23C',
    path: '/monitor'
  },
  {
    name: '物业管理',
    icon: House,
    color: '#F56C6C',
    path: '/property'
  },
  {
    name: '系统设置',
    icon: Setting,
    color: '#909399',
    path: '/settings'
  },
  {
    name: '数据分析',
    icon: DataAnalysis,
    color: '#9C27B0',
    path: '/analytics'
  }
])

const handleQuickAction = (path: string) => {
  router.push(path)
}

onMounted(() => {
  // 设置当前日期
  const now = new Date()
  currentDate.value = now.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  })
})
</script>

<style scoped>
.dashboard {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: calc(100vh - 60px);
}

.welcome-section {
  margin-bottom: 20px;
}

.welcome-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  color: white;
}

.welcome-card :deep(.el-card__body) {
  padding: 24px;
}

.welcome-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.welcome-text h2 {
  margin: 0 0 8px 0;
  font-size: 24px;
  font-weight: 600;
}

.welcome-text p {
  margin: 0;
  opacity: 0.9;
  font-size: 14px;
}

.stats-row {
  margin-bottom: 20px;
}

.stat-card {
  height: 100px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stat-content {
  display: flex;
  align-items: center;
  height: 100%;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
}

.user-icon {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.device-icon {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  color: white;
}

.access-icon {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  color: white;
}

.alert-icon {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
  color: white;
}

.stat-info {
  flex: 1;
}

.stat-number {
  font-size: 28px;
  font-weight: 600;
  color: #2c3e50;
  line-height: 1;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #7f8c8d;
}

.content-row {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.activity-timeline {
  max-height: 300px;
  overflow-y: auto;
}

.activity-item {
  margin-bottom: 8px;
}

.activity-title {
  font-weight: 500;
  color: #2c3e50;
  margin-bottom: 4px;
}

.activity-desc {
  font-size: 12px;
  color: #7f8c8d;
}

.status-list {
  space-y: 16px;
}

.status-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.status-item:last-child {
  border-bottom: none;
}

.service-info {
  flex: 1;
}

.service-name {
  font-weight: 500;
  color: #2c3e50;
  margin-bottom: 4px;
}

.service-desc {
  font-size: 12px;
  color: #7f8c8d;
}

.quick-actions-card {
  margin-bottom: 20px;
}

.quick-action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  background: white;
  border: 1px solid #f0f0f0;
}

.quick-action-item:hover {
  background: #f8f9fa;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.action-icon {
  margin-bottom: 12px;
}

.action-name {
  font-size: 14px;
  color: #2c3e50;
  font-weight: 500;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .dashboard {
    padding: 16px;
  }
  
  .welcome-content {
    flex-direction: column;
    text-align: center;
  }
  
  .welcome-text {
    margin-bottom: 16px;
  }
  
  .stat-number {
    font-size: 24px;
  }
  
  .quick-action-item {
    padding: 16px;
  }
}
</style>