import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export type ThemeMode = 'light' | 'dark'

export const useThemeStore = defineStore('theme', () => {
  // 状态
  const mode = ref<ThemeMode>('dark') // 默认暗色主题
  const sidebarCollapsed = ref(false)
  
  // 计算属性
  const isDark = computed(() => mode.value === 'dark')
  const isLight = computed(() => mode.value === 'light')
  
  // 主题配置
  const themeConfig = computed(() => {
    if (isDark.value) {
      return {
        // 暗色主题 - 科幻风格
        primary: '#00d4ff',
        secondary: '#7c3aed',
        success: '#10b981',
        warning: '#f59e0b',
        error: '#ef4444',
        info: '#06b6d4',
        
        // 背景色
        bgPrimary: '#0a0a0a',
        bgSecondary: '#1a1a1a',
        bgTertiary: '#2a2a2a',
        bgCard: 'rgba(26, 26, 26, 0.8)',
        bgGlass: 'rgba(255, 255, 255, 0.05)',
        
        // 文字色
        textPrimary: '#ffffff',
        textSecondary: '#a1a1aa',
        textTertiary: '#71717a',
        
        // 边框色
        border: 'rgba(255, 255, 255, 0.1)',
        borderHover: 'rgba(0, 212, 255, 0.3)',
        
        // 阴影
        shadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
        shadowHover: '0 12px 48px rgba(0, 212, 255, 0.2)',
        
        // 渐变
        gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        gradientHover: 'linear-gradient(135deg, #00d4ff 0%, #7c3aed 100%)',
      }
    } else {
      return {
        // 亮色主题 - 简洁现代
        primary: '#2563eb',
        secondary: '#7c3aed',
        success: '#059669',
        warning: '#d97706',
        error: '#dc2626',
        info: '#0891b2',
        
        // 背景色
        bgPrimary: '#ffffff',
        bgSecondary: '#f8fafc',
        bgTertiary: '#f1f5f9',
        bgCard: 'rgba(255, 255, 255, 0.9)',
        bgGlass: 'rgba(255, 255, 255, 0.8)',
        
        // 文字色
        textPrimary: '#1e293b',
        textSecondary: '#475569',
        textTertiary: '#64748b',
        
        // 边框色
        border: '#e2e8f0',
        borderHover: 'rgba(37, 99, 235, 0.3)',
        
        // 阴影
        shadow: '0 4px 16px rgba(0, 0, 0, 0.1)',
        shadowHover: '0 8px 32px rgba(37, 99, 235, 0.15)',
        
        // 渐变
        gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        gradientHover: 'linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)',
      }
    }
  })
  
  // 方法
  const toggleTheme = () => {
    mode.value = mode.value === 'dark' ? 'light' : 'dark'
    updateDocumentTheme()
    localStorage.setItem('theme-mode', mode.value)
  }
  
  const setTheme = (newMode: ThemeMode) => {
    mode.value = newMode
    updateDocumentTheme()
    localStorage.setItem('theme-mode', mode.value)
  }
  
  const toggleSidebar = () => {
    sidebarCollapsed.value = !sidebarCollapsed.value
    localStorage.setItem('sidebar-collapsed', String(sidebarCollapsed.value))
  }
  
  const updateDocumentTheme = () => {
    const root = document.documentElement
    const config = themeConfig.value
    
    // 设置CSS变量
    root.style.setProperty('--theme-primary', config.primary)
    root.style.setProperty('--theme-secondary', config.secondary)
    root.style.setProperty('--theme-success', config.success)
    root.style.setProperty('--theme-warning', config.warning)
    root.style.setProperty('--theme-error', config.error)
    root.style.setProperty('--theme-info', config.info)
    
    root.style.setProperty('--theme-bg-primary', config.bgPrimary)
    root.style.setProperty('--theme-bg-secondary', config.bgSecondary)
    root.style.setProperty('--theme-bg-tertiary', config.bgTertiary)
    root.style.setProperty('--theme-bg-card', config.bgCard)
    root.style.setProperty('--theme-bg-glass', config.bgGlass)
    
    root.style.setProperty('--theme-text-primary', config.textPrimary)
    root.style.setProperty('--theme-text-secondary', config.textSecondary)
    root.style.setProperty('--theme-text-tertiary', config.textTertiary)
    
    root.style.setProperty('--theme-border', config.border)
    root.style.setProperty('--theme-border-hover', config.borderHover)
    
    root.style.setProperty('--theme-shadow', config.shadow)
    root.style.setProperty('--theme-shadow-hover', config.shadowHover)
    
    root.style.setProperty('--theme-gradient', config.gradient)
    root.style.setProperty('--theme-gradient-hover', config.gradientHover)
    
    // 设置body类名
    document.body.className = mode.value === 'dark' ? 'theme-dark' : 'theme-light'
  }
  
  const initTheme = () => {
    const savedMode = localStorage.getItem('theme-mode') as ThemeMode
    const savedSidebar = localStorage.getItem('sidebar-collapsed')
    
    if (savedMode && ['light', 'dark'].includes(savedMode)) {
      mode.value = savedMode
    }
    
    if (savedSidebar) {
      sidebarCollapsed.value = savedSidebar === 'true'
    }
    
    updateDocumentTheme()
  }
  
  return {
    // 状态
    mode,
    sidebarCollapsed,
    
    // 计算属性
    isDark,
    isLight,
    themeConfig,
    
    // 方法
    toggleTheme,
    setTheme,
    toggleSidebar,
    initTheme,
    updateDocumentTheme
  }
})