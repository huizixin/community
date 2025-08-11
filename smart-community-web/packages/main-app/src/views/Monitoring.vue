<template>
  <div class="monitoring">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-info">
          <h1 class="page-title">监控管理</h1>
          <p class="page-description">智能视频监控系统，全方位保障社区安全</p>
        </div>
        <div class="header-actions">
          <el-button type="primary" :icon="Plus" @click="showAddCameraDialog = true">
            添加摄像头
          </el-button>
          <el-button :icon="VideoCamera" @click="openFullScreenMonitor">
            全屏监控
          </el-button>
          <el-button :icon="Refresh" @click="refreshData">
            刷新
          </el-button>
        </div>
      </div>
    </div>

    <!-- 监控统计 -->
    <div class="stats-cards">
      <div class="stat-card" v-for="stat in monitoringStats" :key="stat.key">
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
      <!-- 左侧：监控画面 -->
      <div class="content-section monitoring-section">
        <div class="section-header">
          <div class="section-title">
            <el-icon size="20"><VideoCamera /></el-icon>
            <span>实时监控</span>
          </div>
          <div class="section-controls">
            <el-select v-model="viewMode" size="small" style="width: 120px">
              <el-option label="4画面" value="4" />
              <el-option label="9画面" value="9" />
              <el-option label="16画面" value="16" />
            </el-select>
            <el-button :icon="FullScreen" size="small" @click="toggleFullscreen">
              全屏
            </el-button>
          </div>
        </div>

        <div class="monitoring-grid" :class="`grid-${viewMode}`">
          <div 
            v-for="camera in displayedCameras" 
            :key="camera.id"
            class="camera-view"
            :class="{ active: selectedCamera?.id === camera.id }"
            @click="selectCamera(camera)"
          >
            <div class="camera-header">
              <div class="camera-info">
                <span class="camera-name">{{ camera.name }}</span>
                <div class="camera-status" :class="camera.status">
                  <div class="status-dot"></div>
                  <span>{{ getStatusText(camera.status) }}</span>
                </div>
              </div>
              <div class="camera-controls">
                <el-button :icon="VideoPlay" circle size="small" @click.stop="playCamera(camera)" />
                <el-button :icon="VideoPause" circle size="small" @click.stop="pauseCamera(camera)" />
                <el-dropdown @command="handleCameraAction">
                  <el-button :icon="MoreFilled" circle size="small" />
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item :command="`record-${camera.id}`">开始录制</el-dropdown-item>
                      <el-dropdown-item :command="`snapshot-${camera.id}`">截图</el-dropdown-item>
                      <el-dropdown-item :command="`ptz-${camera.id}`">云台控制</el-dropdown-item>
                      <el-dropdown-item :command="`settings-${camera.id}`" divided>设置</el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </div>
            </div>
            
            <div class="camera-video">
              <img :src="camera.liveUrl" :alt="camera.name" />
              <div class="video-overlay">
                <div class="recording-indicator" v-if="camera.recording">
                  <div class="recording-dot"></div>
                  <span>录制中</span>
                </div>
                <div class="video-time">{{ currentTime }}</div>
              </div>
            </div>

            <div class="camera-footer">
              <div class="camera-location">{{ camera.location }}</div>
              <div class="camera-resolution">{{ camera.resolution }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧：控制面板 -->
      <div class="content-section control-section">
        <div class="section-header">
          <div class="section-title">
            <el-icon size="20"><Operation /></el-icon>
            <span>控制面板</span>
          </div>
        </div>

        <!-- 摄像头列表 -->
        <div class="camera-list">
          <div class="list-header">
            <span>摄像头列表</span>
            <el-input
              v-model="searchKeyword"
              placeholder="搜索摄像头"
              :prefix-icon="Search"
              size="small"
              style="width: 150px"
            />
          </div>
          
          <div class="camera-items">
            <div 
              v-for="camera in filteredCameras" 
              :key="camera.id"
              class="camera-item"
              :class="{ 
                active: selectedCamera?.id === camera.id,
                offline: camera.status === 'offline'
              }"
              @click="selectCamera(camera)"
            >
              <div class="item-icon">
                <el-icon size="16">
                  <VideoCamera />
                </el-icon>
              </div>
              <div class="item-info">
                <div class="item-name">{{ camera.name }}</div>
                <div class="item-location">{{ camera.location }}</div>
              </div>
              <div class="item-status" :class="camera.status">
                <div class="status-dot"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- 云台控制 -->
        <div class="ptz-control" v-if="selectedCamera && selectedCamera.supportPTZ">
          <div class="control-header">
            <span>云台控制</span>
            <el-button size="small" @click="resetPTZ">复位</el-button>
          </div>
          
          <div class="ptz-pad">
            <div class="ptz-row">
              <el-button :icon="Top" @mousedown="startPTZ('up')" @mouseup="stopPTZ" />
            </div>
            <div class="ptz-row">
              <el-button :icon="Back" @mousedown="startPTZ('left')" @mouseup="stopPTZ" />
              <el-button :icon="Aim" @click="centerPTZ" />
              <el-button :icon="Right" @mousedown="startPTZ('right')" @mouseup="stopPTZ" />
            </div>
            <div class="ptz-row">
              <el-button :icon="Bottom" @mousedown="startPTZ('down')" @mouseup="stopPTZ" />
            </div>
          </div>

          <div class="zoom-control">
            <span>变焦</span>
            <div class="zoom-buttons">
              <el-button :icon="ZoomIn" @mousedown="startZoom('in')" @mouseup="stopZoom" />
              <el-button :icon="ZoomOut" @mousedown="startZoom('out')" @mouseup="stopZoom" />
            </div>
          </div>
        </div>

        <!-- 录制控制 -->
        <div class="recording-control">
          <div class="control-header">
            <span>录制控制</span>
          </div>
          
          <div class="recording-buttons">
            <el-button 
              type="danger" 
              :icon="VideoCamera"
              @click="toggleRecording"
              :disabled="!selectedCamera"
            >
              {{ isRecording ? '停止录制' : '开始录制' }}
            </el-button>
            <el-button 
              :icon="Camera"
              @click="takeSnapshot"
              :disabled="!selectedCamera"
            >
              截图
            </el-button>
          </div>

          <div class="recording-info" v-if="isRecording">
            <div class="recording-time">
              <div class="recording-dot"></div>
              <span>录制时长: {{ recordingTime }}</span>
            </div>
            <div class="recording-size">文件大小: {{ recordingSize }}</div>
          </div>
        </div>

        <!-- 告警信息 -->
        <div class="alerts-panel">
          <div class="panel-header">
            <span>实时告警</span>
            <el-badge :value="alerts.length" :hidden="alerts.length === 0">
              <el-button :icon="Bell" size="small" />
            </el-badge>
          </div>
          
          <div class="alerts-list">
            <div 
              v-for="alert in alerts" 
              :key="alert.id"
              class="alert-item"
              :class="alert.level"
            >
              <div class="alert-icon">
                <el-icon size="16">
                  <component :is="getAlertIcon(alert.type)" />
                </el-icon>
              </div>
              <div class="alert-content">
                <div class="alert-title">{{ alert.title }}</div>
                <div class="alert-time">{{ alert.time }}</div>
              </div>
              <div class="alert-actions">
                <el-button :icon="View" circle size="small" @click="viewAlert(alert)" />
                <el-button :icon="Close" circle size="small" @click="dismissAlert(alert)" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 2D地图监控 -->
    <div class="map-section">
      <div class="section-header">
        <div class="section-title">
          <el-icon size="20"><Location /></el-icon>
          <span>2D地图监控</span>
        </div>
        <div class="map-controls">
          <el-button :icon="ZoomIn" size="small" @click="zoomIn">放大</el-button>
          <el-button :icon="ZoomOut" size="small" @click="zoomOut">缩小</el-button>
          <el-button :icon="Refresh" size="small" @click="resetMap">重置</el-button>
        </div>
      </div>

      <div class="map-container" ref="mapContainer">
        <div class="community-map">
          <!-- 建筑物 -->
          <div class="building" v-for="building in buildings" :key="building.id" :style="building.style">
            <div class="building-label">{{ building.name }}</div>
          </div>
          
          <!-- 摄像头点位 -->
          <div 
            v-for="camera in cameras" 
            :key="`map-${camera.id}`"
            class="camera-point"
            :class="camera.status"
            :style="{ left: camera.x + 'px', top: camera.y + 'px' }"
            @click="selectCameraFromMap(camera)"
          >
            <div class="point-icon">
              <el-icon size="12">
                <VideoCamera />
              </el-icon>
            </div>
            <div class="point-tooltip">
              <div class="tooltip-title">{{ camera.name }}</div>
              <div class="tooltip-status">{{ getStatusText(camera.status) }}</div>
            </div>
          </div>

          <!-- 告警点位 -->
          <div 
            v-for="alert in mapAlerts" 
            :key="`alert-${alert.id}`"
            class="alert-point"
            :class="alert.level"
            :style="{ left: alert.x + 'px', top: alert.y + 'px' }"
          >
            <div class="alert-pulse"></div>
            <div class="alert-icon">
              <el-icon size="10">
                <Warning />
              </el-icon>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 添加摄像头对话框 -->
    <el-dialog
      v-model="showAddCameraDialog"
      title="添加摄像头"
      width="600px"
      :before-close="handleCloseDialog"
    >
      <el-form :model="cameraForm" :rules="cameraRules" ref="cameraFormRef" label-width="100px">
        <el-form-item label="摄像头名称" prop="name">
          <el-input v-model="cameraForm.name" placeholder="请输入摄像头名称" />
        </el-form-item>
        <el-form-item label="安装位置" prop="location">
          <el-input v-model="cameraForm.location" placeholder="请输入安装位置" />
        </el-form-item>
        <el-form-item label="摄像头类型" prop="type">
          <el-select v-model="cameraForm.type" placeholder="请选择摄像头类型" style="width: 100%">
            <el-option label="固定摄像头" value="fixed" />
            <el-option label="云台摄像头" value="ptz" />
            <el-option label="球机" value="dome" />
            <el-option label="枪机" value="bullet" />
          </el-select>
        </el-form-item>
        <el-form-item label="IP地址" prop="ipAddress">
          <el-input v-model="cameraForm.ipAddress" placeholder="请输入摄像头IP地址" />
        </el-form-item>
        <el-form-item label="端口" prop="port">
          <el-input-number v-model="cameraForm.port" :min="1" :max="65535" style="width: 100%" />
        </el-form-item>
        <el-form-item label="分辨率" prop="resolution">
          <el-select v-model="cameraForm.resolution" placeholder="请选择分辨率" style="width: 100%">
            <el-option label="1920x1080" value="1920x1080" />
            <el-option label="1280x720" value="1280x720" />
            <el-option label="2560x1440" value="2560x1440" />
            <el-option label="3840x2160" value="3840x2160" />
          </el-select>
        </el-form-item>
        <el-form-item label="支持云台" prop="supportPTZ">
          <el-switch v-model="cameraForm.supportPTZ" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showAddCameraDialog = false">取消</el-button>
          <el-button type="primary" @click="handleAddCamera">确定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import {
  Plus, VideoCamera, Refresh, FullScreen, VideoPlay, VideoPause, MoreFilled,
  Operation, Search, Top, Bottom, Back, Right, Aim, ZoomIn, ZoomOut,
  Camera, Bell, View, Close, Location, Warning, TrendCharts
} from '@element-plus/icons-vue'

// 响应式数据
const viewMode = ref('9')
const selectedCamera = ref<any>(null)
const searchKeyword = ref('')
const currentTime = ref('')
const isRecording = ref(false)
const recordingTime = ref('00:00:00')
const recordingSize = ref('0 MB')
const showAddCameraDialog = ref(false)
const mapContainer = ref<HTMLElement>()

// 表单引用
const cameraFormRef = ref<FormInstance>()

// 定时器
let timeInterval: NodeJS.Timeout
let recordingInterval: NodeJS.Timeout

// 监控统计数据
const monitoringStats = ref([
  {
    key: 'total_cameras',
    label: '摄像头总数',
    value: '32',
    change: '+2',
    trend: 'up',
    icon: VideoCamera,
    gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  },
  {
    key: 'online_cameras',
    label: '在线摄像头',
    value: '30',
    change: '+1',
    trend: 'up',
    icon: VideoCamera,
    gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
  },
  {
    key: 'recording_cameras',
    label: '录制中',
    value: '8',
    change: '+3',
    trend: 'up',
    icon: VideoCamera,
    gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
  },
  {
    key: 'alerts_today',
    label: '今日告警',
    value: '5',
    change: '-2',
    trend: 'down',
    icon: Warning,
    gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
  }
])

// 摄像头数据
const cameras = ref([
  {
    id: 1,
    name: '大门监控',
    location: '小区主入口',
    status: 'online',
    liveUrl: '/placeholder.svg?height=200&width=300',
    resolution: '1920x1080',
    supportPTZ: true,
    recording: false,
    x: 150,
    y: 100
  },
  {
    id: 2,
    name: '1号楼大厅',
    location: '1号楼大厅',
    status: 'online',
    liveUrl: '/placeholder.svg?height=200&width=300',
    resolution: '1920x1080',
    supportPTZ: false,
    recording: true,
    x: 300,
    y: 200
  },
  {
    id: 3,
    name: '地下车库A区',
    location: 'B1层A区入口',
    status: 'online',
    liveUrl: '/placeholder.svg?height=200&width=300',
    resolution: '1280x720',
    supportPTZ: true,
    recording: false,
    x: 200,
    y: 350
  },
  {
    id: 4,
    name: '儿童游乐区',
    location: '中心花园',
    status: 'offline',
    liveUrl: '/placeholder.svg?height=200&width=300',
    resolution: '1920x1080',
    supportPTZ: false,
    recording: false,
    x: 400,
    y: 250
  },
  {
    id: 5,
    name: '2号楼电梯厅',
    location: '2号楼1层',
    status: 'online',
    liveUrl: '/placeholder.svg?height=200&width=300',
    resolution: '1920x1080',
    supportPTZ: false,
    recording: false,
    x: 500,
    y: 200
  },
  {
    id: 6,
    name: '后门监控',
    location: '小区后门',
    status: 'online',
    liveUrl: '/placeholder.svg?height=200&width=300',
    resolution: '1280x720',
    supportPTZ: true,
    recording: true,
    x: 600,
    y: 300
  },
  {
    id: 7,
    name: '会所入口',
    location: '社区会所',
    status: 'online',
    liveUrl: '/placeholder.svg?height=200&width=300',
    resolution: '1920x1080',
    supportPTZ: false,
    recording: false,
    x: 350,
    y: 150
  },
  {
    id: 8,
    name: '垃圾站监控',
    location: '垃圾收集点',
    status: 'online',
    liveUrl: '/placeholder.svg?height=200&width=300',
    resolution: '1280x720',
    supportPTZ: false,
    recording: false,
    x: 100,
    y: 300
  },
  {
    id: 9,
    name: '3号楼楼道',
    location: '3号楼2层',
    status: 'online',
    liveUrl: '/placeholder.svg?height=200&width=300',
    resolution: '1920x1080',
    supportPTZ: false,
    recording: false,
    x: 450,
    y: 350
  }
])

// 建筑物数据
const buildings = ref([
  {
    id: 1,
    name: '1号楼',
    style: {
      left: '280px',
      top: '180px',
      width: '80px',
      height: '100px'
    }
  },
  {
    id: 2,
    name: '2号楼',
    style: {
      left: '480px',
      top: '180px',
      width: '80px',
      height: '100px'
    }
  },
  {
    id: 3,
    name: '3号楼',
    style: {
      left: '430px',
      top: '330px',
      width: '80px',
      height: '100px'
    }
  },
  {
    id: 4,
    name: '会所',
    style: {
      left: '330px',
      top: '130px',
      width: '60px',
      height: '40px'
    }
  }
])

// 告警数据
const alerts = ref([
  {
    id: 1,
    title: '异常人员检测',
    type: 'person',
    level: 'high',
    time: '2分钟前',
    cameraId: 1
  },
  {
    id: 2,
    title: '车辆违停',
    type: 'vehicle',
    level: 'medium',
    time: '5分钟前',
    cameraId: 3
  },
  {
    id: 3,
    title: '设备离线',
    type: 'device',
    level: 'low',
    time: '10分钟前',
    cameraId: 4
  }
])

// 地图告警点位
const mapAlerts = ref([
  {
    id: 1,
    level: 'high',
    x: 150,
    y: 100
  },
  {
    id: 2,
    level: 'medium',
    x: 200,
    y: 350
  }
])

// 表单数据
const cameraForm = ref({
  name: '',
  location: '',
  type: '',
  ipAddress: '',
  port: 554,
  resolution: '1920x1080',
  supportPTZ: false
})

// 表单验证规则
const cameraRules: FormRules = {
  name: [{ required: true, message: '请输入摄像头名称', trigger: 'blur' }],
  location: [{ required: true, message: '请输入安装位置', trigger: 'blur' }],
  type: [{ required: true, message: '请选择摄像头类型', trigger: 'change' }],
  ipAddress: [
    { required: true, message: '请输入IP地址', trigger: 'blur' },
    { pattern: /^(\d{1,3}\.){3}\d{1,3}$/, message: 'IP地址格式不正确', trigger: 'blur' }
  ]
}

// 计算属性
const displayedCameras = computed(() => {
  const count = parseInt(viewMode.value)
  return cameras.value.slice(0, count)
})

const filteredCameras = computed(() => {
  if (!searchKeyword.value) {
    return cameras.value
  }
  return cameras.value.filter(camera => 
    camera.name.includes(searchKeyword.value) ||
    camera.location.includes(searchKeyword.value)
  )
})

// 方法
const updateTime = () => {
  const now = new Date()
  currentTime.value = now.toLocaleTimeString('zh-CN')
}

const refreshData = () => {
  ElMessage.success('监控数据已刷新')
}

const selectCamera = (camera: any) => {
  selectedCamera.value = camera
  console.log('选择摄像头:', camera.name)
}

const selectCameraFromMap = (camera: any) => {
  selectCamera(camera)
  ElMessage.info(`已选择摄像头: ${camera.name}`)
}

const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    online: '在线',
    offline: '离线',
    error: '故障'
  }
  return statusMap[status] || '未知'
}

const getAlertIcon = (type: string) => {
  const iconMap: Record<string, any> = {
    person: Warning,
    vehicle: Warning,
    device: Warning
  }
  return iconMap[type] || Warning
}

const playCamera = (camera: any) => {
  console.log('播放摄像头:', camera.name)
  ElMessage.success(`开始播放 ${camera.name}`)
}

const pauseCamera = (camera: any) => {
  console.log('暂停摄像头:', camera.name)
  ElMessage.info(`暂停播放 ${camera.name}`)
}

const handleCameraAction = (command: string) => {
  const [action, cameraId] = command.split('-')
  console.log('摄像头操作:', action, cameraId)
  
  switch (action) {
    case 'record':
      ElMessage.success('开始录制')
      break
    case 'snapshot':
      ElMessage.success('截图成功')
      break
    case 'ptz':
      ElMessage.info('云台控制功能开发中...')
      break
    case 'settings':
      ElMessage.info('摄像头设置功能开发中...')
      break
  }
}

const toggleFullscreen = () => {
  if (document.fullscreenElement) {
    document.exitFullscreen()
  } else {
    document.documentElement.requestFullscreen()
  }
}

const openFullScreenMonitor = () => {
  ElMessage.info('全屏监控功能开发中...')
}

// 云台控制
const startPTZ = (direction: string) => {
  console.log('开始云台控制:', direction)
}

const stopPTZ = () => {
  console.log('停止云台控制')
}

const centerPTZ = () => {
  console.log('云台居中')
  ElMessage.success('云台已居中')
}

const resetPTZ = () => {
  console.log('云台复位')
  ElMessage.success('云台已复位')
}

const startZoom = (direction: string) => {
  console.log('开始变焦:', direction)
}

const stopZoom = () => {
  console.log('停止变焦')
}

// 录制控制
const toggleRecording = () => {
  if (!selectedCamera.value) return
  
  isRecording.value = !isRecording.value
  
  if (isRecording.value) {
    ElMessage.success('开始录制')
    startRecordingTimer()
  } else {
    ElMessage.info('停止录制')
    stopRecordingTimer()
  }
}

const takeSnapshot = () => {
  if (!selectedCamera.value) return
  
  ElMessage.success('截图成功')
  console.log('截图:', selectedCamera.value.name)
}

const startRecordingTimer = () => {
  let seconds = 0
  recordingInterval = setInterval(() => {
    seconds++
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    recordingTime.value = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
    recordingSize.value = `${(seconds * 0.5).toFixed(1)} MB`
  }, 1000)
}

const stopRecordingTimer = () => {
  if (recordingInterval) {
    clearInterval(recordingInterval)
    recordingTime.value = '00:00:00'
    recordingSize.value = '0 MB'
  }
}

// 告警处理
const viewAlert = (alert: any) => {
  console.log('查看告警:', alert.title)
  ElMessage.info('告警详情功能开发中...')
}

const dismissAlert = (alert: any) => {
  const index = alerts.value.findIndex(a => a.id === alert.id)
  if (index > -1) {
    alerts.value.splice(index, 1)
    ElMessage.success('告警已处理')
  }
}

// 地图控制
const zoomIn = () => {
  console.log('地图放大')
  ElMessage.info('地图放大功能开发中...')
}

const zoomOut = () => {
  console.log('地图缩小')
  ElMessage.info('地图缩小功能开发中...')
}

const resetMap = () => {
  console.log('重置地图')
  ElMessage.success('地图已重置')
}

const handleCloseDialog = (done: () => void) => {
  done()
}

const handleAddCamera = async () => {
  if (!cameraFormRef.value) return
  
  try {
    await cameraFormRef.value.validate()
    console.log('添加摄像头:', cameraForm.value)
    ElMessage.success('摄像头添加成功')
    showAddCameraDialog.value = false
    
    // 重置表单
    cameraForm.value = {
      name: '',
      location: '',
      type: '',
      ipAddress: '',
      port: 554,
      resolution: '1920x1080',
      supportPTZ: false
    }
  } catch (error) {
    console.error('表单验证失败:', error)
  }
}

// 生命周期
onMounted(() => {
  updateTime()
  timeInterval = setInterval(updateTime, 1000)
  
  // 默认选择第一个摄像头
  if (cameras.value.length > 0) {
    selectedCamera.value = cameras.value[0]
  }
})

onUnmounted(() => {
  if (timeInterval) {
    clearInterval(timeInterval)
  }
  if (recordingInterval) {
    clearInterval(recordingInterval)
  }
})
</script>

<style scoped>
.monitoring {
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
  grid-template-columns: 2fr 1fr;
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

.section-controls {
  display: flex;
  align-items: center;
  gap: 12px;
}

/* 监控网格 */
.monitoring-grid {
  display: grid;
  gap: 16px;
  height: 600px;
}

.monitoring-grid.grid-4 {
  grid-template-columns: repeat(2, 1fr);
  grid-template-rows: repeat(2, 1fr);
}

.monitoring-grid.grid-9 {
  grid-template-columns: repeat(3, 1fr);
  grid-template-rows: repeat(3, 1fr);
}

.monitoring-grid.grid-16 {
  grid-template-columns: repeat(4, 1fr);
  grid-template-rows: repeat(4, 1fr);
}

.camera-view {
  background: var(--theme-bg-tertiary);
  border: 2px solid var(--theme-border);
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
}

.camera-view:hover {
  border-color: var(--theme-primary);
  box-shadow: var(--theme-shadow-hover);
}

.camera-view.active {
  border-color: var(--theme-primary);
  box-shadow: 0 0 0 2px rgba(0, 212, 255, 0.2);
}

.camera-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background: var(--theme-bg-glass);
  border-bottom: 1px solid var(--theme-border);
}

.camera-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.camera-name {
  font-size: 12px;
  font-weight: 600;
  color: var(--theme-text-primary);
}

.camera-status {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 10px;
}

.camera-status.online {
  color: var(--theme-success);
}

.camera-status.offline {
  color: var(--theme-error);
}

.status-dot {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: currentColor;
}

.camera-controls {
  display: flex;
  gap: 4px;
}

.camera-video {
  flex: 1;
  position: relative;
  background: #000;
}

.camera-video img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.video-overlay {
  position: absolute;
  top: 8px;
  right: 8px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: flex-end;
}

.recording-indicator {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  background: rgba(239, 68, 68, 0.9);
  border-radius: 12px;
  font-size: 10px;
  color: white;
}

.recording-dot {
  width: 6px;
  height: 6px;
  background: white;
  border-radius: 50%;
  animation: pulse 1s infinite;
}

.video-time {
  padding: 4px 8px;
  background: rgba(0, 0, 0, 0.7);
  border-radius: 8px;
  font-size: 10px;
  color: white;
  font-family: monospace;
}

.camera-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background: var(--theme-bg-glass);
  border-top: 1px solid var(--theme-border);
}

.camera-location {
  font-size: 10px;
  color: var(--theme-text-tertiary);
}

.camera-resolution {
  font-size: 10px;
  color: var(--theme-text-secondary);
  font-family: monospace;
}

/* 控制面板 */
.control-section {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* 摄像头列表 */
.camera-list {
  background: var(--theme-bg-glass);
  border: 1px solid var(--theme-border);
  border-radius: 12px;
  padding: 16px;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  font-size: 14px;
  font-weight: 600;
  color: var(--theme-text-primary);
}

.camera-items {
  max-height: 200px;
  overflow-y: auto;
}

.camera-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.camera-item:hover {
  background: var(--theme-bg-tertiary);
}

.camera-item.active {
  background: var(--theme-primary);
  color: white;
}

.camera-item.offline {
  opacity: 0.5;
}

.item-icon {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--theme-bg-secondary);
  border-radius: 6px;
}

.camera-item.active .item-icon {
  background: rgba(255, 255, 255, 0.2);
}

.item-info {
  flex: 1;
}

.item-name {
  font-size: 12px;
  font-weight: 500;
  margin-bottom: 2px;
}

.item-location {
  font-size: 10px;
  opacity: 0.8;
}

.item-status {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.item-status.online {
  background: var(--theme-success);
}

.item-status.offline {
  background: var(--theme-error);
}

/* 云台控制 */
.ptz-control {
  background: var(--theme-bg-glass);
  border: 1px solid var(--theme-border);
  border-radius: 12px;
  padding: 16px;
}

.control-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  font-size: 14px;
  font-weight: 600;
  color: var(--theme-text-primary);
}

.ptz-pad {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
}

.ptz-row {
  display: flex;
  gap: 8px;
}

.zoom-control {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  color: var(--theme-text-secondary);
}

.zoom-buttons {
  display: flex;
  gap: 8px;
}

/* 录制控制 */
.recording-control {
  background: var(--theme-bg-glass);
  border: 1px solid var(--theme-border);
  border-radius: 12px;
  padding: 16px;
}

.recording-buttons {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.recording-info {
  padding: 12px;
  background: var(--theme-bg-secondary);
  border-radius: 8px;
}

.recording-time {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--theme-text-primary);
  margin-bottom: 4px;
}

.recording-size {
  font-size: 12px;
  color: var(--theme-text-secondary);
}

/* 告警面板 */
.alerts-panel {
  background: var(--theme-bg-glass);
  border: 1px solid var(--theme-border);
  border-radius: 12px;
  padding: 16px;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  font-size: 14px;
  font-weight: 600;
  color: var(--theme-text-primary);
}

.alerts-list {
  max-height: 200px;
  overflow-y: auto;
}

.alert-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 8px;
  margin-bottom: 8px;
  border-left: 4px solid transparent;
}

.alert-item.high {
  background: rgba(239, 68, 68, 0.1);
  border-left-color: var(--theme-error);
}

.alert-item.medium {
  background: rgba(245, 158, 11, 0.1);
  border-left-color: var(--theme-warning);
}

.alert-item.low {
  background: rgba(59, 130, 246, 0.1);
  border-left-color: var(--theme-info);
}

.alert-icon {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
}

.alert-item.high .alert-icon {
  background: var(--theme-error);
  color: white;
}

.alert-item.medium .alert-icon {
  background: var(--theme-warning);
  color: white;
}

.alert-item.low .alert-icon {
  background: var(--theme-info);
  color: white;
}

.alert-content {
  flex: 1;
}

.alert-title {
  font-size: 12px;
  font-weight: 500;
  color: var(--theme-text-primary);
  margin-bottom: 2px;
}

.alert-time {
  font-size: 10px;
  color: var(--theme-text-tertiary);
}

.alert-actions {
  display: flex;
  gap: 4px;
}

/* 2D地图 */
.map-section {
  background: var(--theme-bg-card);
  backdrop-filter: blur(20px);
  border: 1px solid var(--theme-border);
  border-radius: 16px;
  padding: 24px;
  box-shadow: var(--theme-shadow);
}

.map-controls {
  display: flex;
  gap: 8px;
}

.map-container {
  height: 400px;
  background: var(--theme-bg-tertiary);
  border: 1px solid var(--theme-border);
  border-radius: 12px;
  overflow: hidden;
  position: relative;
}

.community-map {
  width: 800px;
  height: 600px;
  background: linear-gradient(45deg, var(--theme-bg-secondary) 25%, transparent 25%),
              linear-gradient(-45deg, var(--theme-bg-secondary) 25%, transparent 25%),
              linear-gradient(45deg, transparent 75%, var(--theme-bg-secondary) 75%),
              linear-gradient(-45deg, transparent 75%, var(--theme-bg-secondary) 75%);
  background-size: 20px 20px;
  background-position: 0 0, 0 10px, 10px -10px, -10px 0px;
  position: relative;
  transform-origin: top left;
  transform: scale(0.5);
}

.building {
  position: absolute;
  background: var(--theme-bg-card);
  border: 2px solid var(--theme-border);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--theme-shadow);
}

.building-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--theme-text-primary);
  text-align: center;
}

.camera-point {
  position: absolute;
  width: 24px;
  height: 24px;
  cursor: pointer;
  z-index: 10;
}

.camera-point.online .point-icon {
  background: var(--theme-success);
}

.camera-point.offline .point-icon {
  background: var(--theme-error);
}

.point-icon {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  box-shadow: var(--theme-shadow);
  transition: all 0.3s ease;
}

.camera-point:hover .point-icon {
  transform: scale(1.2);
}

.point-tooltip {
  position: absolute;
  top: -40px;
  left: 50%;
  transform: translateX(-50%);
  background: var(--theme-bg-card);
  border: 1px solid var(--theme-border);
  border-radius: 8px;
  padding: 8px;
  font-size: 10px;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.3s ease;
  box-shadow: var(--theme-shadow);
}

.camera-point:hover .point-tooltip {
  opacity: 1;
}

.tooltip-title {
  font-weight: 600;
  color: var(--theme-text-primary);
  margin-bottom: 2px;
}

.tooltip-status {
  color: var(--theme-text-secondary);
}

.alert-point {
  position: absolute;
  width: 20px;
  height: 20px;
  z-index: 15;
}

.alert-pulse {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  border-radius: 50%;
  animation: alertPulse 2s infinite;
}

.alert-point.high .alert-pulse {
  background: var(--theme-error);
}

.alert-point.medium .alert-pulse {
  background: var(--theme-warning);
}

.alert-icon {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 12px;
  height: 12px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  z-index: 1;
}

.alert-point.high .alert-icon {
  background: var(--theme-error);
}

.alert-point.medium .alert-icon {
  background: var(--theme-warning);
}

@keyframes alertPulse {
  0% {
    transform: scale(0.8);
    opacity: 1;
  }
  100% {
    transform: scale(2);
    opacity: 0;
  }
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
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
  .monitoring {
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
  
  .monitoring-grid.grid-9 {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .monitoring-grid.grid-16 {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .control-section {
    order: -1;
  }
}
</style>
