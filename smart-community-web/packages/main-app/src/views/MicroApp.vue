<template>
  <div class="micro-app-container">
    <!-- 微前端应用容器 -->
    <div
      :id="appId"
      class="micro-app-content"
      v-loading="loading"
      element-loading-text="正在加载应用..."
      element-loading-spinner="el-icon-loading"
      element-loading-background="rgba(0, 0, 0, 0.8)"
    >
      <!-- 微前端应用将在这里渲染 -->
    </div>
    
    <!-- 错误状态 -->
    <div v-if="error" class="error-container">
      <el-result
        icon="error"
        title="应用加载失败"
        :sub-title="error"
      >
        <template #extra>
          <el-button type="primary" @click="reload">
            重新加载
          </el-button>
        </template>
      </el-result>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { startApp, destroyApp } from '../wujie'

const route = useRoute()

const loading = ref(true)
const error = ref('')
const appId = ref('')
const microAppInstance = ref<any>(null)

// 微前端应用配置
const microApps = {
  access: {
    name: 'access-app',
    url: 'http://localhost:3003',
    title: '门禁管理系统'
  },
  monitor: {
    name: 'monitor-app', 
    url: 'http://localhost:3004',
    title: '监控管理系统'
  },
  property: {
    name: 'property-app',
    url: 'http://localhost:3005', 
    title: '物业管理系统'
  },
  users: {
    name: 'users-app',
    url: 'http://localhost:3006',
    title: '用户管理系统'
  },
  community: {
    name: 'community-app',
    url: 'http://localhost:3007',
    title: '社区服务系统'
  }
}

// 获取当前应用配置
const getCurrentApp = () => {
  const pathSegments = route.path.split('/')
  const appKey = pathSegments[1] as keyof typeof microApps
  return microApps[appKey]
}

// 启动微前端应用
const startMicroApp = async () => {
  try {
    loading.value = true
    error.value = ''
    
    const appConfig = getCurrentApp()
    if (!appConfig) {
      throw new Error('未找到对应的微前端应用配置')
    }
    
    appId.value = `micro-app-${appConfig.name}`
    
    // 等待DOM更新
    await new Promise(resolve => setTimeout(resolve, 100))
    
    // 启动微前端应用
    microAppInstance.value = await startApp({
      name: appConfig.name,
      url: appConfig.url,
      el: `#${appId.value}`,
      props: {
        // 传递给子应用的数据
        userInfo: {
          // 可以从store获取用户信息
        },
        routePath: route.path
      },
      attrs: {
        // 传递给子应用的属性
      }
    })
    
    loading.value = false
    ElMessage.success(`${appConfig.title}加载成功`)
    
  } catch (err: any) {
    loading.value = false
    error.value = err.message || '应用加载失败'
    ElMessage.error(error.value)
    console.error('微前端应用启动失败:', err)
  }
}

// 销毁微前端应用
const destroyMicroApp = () => {
  if (microAppInstance.value) {
    const appConfig = getCurrentApp()
    if (appConfig) {
      destroyApp(appConfig.name)
    }
    microAppInstance.value = null
  }
}

// 重新加载应用
const reload = () => {
  destroyMicroApp()
  startMicroApp()
}

// 监听路由变化
watch(
  () => route.path,
  () => {
    destroyMicroApp()
    startMicroApp()
  }
)

onMounted(() => {
  startMicroApp()
})

onUnmounted(() => {
  destroyMicroApp()
})
</script>

<style scoped>
.micro-app-container {
  height: 100%;
  width: 100%;
  position: relative;
}

.micro-app-content {
  height: 100%;
  width: 100%;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.error-container {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #ffffff;
  border-radius: 8px;
}

/* 微前端应用样式隔离 */
.micro-app-content :deep(*) {
  box-sizing: border-box;
}

/* 加载状态样式 */
.micro-app-content.is-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .micro-app-container {
    padding: 0;
  }
  
  .micro-app-content {
    border-radius: 0;
    box-shadow: none;
  }
}
</style>