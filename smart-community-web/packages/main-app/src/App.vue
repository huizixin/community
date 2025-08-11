<template>
  <div id="app">
    <router-view />
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useUserStore } from './stores/user'
import { useThemeStore } from './stores/theme'

const userStore = useUserStore()
const themeStore = useThemeStore()

onMounted(() => {
  // 初始化主题系统
  themeStore.initTheme()
  // 初始化用户信息
  userStore.initUserInfo()
})
</script>

<style>
/* CSS变量定义 */
:root {
  /* 默认主题变量 */
  --theme-primary: #00d4ff;
  --theme-secondary: #7c3aed;
  --theme-success: #10b981;
  --theme-warning: #f59e0b;
  --theme-error: #ef4444;
  --theme-info: #06b6d4;
  
  --theme-bg-primary: #0a0a0a;
  --theme-bg-secondary: #1a1a1a;
  --theme-bg-tertiary: #2a2a2a;
  --theme-bg-card: rgba(26, 26, 26, 0.8);
  --theme-bg-glass: rgba(255, 255, 255, 0.05);
  
  --theme-text-primary: #ffffff;
  --theme-text-secondary: #a1a1aa;
  --theme-text-tertiary: #71717a;
  
  --theme-border: rgba(255, 255, 255, 0.1);
  --theme-border-hover: rgba(0, 212, 255, 0.3);
  
  --theme-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
  --theme-shadow-hover: 0 12px 48px rgba(0, 212, 255, 0.2);
  
  --theme-gradient: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  --theme-gradient-hover: linear-gradient(135deg, #00d4ff 0%, #7c3aed 100%);
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body {
  height: 100%;
  width: 100%;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'PingFang SC', 'Microsoft YaHei', sans-serif;
  background: var(--theme-bg-primary);
  color: var(--theme-text-primary);
  transition: all 0.3s ease;
  overflow: hidden;
}

#app {
  height: 100vh;
  width: 100vw;
  background: var(--theme-bg-primary);
  color: var(--theme-text-primary);
  transition: all 0.3s ease;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}

/* 主题类 */
body.theme-dark {
  --el-bg-color: var(--theme-bg-secondary);
  --el-bg-color-page: var(--theme-bg-primary);
  --el-text-color-primary: var(--theme-text-primary);
  --el-text-color-regular: var(--theme-text-secondary);
  --el-border-color: var(--theme-border);
  --el-color-primary: var(--theme-primary);
}

body.theme-light {
  --el-bg-color: #ffffff;
  --el-bg-color-page: #f8fafc;
  --el-text-color-primary: #1e293b;
  --el-text-color-regular: #475569;
  --el-border-color: #e2e8f0;
  --el-color-primary: #2563eb;
}

/* Element Plus 组件样式覆盖 */
.el-card {
  background: var(--theme-bg-card) !important;
  border: 1px solid var(--theme-border) !important;
  backdrop-filter: blur(20px);
  box-shadow: var(--theme-shadow) !important;
}

.el-button {
  backdrop-filter: blur(10px);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
}

.el-button:hover {
  transform: translateY(-2px);
  box-shadow: var(--theme-shadow-hover) !important;
}

.el-input__wrapper {
  background: var(--theme-bg-glass) !important;
  border: 1px solid var(--theme-border) !important;
  backdrop-filter: blur(10px);
}

.el-input__wrapper:hover {
  border-color: var(--theme-border-hover) !important;
}

.el-input__wrapper.is-focus {
  border-color: var(--theme-primary) !important;
  box-shadow: 0 0 0 2px rgba(0, 212, 255, 0.2) !important;
}

.el-dropdown-menu {
  background: var(--theme-bg-card) !important;
  border: 1px solid var(--theme-border) !important;
  backdrop-filter: blur(20px);
  box-shadow: var(--theme-shadow) !important;
}

.el-dropdown-menu__item {
  color: var(--theme-text-primary) !important;
}

.el-dropdown-menu__item:hover {
  background: var(--theme-bg-glass) !important;
  color: var(--theme-primary) !important;
}

.el-breadcrumb__inner {
  color: var(--theme-text-primary) !important;
}

.el-avatar {
  border: 2px solid var(--theme-border);
  box-shadow: var(--theme-shadow);
}

/* 滚动条样式 */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background: var(--theme-bg-tertiary);
  border-radius: 3px;
}

::-webkit-scrollbar-thumb {
  background: var(--theme-border);
  border-radius: 3px;
  transition: background 0.3s ease;
}

::-webkit-scrollbar-thumb:hover {
  background: var(--theme-primary);
}

/* 全局过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-fade-enter-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.slide-fade-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.slide-fade-enter-from,
.slide-fade-leave-to {
  transform: translateX(20px);
  opacity: 0;
}

/* 科幻感光效 */
@keyframes glow {
  0%, 100% { 
    box-shadow: 0 0 5px var(--theme-primary), 0 0 10px var(--theme-primary), 0 0 15px var(--theme-primary);
  }
  50% { 
    box-shadow: 0 0 10px var(--theme-primary), 0 0 20px var(--theme-primary), 0 0 30px var(--theme-primary);
  }
}

.glow-effect {
  animation: glow 2s ease-in-out infinite alternate;
}

/* 响应式设计 */
@media (max-width: 768px) {
  #app {
    font-size: 14px;
  }
}

@media (max-width: 480px) {
  #app {
    font-size: 12px;
  }
}
</style>
