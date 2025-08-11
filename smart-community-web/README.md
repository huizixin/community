# 智慧社区管理系统 - PC端应用

## 项目概述

智慧社区管理系统PC端应用，采用Vue3 + TypeScript + 微前端架构开发，提供完整的社区管理功能。

## 技术栈

- **前端框架**: Vue 3.x + Composition API
- **构建工具**: Vite 4.x
- **开发语言**: TypeScript 5.x
- **UI框架**: Element Plus / Ant Design Vue
- **状态管理**: Pinia
- **路由管理**: Vue Router 4.x
- **微前端**: qiankun / Module Federation
- **CSS预处理**: Sass/SCSS
- **代码规范**: ESLint + Prettier

## 项目结构 (Monorepo + wujie)

```
smart-community-web/
├── packages/                     # Monorepo工作空间
│   ├── main-app/                # 主应用 (wujie主框架)
│   │   ├── src/
│   │   │   ├── main.ts          # 应用入口
│   │   │   ├── App.vue          # 根组件
│   │   │   ├── components/      # 公共组件
│   │   │   ├── layouts/         # 布局组件
│   │   │   ├── router/          # 路由配置
│   │   │   ├── stores/          # 状态管理
│   │   │   ├── wujie/           # wujie配置
│   │   │   │   ├── index.ts     # wujie初始化
│   │   │   │   ├── apps.ts      # 子应用配置
│   │   │   │   └── lifecycle.ts # 生命周期钩子
│   │   │   ├── utils/           # 工具函数
│   │   │   ├── api/             # API接口
│   │   │   ├── types/           # 类型定义
│   │   │   └── assets/          # 静态资源
│   │   ├── public/              # 公共资源
│   │   ├── package.json         # 依赖配置
│   │   └── vite.config.ts       # 构建配置
│   ├── access-app/              # 门禁管理应用 (wujie子应用)
│   │   ├── src/
│   │   │   ├── main.ts          # 子应用入口
│   │   │   ├── App.vue          # 根组件
│   │   │   ├── views/           # 页面组件
│   │   │   │   ├── AccessControl.vue
│   │   │   │   ├── DeviceManage.vue
│   │   │   │   ├── PermissionManage.vue
│   │   │   │   └── AccessRecord.vue
│   │   │   ├── components/      # 业务组件
│   │   │   ├── api/             # API接口
│   │   │   └── types/           # 类型定义
│   │   ├── package.json
│   │   └── vite.config.ts       # 子应用构建配置
│   ├── surveillance-app/        # 监控管理应用 (wujie子应用)
│   │   ├── src/
│   │   │   ├── main.ts
│   │   │   ├── App.vue
│   │   │   ├── views/
│   │   │   │   ├── SurveillanceCenter.vue
│   │   │   │   ├── CameraManage.vue
│   │   │   │   ├── VideoPlayback.vue
│   │   │   │   └── AlarmManage.vue
│   │   │   ├── components/
│   │   │   ├── api/
│   │   │   └── types/
│   │   ├── package.json
│   │   └── vite.config.ts
│   ├── property-app/            # 物业管理应用 (wujie子应用)
│   │   ├── src/
│   │   │   ├── main.ts
│   │   │   ├── App.vue
│   │   │   ├── views/
│   │   │   │   ├── WorkOrder.vue
│   │   │   │   ├── VisitorManage.vue
│   │   │   │   ├── FinanceManage.vue
│   │   │   │   └── NoticeManage.vue
│   │   │   ├── components/
│   │   │   ├── api/
│   │   │   └── types/
│   │   ├── package.json
│   │   └── vite.config.ts
│   ├── community-app/           # 社区服务应用 (wujie子应用)
│   │   ├── src/
│   │   │   ├── main.ts
│   │   │   ├── App.vue
│   │   │   ├── views/
│   │   │   │   ├── Demographics.vue
│   │   │   │   ├── CommunityService.vue
│   │   │   │   ├── ActivityManage.vue
│   │   │   │   └── DataAnalysis.vue
│   │   │   ├── components/
│   │   │   ├── api/
│   │   │   └── types/
│   │   ├── package.json
│   │   └── vite.config.ts
│   └── shared/                  # 共享包
│       ├── components/          # 公共组件
│       │   ├── BaseTable/       # 表格组件
│       │   ├── BaseForm/        # 表单组件
│       │   ├── BaseChart/       # 图表组件
│       │   └── BaseModal/       # 弹窗组件
│       ├── utils/               # 工具函数
│       │   ├── request.ts       # 请求封装
│       │   ├── auth.ts          # 认证工具
│       │   ├── storage.ts       # 存储工具
│       │   └── common.ts        # 通用工具
│       ├── types/               # 类型定义
│       │   ├── api.ts           # API类型
│       │   ├── user.ts          # 用户类型
│       │   └── common.ts        # 通用类型
│       ├── constants/           # 常量定义
│       ├── styles/              # 公共样式
│       └── package.json         # 共享包配置
├── docs/                        # 文档
│   ├── development.md           # 开发文档
│   ├── deployment.md            # 部署文档
│   └── api.md                   # API文档
├── scripts/                     # 脚本文件
│   ├── build.sh                 # 构建脚本
│   ├── deploy.sh                # 部署脚本
│   └── dev.sh                   # 开发脚本
├── docker/                      # Docker配置
│   ├── Dockerfile               # 镜像构建
│   ├── docker-compose.yml       # 容器编排
│   └── nginx.conf               # Nginx配置
├── package.json                 # 根package.json
├── pnpm-workspace.yaml          # pnpm工作空间配置
└── README.md                    # 项目说明
```

## 微前端架构 (基于wujie + Monorepo)

### 应用拆分策略
```
┌─────────────────────────────────────────────────────────┐
│                      主应用 (main-app)                   │
│  ┌─────────────────────────────────────────────────────┐ │
│  │              导航栏 + 侧边栏 + 权限管理              │ │
│  └─────────────────────────────────────────────────────┘ │
│  ┌─────────────────────────────────────────────────────┐ │
│  │                 wujie子应用容器                      │ │
│  │ ┌─────────┬─────────┬─────────┬─────────────────┐   │ │
│  │ │门禁应用  │监控应用  │物业应用  │    社区应用      │   │ │
│  │ │         │         │         │                 │   │ │
│  │ │access   │surveil  │property │   community     │   │ │
│  │ │-app     │-lance   │-app     │   -app          │   │ │
│  │ │         │-app     │         │                 │   │ │
│  │ └─────────┴─────────┴─────────┴─────────────────┘   │ │
│  └─────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

### Monorepo工作空间
```
smart-community-web/
├── packages/                    # 工作空间包
│   ├── main-app/               # 主应用
│   ├── access-app/             # 门禁管理应用
│   ├── surveillance-app/       # 监控管理应用
│   ├── property-app/           # 物业管理应用
│   ├── community-app/          # 社区服务应用
│   └── shared/                 # 共享包
├── pnpm-workspace.yaml         # pnpm工作空间配置
└── package.json                # 根package.json
```

### 应用通信 (wujie)
- **全局状态**: 通过主应用的Pinia store
- **事件通信**: wujie提供的$wujie.bus事件总线
- **路由跳转**: wujie路由同步机制
- **数据共享**: 共享API和工具函数
- **样式隔离**: wujie自动样式隔离
- **JS沙箱**: wujie提供的JS沙箱环境

## 核心功能模块

### 1. 主应用 (main-app)
- 用户认证和权限管理
- 全局导航和布局
- 子应用加载和管理
- 公共组件和工具

### 2. 门禁管理应用 (access-app)
- 门禁设备管理
- 权限分配和控制
- 通行记录查询
- 授权码管理

### 3. 监控管理应用 (surveillance-app)
- 实时监控画面
- 2D地图集成
- 录像回放功能
- 告警事件处理

### 4. 物业管理应用 (property-app)
- 维修工单管理
- 访客登记管理
- 财务收支管理
- 通知公告发布

### 5. 社区服务应用 (community-app)
- 人口统计分析
- 社区服务管理
- 活动组织管理
- 数据可视化

## 开发环境搭建

### 1. 环境要求
```bash
# Node.js版本
Node.js 18.x LTS

# 包管理器
pnpm 8.x (推荐)
# 或 npm 9.x
# 或 yarn 3.x
```

### 2. 安装依赖
```bash
# 安装根依赖
pnpm install

# 安装所有子应用依赖
pnpm install -r
```

### 3. 启动开发服务器
```bash
# 启动所有应用
pnpm dev

# 启动主应用
pnpm dev:main

# 启动特定子应用
pnpm dev:access
pnpm dev:surveillance
pnpm dev:property
pnpm dev:community
```

## 主要依赖包

### 核心依赖
```json
{
  "dependencies": {
    "vue": "^3.3.8",
    "vue-router": "^4.2.5",
    "pinia": "^2.1.7",
    "@vueuse/core": "^10.5.0",
    "element-plus": "^2.4.4",
    "axios": "^1.6.2",
    "dayjs": "^1.11.10",
    "lodash-es": "^4.17.21"
  },
  "devDependencies": {
    "@vitejs/plugin-vue": "^4.5.0",
    "typescript": "^5.2.2",
    "vite": "^5.0.0",
    "eslint": "^8.54.0",
    "prettier": "^3.1.0",
    "@types/node": "^20.9.0"
  }
}
```

### 微前端依赖
```json
{
  "dependencies": {
    "wujie": "^1.0.17"
  }
}
```

## 开发规范

### 代码规范
```javascript
// ESLint配置
module.exports = {
  extends: [
    '@vue/eslint-config-typescript',
    '@vue/eslint-config-prettier'
  ],
  rules: {
    'vue/multi-word-component-names': 'off',
    '@typescript-eslint/no-unused-vars': 'error'
  }
}
```

### 命名规范
- **组件命名**: PascalCase (UserProfile.vue)
- **文件命名**: kebab-case (user-profile.ts)
- **变量命名**: camelCase (userName)
- **常量命名**: UPPER_SNAKE_CASE (API_BASE_URL)

### 目录规范
- **页面组件**: views/
- **业务组件**: components/
- **公共组件**: shared/components/
- **工具函数**: utils/
- **API接口**: api/
- **类型定义**: types/

## 状态管理

### Pinia Store结构
```typescript
// stores/user.ts
export const useUserStore = defineStore('user', () => {
  const userInfo = ref<UserInfo | null>(null)
  const permissions = ref<string[]>([])
  
  const login = async (credentials: LoginCredentials) => {
    // 登录逻辑
  }
  
  const logout = () => {
    // 登出逻辑
  }
  
  return {
    userInfo,
    permissions,
    login,
    logout
  }
})
```

### 全局状态
- **用户信息**: 登录状态、用户信息、权限列表
- **应用配置**: 主题设置、语言设置、布局配置
- **业务数据**: 当前选中的社区、设备状态等

## 路由管理

### 路由配置
```typescript
// router/index.ts
const routes = [
  {
    path: '/',
    component: Layout,
    children: [
      {
        path: 'dashboard',
        component: () => import('@/views/Dashboard.vue'),
        meta: { title: '总控台', requiresAuth: true }
      },
      {
        path: 'access/*',
        component: () => import('@/views/MicroApp.vue'),
        meta: { microApp: 'access-app' }
      }
    ]
  }
]
```

### 路由守卫
- **认证守卫**: 检查用户登录状态
- **权限守卫**: 检查页面访问权限
- **标题守卫**: 动态设置页面标题

## API管理

### 请求封装
```typescript
// utils/request.ts
import axios from 'axios'

const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10000
})

// 请求拦截器
request.interceptors.request.use(
  config => {
    const token = getToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  error => Promise.reject(error)
)

// 响应拦截器
request.interceptors.response.use(
  response => response.data,
  error => {
    // 错误处理
    return Promise.reject(error)
  }
)
```

### API接口定义
```typescript
// api/user.ts
export interface LoginParams {
  username: string
  password: string
}

export interface UserInfo {
  id: number
  username: string
  email: string
  roles: string[]
}

export const userApi = {
  login: (params: LoginParams) => 
    request.post<UserInfo>('/auth/login', params),
  
  getUserInfo: () => 
    request.get<UserInfo>('/user/info'),
  
  logout: () => 
    request.post('/auth/logout')
}
```

## 组件开发

### 组件规范
```vue
<!-- components/BaseTable.vue -->
<template>
  <div class="base-table">
    <el-table
      :data="data"
      :loading="loading"
      v-bind="$attrs"
    >
      <slot />
    </el-table>
  </div>
</template>

<script setup lang="ts">
interface Props {
  data: any[]
  loading?: boolean
}

defineProps<Props>()
defineOptions({
  name: 'BaseTable',
  inheritAttrs: false
})
</script>
```

### 组件文档
- 使用JSDoc注释
- 提供使用示例
- 说明Props和Events
- 包含类型定义

## 样式管理

### CSS架构
```scss
// styles/index.scss
@import './variables.scss';
@import './mixins.scss';
@import './base.scss';
@import './components.scss';
@import './utilities.scss';
```

### 样式变量
```scss
// styles/variables.scss
:root {
  // 主色调
  --color-primary: #3b82f6;
  --color-success: #10b981;
  --color-warning: #f59e0b;
  --color-danger: #ef4444;
  
  // 字体大小
  --font-size-xs: 12px;
  --font-size-sm: 14px;
  --font-size-base: 16px;
  --font-size-lg: 18px;
  
  // 间距
  --spacing-xs: 4px;
  --spacing-sm: 8px;
  --spacing-md: 16px;
  --spacing-lg: 24px;
  --spacing-xl: 32px;
}
```

## 构建和部署

### 构建配置
```typescript
// vite.config.ts
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
      '@shared': resolve(__dirname, '../shared')
    }
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['vue', 'vue-router', 'pinia'],
          element: ['element-plus']
        }
      }
    }
  }
})
```

### 构建命令
```bash
# 开发环境构建
pnpm build:dev

# 生产环境构建
pnpm build:prod

# 构建所有应用
pnpm build:all
```

### Docker部署
```dockerfile
# Dockerfile
FROM node:18-alpine as builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

## 测试

### 测试框架
- **单元测试**: Vitest + Vue Test Utils
- **E2E测试**: Playwright / Cypress
- **组件测试**: @vue/test-utils

### 测试命令
```bash
# 运行单元测试
pnpm test

# 运行E2E测试
pnpm test:e2e

# 生成测试覆盖率
pnpm test:coverage
```

### 测试示例
```typescript
// tests/components/BaseButton.test.ts
import { mount } from '@vue/test-utils'
import BaseButton from '@/components/BaseButton.vue'

describe('BaseButton', () => {
  it('renders correctly', () => {
    const wrapper = mount(BaseButton, {
      props: { type: 'primary' },
      slots: { default: 'Click me' }
    })
    
    expect(wrapper.text()).toBe('Click me')
    expect(wrapper.classes()).toContain('btn-primary')
  })
})
```

## 性能优化

### 代码分割
- 路由级别的代码分割
- 组件级别的懒加载
- 第三方库的分包处理

### 资源优化
- 图片压缩和格式优化
- CSS和JS文件压缩
- Gzip压缩
- CDN加速

### 运行时优化
- 虚拟滚动
- 防抖和节流
- 缓存策略
- 预加载

## 监控和分析

### 性能监控
```typescript
// utils/performance.ts
export const performanceMonitor = {
  // 页面加载时间
  measurePageLoad() {
    window.addEventListener('load', () => {
      const loadTime = performance.now()
      console.log(`Page load time: ${loadTime}ms`)
    })
  },
  
  // API请求时间
  measureApiRequest(url: string, startTime: number) {
    const endTime = performance.now()
    const duration = endTime - startTime
    console.log(`API ${url} took ${duration}ms`)
  }
}
```

### 错误监控
```typescript
// utils/error-handler.ts
export const errorHandler = {
  // 全局错误处理
  setupGlobalErrorHandler() {
    window.addEventListener('error', (event) => {
      console.error('Global error:', event.error)
      // 发送错误到监控服务
    })
    
    window.addEventListener('unhandledrejection', (event) => {
      console.error('Unhandled promise rejection:', event.reason)
      // 发送错误到监控服务
    })
  }
}
```

## 安全规范

### XSS防护
```typescript
// utils/security.ts
export const security = {
  // HTML转义
  escapeHtml(text: string): string {
    const div = document.createElement('div')
    div.textContent = text
    return div.innerHTML
  },
  
  // CSP配置
  setupCSP() {
    const meta = document.createElement('meta')
    meta.httpEquiv = 'Content-Security-Policy'
    meta.content = "default-src 'self'; script-src 'self' 'unsafe-inline'"
    document.head.appendChild(meta)
  }
}
```

### 权限控制
```typescript
// utils/permission.ts
export const permission = {
  // 检查权限
  hasPermission(permission: string): boolean {
    const userPermissions = useUserStore().permissions
    return userPermissions.includes(permission)
  },
  
  // 权限指令
  vPermission: {
    mounted(el: HTMLElement, binding: any) {
      if (!permission.hasPermission(binding.value)) {
        el.style.display = 'none'
      }
    }
  }
}
```

## 国际化

### 多语言配置
```typescript
// i18n/index.ts
import { createI18n } from 'vue-i18n'
import zh from './locales/zh.json'
import en from './locales/en.json'

export const i18n = createI18n({
  locale: 'zh',
  fallbackLocale: 'en',
  messages: {
    zh,
    en
  }
})
```

### 语言文件
```json
// i18n/locales/zh.json
{
  "common": {
    "confirm": "确认",
    "cancel": "取消",
    "save": "保存",
    "delete": "删除"
  },
  "menu": {
    "dashboard": "总控台",
    "access": "门禁管理",
    "surveillance": "监控中心"
  }
}
```

## 开发工具

### VS Code配置
```json
// .vscode/settings.json
{
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "typescript.preferences.importModuleSpecifier": "relative"
}
```

### 推荐插件
- Vue Language Features (Volar)
- TypeScript Vue Plugin (Volar)
- ESLint
- Prettier
- Auto Rename Tag

## 常见问题

### 开发问题
1. **微前端应用加载失败**: 检查应用注册配置和端口号
2. **样式冲突**: 使用CSS Modules或scoped样式
3. **类型错误**: 确保类型定义文件正确导入

### 构建问题
1. **构建速度慢**: 使用Vite的依赖预构建功能
2. **打包体积大**: 启用代码分割和Tree Shaking
3. **兼容性问题**: 配置Babel转译目标浏览器

### 部署问题
1. **路由404**: 配置Nginx的try_files规则
2. **静态资源404**: 检查publicPath配置
3. **跨域问题**: 配置CORS或代理

## 联系方式

- **项目负责人**: 前端开发团队
- **邮箱**: frontend@smartcommunity.com
- **文档**: [Vue.js官方文档](https://vuejs.org/)
- **问题反馈**: [GitHub Issues](https://github.com/smart-community/web/issues)

## 更新日志

### v1.0.0 (2024-01-15)
- 初始版本发布
- 微前端架构搭建
- 基础功能实现
- 用户认证系统
- 门禁管理模块

### 后续版本规划
- v1.1.0: 监控功能完善
- v1.2.0: 物业管理优化
- v1.3.0: 社区服务增强
- v2.0.0: 架构升级和性能优化