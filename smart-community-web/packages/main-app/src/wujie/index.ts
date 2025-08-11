import { setupApp, preloadApp, bus } from 'wujie'

// 子应用配置
const subApps = [
  {
    name: 'access-app',
    url: 'http://localhost:3002',
    exec: true,
    fetch: (url: string, options: any) => window.fetch(url, options),
    props: {
      jump: (name: string) => {
        console.log('跳转到子应用:', name)
      }
    }
  },
  {
    name: 'surveillance-app',
    url: 'http://localhost:3003',
    exec: true,
    fetch: (url: string, options: any) => window.fetch(url, options),
    props: {
      jump: (name: string) => {
        console.log('跳转到子应用:', name)
      }
    }
  },
  {
    name: 'property-app',
    url: 'http://localhost:3004',
    exec: true,
    fetch: (url: string, options: any) => window.fetch(url, options),
    props: {
      jump: (name: string) => {
        console.log('跳转到子应用:', name)
      }
    }
  },
  {
    name: 'community-app',
    url: 'http://localhost:3005',
    exec: true,
    fetch: (url: string, options: any) => window.fetch(url, options),
    props: {
      jump: (name: string) => {
        console.log('跳转到子应用:', name)
      }
    }
  }
]

// 初始化wujie
export function setupWujie() {
  // 预加载子应用
  subApps.forEach(app => {
    setupApp(app)
    
    // 开发环境下预加载
    if (import.meta.env.DEV) {
      preloadApp(app.name)
    }
  })

  // 监听子应用消息
  bus.$on('app-message', (data: any) => {
    console.log('收到子应用消息:', data)
  })

  // 全局错误处理
  bus.$on('error', (error: any) => {
    console.error('子应用错误:', error)
  })
}

// 启动子应用
export function startSubApp(name: string, el: string | HTMLElement) {
  const app = subApps.find(app => app.name === name)
  if (!app) {
    console.error(`子应用 ${name} 不存在`)
    return
  }

  return import('wujie').then(({ startApp }) => {
    return startApp({
      name,
      url: app.url,
      el,
      props: app.props,
      alive: true, // 保活模式
      sync: true,  // 路由同步
    })
  })
}

// 销毁子应用
export function destroySubApp(name: string) {
  return import('wujie').then(({ destroyApp }) => {
    destroyApp(name)
  })
}

// 向子应用发送消息
export function sendMessageToSubApp(name: string, data: any) {
  bus.$emit(`message-${name}`, data)
}