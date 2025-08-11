/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

interface ImportMetaEnv {
  readonly VITE_APP_TITLE: string
  readonly VITE_APP_VERSION: string
  readonly VITE_APP_DESCRIPTION: string
  readonly VITE_API_BASE_URL: string
  readonly VITE_API_TIMEOUT: string
  readonly VITE_ACCESS_APP_URL: string
  readonly VITE_SURVEILLANCE_APP_URL: string
  readonly VITE_PROPERTY_APP_URL: string
  readonly VITE_COMMUNITY_APP_URL: string
  readonly VITE_DEV_PORT: string
  readonly VITE_DEV_HOST: string
  readonly VITE_DEV_OPEN: string
  readonly VITE_BUILD_SOURCEMAP: string
  readonly VITE_BUILD_DROP_CONSOLE: string
  readonly VITE_BUILD_DROP_DEBUGGER: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

declare module 'wujie' {
  export function setupApp(options: any): void
  export function preloadApp(name: string): void
  export function startApp(options: any): Promise<any>
  export function destroyApp(name: string): void
  export const bus: {
    $on: (event: string, callback: Function) => void
    $off: (event: string, callback?: Function) => void
    $emit: (event: string, ...args: any[]) => void
  }
}