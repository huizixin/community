<template>
  <div class="main-layout" :class="{ 'sidebar-collapsed': themeStore.sidebarCollapsed }">
    <!-- 背景装饰 -->
    <div class="bg-decoration">
      <div class="grid-pattern"></div>
      <div class="glow-effects">
        <div class="glow-circle glow-1"></div>
        <div class="glow-circle glow-2"></div>
        <div class="glow-circle glow-3"></div>
      </div>
    </div>

    <!-- 侧边栏 -->
    <aside class="sidebar" :class="{ collapsed: themeStore.sidebarCollapsed }">
      <div class="sidebar-header">
        <div class="logo-container">
          <div class="logo-icon">
            <el-icon size="32"><House /></el-icon>
          </div>
          <transition name="fade">
            <div v-show="!themeStore.sidebarCollapsed" class="logo-text">
              <h1>智慧社区</h1>
              <p>SMART COMMUNITY</p>
            </div>
          </transition>
        </div>
      </div>

      <nav class="sidebar-nav">
        <div class="nav-section">
          <div v-show="!themeStore.sidebarCollapsed" class="section-title">核心功能</div>
          <ul class="nav-menu">
            <li v-for="item in coreMenuItems" :key="item.path" class="nav-item">
              <router-link 
                :to="item.path" 
                class="nav-link"
                :class="{ active: $route.path === item.path }"
              >
                <div class="nav-icon">
                  <el-icon size="20">
                    <component :is="item.icon" />
                  </el-icon>
                </div>
                <transition name="fade">
                  <span v-show="!themeStore.sidebarCollapsed" class="nav-text">
                    {{ item.title }}
                  </span>
                </transition>
                <div class="nav-indicator"></div>
              </router-link>
            </li>
          </ul>
        </div>

        <div class="nav-section">
          <div v-show="!themeStore.sidebarCollapsed" class="section-title">管理功能</div>
          <ul class="nav-menu">
            <li v-for="item in managementMenuItems" :key="item.path" class="nav-item">
              <router-link 
                :to="item.path" 
                class="nav-link"
                :class="{ active: $route.path === item.path }"
              >
                <div class="nav-icon">
                  <el-icon size="20">
                    <component :is="item.icon" />
                  </el-icon>
                </div>
                <transition name="fade">
                  <span v-show="!themeStore.sidebarCollapsed" class="nav-text">
                    {{ item.title }}
                  </span>
                </transition>
                <div class="nav-indicator"></div>
              </router-link>
            </li>
          </ul>
        </div>

        <div class="nav-section">
          <div v-show="!themeStore.sidebarCollapsed" class="section-title">系统设置</div>
          <ul class="nav-menu">
            <li v-for="item in systemMenuItems" :key="item.path" class="nav-item">
              <router-link 
                :to="item.path" 
                class="nav-link"
                :class="{ active: $route.path === item.path }"
              >
                <div class="nav-icon">
                  <el-icon size="20">
                    <component :is="item.icon" />
                  </el-icon>
                </div>
                <transition name="fade">
                  <span v-show="!themeStore.sidebarCollapsed" class="nav-text">
                    {{ item.title }}
                  </span>
                </transition>
                <div class="nav-indicator"></div>
              </router-link>
            </li>
          </ul>
        </div>
      </nav>

      <!-- 侧边栏底部 -->
      <div class="sidebar-footer">
        <div class="user-info" v-if="!themeStore.sidebarCollapsed">
          <el-avatar :size="40" :src="userStore.userAvatar">
            {{ userStore.userName?.charAt(0) }}
          </el-avatar>
          <div class="user-details">
            <div class="user-name">{{ userStore.userName }}</div>
            <div class="user-role">{{ userTypeText }}</div>
          </div>
        </div>
      </div>
    </aside>

    <!-- 主内容区域 -->
    <main class="main-content">
      <!-- 顶部导航栏 -->
      <header class="top-header">
        <div class="header-left">
          <el-button 
            class="sidebar-toggle" 
            @click="themeStore.toggleSidebar"
            :icon="themeStore.sidebarCollapsed ? Expand : Fold"
            circle
            size="large"
          />
          
          <div class="breadcrumb-container">
            <el-breadcrumb separator="/">
              <el-breadcrumb-item>{{ currentPageTitle }}</el-breadcrumb-item>
            </el-breadcrumb>
          </div>
        </div>

        <div class="header-right">
          <!-- 主题切换 -->
          <el-tooltip :content="themeStore.isDark ? '切换到亮色主题' : '切换到暗色主题'">
            <el-button 
              class="theme-toggle"
              @click="themeStore.toggleTheme"
              :icon="themeStore.isDark ? Sunny : Moon"
              circle
              size="large"
            />
          </el-tooltip>

          <!-- 通知 -->
          <el-badge :value="3" class="notification-badge">
            <el-button :icon="Bell" circle size="large" />
          </el-badge>

          <!-- 用户菜单 -->
          <el-dropdown class="user-dropdown" @command="handleUserCommand">
            <div class="user-avatar-container">
              <el-avatar :size="36" :src="userStore.userAvatar">
                {{ userStore.userName?.charAt(0) }}
              </el-avatar>
              <div class="user-info-header">
                <div class="user-name">{{ userStore.userName }}</div>
                <div class="user-status">在线</div>
              </div>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">
                  <el-icon><User /></el-icon>
                  个人资料
                </el-dropdown-item>
                <el-dropdown-item command="settings">
                  <el-icon><Setting /></el-icon>
                  系统设置
                </el-dropdown-item>
                <el-dropdown-item divided command="logout">
                  <el-icon><SwitchButton /></el-icon>
                  退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </header>

      <!-- 页面内容 -->
      <div class="page-content">
        <router-view v-slot="{ Component }">
          <transition name="page-fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { useThemeStore } from '@/stores/theme'
import {
  House, User, Lock, Camera, OfficeBuilding, Location, Setting, DataAnalysis,
  Expand, Fold, Sunny, Moon, Bell, SwitchButton, Monitor, UserFilled
} from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const themeStore = useThemeStore()

// 菜单项配置
const coreMenuItems = [
  { path: '/dashboard', title: '仪表盘', icon: DataAnalysis },
  { path: '/access-control', title: '门禁管理', icon: Lock },
  { path: '/monitoring', title: '监控管理', icon: Camera },
]

const managementMenuItems = [
  { path: '/property-management', title: '物业管理', icon: OfficeBuilding },
  { path: '/community-management', title: '社区管理', icon: Location },
  { path: '/users', title: '用户管理', icon: UserFilled },
]

const systemMenuItems = [
  { path: '/settings', title: '系统设置', icon: Setting },
]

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

const currentPageTitle = computed(() => {
  const allMenuItems = [...coreMenuItems, ...managementMenuItems, ...systemMenuItems]
  const currentItem = allMenuItems.find(item => item.path === route.path)
  return currentItem?.title || '页面'
})

// 用户操作处理
const handleUserCommand = async (command: string) => {
  switch (command) {
    case 'profile':
      ElMessage.info('个人资料功能开发中...')
      break
    case 'settings':
      router.push('/settings')
      break
    case 'logout':
      try {
        await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        userStore.logoutAction()
        router.push('/login')
      } catch {
        // 用户取消
      }
      break
  }
}
</script>

<style scoped>
.main-layout {
  display: flex;
  height: 100vh;
  width: 100vw;
  background: var(--theme-bg-primary);
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  overflow: hidden;
}

/* 背景装饰 */
.bg-decoration {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  z-index: 0;
}

.grid-pattern {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: 
    linear-gradient(var(--theme-border) 1px, transparent 1px),
    linear-gradient(90deg, var(--theme-border) 1px, transparent 1px);
  background-size: 50px 50px;
  opacity: 0.3;
}

.glow-effects {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}

.glow-circle {
  position: absolute;
  border-radius: 50%;
  filter: blur(100px);
  opacity: 0.1;
  animation: float 6s ease-in-out infinite;
}

.glow-1 {
  width: 300px;
  height: 300px;
  background: var(--theme-primary);
  top: 10%;
  left: 10%;
  animation-delay: 0s;
}

.glow-2 {
  width: 200px;
  height: 200px;
  background: var(--theme-secondary);
  top: 60%;
  right: 20%;
  animation-delay: 2s;
}

.glow-3 {
  width: 250px;
  height: 250px;
  background: var(--theme-info);
  bottom: 20%;
  left: 50%;
  animation-delay: 4s;
}

@keyframes float {
  0%, 100% { transform: translateY(0px) scale(1); }
  50% { transform: translateY(-20px) scale(1.1); }
}

/* 侧边栏 */
.sidebar {
  width: 280px;
  background: var(--theme-bg-card);
  backdrop-filter: blur(20px);
  border-right: 1px solid var(--theme-border);
  display: flex;
  flex-direction: column;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  z-index: 10;
}

.sidebar.collapsed {
  width: 80px;
}

.sidebar-header {
  padding: 24px 20px;
  border-bottom: 1px solid var(--theme-border);
}

.logo-container {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo-icon {
  width: 48px;
  height: 48px;
  background: var(--theme-gradient);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  box-shadow: var(--theme-shadow);
}

.logo-text h1 {
  font-size: 18px;
  font-weight: 600;
  color: var(--theme-text-primary);
  margin: 0;
  line-height: 1.2;
}

.logo-text p {
  font-size: 10px;
  color: var(--theme-text-tertiary);
  margin: 0;
  letter-spacing: 1px;
  text-transform: uppercase;
}

/* 导航菜单 */
.sidebar-nav {
  flex: 1;
  padding: 20px 0;
  overflow-y: auto;
}

.nav-section {
  margin-bottom: 32px;
}

.section-title {
  font-size: 12px;
  color: var(--theme-text-tertiary);
  text-transform: uppercase;
  letter-spacing: 1px;
  padding: 0 20px 12px;
  font-weight: 500;
}

.nav-menu {
  list-style: none;
  padding: 0;
  margin: 0;
}

.nav-item {
  margin-bottom: 4px;
}

.nav-link {
  display: flex;
  align-items: center;
  padding: 12px 20px;
  color: var(--theme-text-secondary);
  text-decoration: none;
  transition: all 0.3s ease;
  position: relative;
  border-radius: 0 25px 25px 0;
  margin-right: 12px;
}

.nav-link:hover {
  background: var(--theme-bg-glass);
  color: var(--theme-primary);
  transform: translateX(4px);
}

.nav-link.active {
  background: var(--theme-gradient);
  color: white;
  box-shadow: var(--theme-shadow-hover);
}

.nav-link.active .nav-indicator {
  opacity: 1;
}

.nav-icon {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
}

.nav-text {
  font-size: 14px;
  font-weight: 500;
  flex: 1;
}

.nav-indicator {
  position: absolute;
  right: -12px;
  top: 50%;
  transform: translateY(-50%);
  width: 4px;
  height: 20px;
  background: var(--theme-primary);
  border-radius: 2px;
  opacity: 0;
  transition: opacity 0.3s ease;
}

/* 侧边栏底部 */
.sidebar-footer {
  padding: 20px;
  border-top: 1px solid var(--theme-border);
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-details {
  flex: 1;
}

.user-name {
  font-size: 14px;
  font-weight: 500;
  color: var(--theme-text-primary);
  line-height: 1.2;
}

.user-role {
  font-size: 12px;
  color: var(--theme-text-tertiary);
}

/* 主内容区域 */
.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  position: relative;
  z-index: 1;
}

/* 顶部导航栏 */
.top-header {
  height: 70px;
  background: var(--theme-bg-card);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid var(--theme-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  position: relative;
  z-index: 5;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.sidebar-toggle {
  background: var(--theme-bg-glass) !important;
  border: 1px solid var(--theme-border) !important;
  color: var(--theme-text-primary) !important;
}

.sidebar-toggle:hover {
  background: var(--theme-primary) !important;
  border-color: var(--theme-primary) !important;
  color: white !important;
}

.breadcrumb-container {
  font-size: 16px;
  font-weight: 500;
  color: var(--theme-text-primary);
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.theme-toggle {
  background: var(--theme-bg-glass) !important;
  border: 1px solid var(--theme-border) !important;
  color: var(--theme-text-primary) !important;
}

.theme-toggle:hover {
  background: var(--theme-primary) !important;
  border-color: var(--theme-primary) !important;
  color: white !important;
}

.notification-badge {
  cursor: pointer;
}

.user-dropdown {
  cursor: pointer;
}

.user-avatar-container {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 8px;
  border-radius: 8px;
  transition: background 0.3s ease;
}

.user-avatar-container:hover {
  background: var(--theme-bg-glass);
}

.user-info-header {
  display: flex;
  flex-direction: column;
}

.user-info-header .user-name {
  font-size: 14px;
  font-weight: 500;
  color: var(--theme-text-primary);
  line-height: 1.2;
}

.user-status {
  font-size: 12px;
  color: var(--theme-success);
}

/* 页面内容 */
.page-content {
  flex: 1;
  height: calc(100vh - 70px);
  overflow-y: auto;
  overflow-x: hidden;
  background: var(--theme-bg-secondary);
  position: relative;
}

/* 过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.page-fade-enter-active,
.page-fade-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.page-fade-enter-from {
  opacity: 0;
  transform: translateY(20px);
}

.page-fade-leave-to {
  opacity: 0;
  transform: translateY(-20px);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .sidebar {
    position: fixed;
    left: 0;
    top: 0;
    bottom: 0;
    z-index: 1000;
    transform: translateX(-100%);
  }
  
  .sidebar-collapsed .sidebar {
    transform: translateX(0);
  }
  
  .main-content {
    margin-left: 0;
  }
  
  .header-left .breadcrumb-container {
    display: none;
  }
}
</style>