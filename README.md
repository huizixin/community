# 智慧社区管理系统

一个基于物联网技术的现代化智慧社区综合管理平台，提供门禁管理、监控系统、物业服务、社区管理等全方位解决方案。

## 🌟 系统特色

- 🎨 **现代化UI设计** - 科幻风格界面，支持黑白主题切换
- 📱 **响应式布局** - 完美适配PC端和移动端
- 🔐 **完整权限系统** - 基于RBAC的多角色权限管理
- 🏠 **全场景覆盖** - 涵盖社区管理的各个方面
- ⚡ **高性能架构** - 前后端分离，微服务架构
- 🔄 **实时数据** - 支持实时监控和数据更新

## 🏗️ 系统架构

```
智慧社区管理系统
├── 前端应用 (Vue3 + TypeScript)
│   ├── 主应用 (PC端管理后台)
│   └── 移动端 (Flutter - 待开发)
├── 后端服务 (NestJS + TypeScript)
│   ├── 用户服务
│   ├── 门禁服务
│   ├── 监控服务
│   ├── 物业服务
│   └── 社区服务
└── 数据库 (MySQL + Redis)
```

## 📋 功能模块

### 🏠 仪表盘
- 实时数据统计展示
- 系统运行状态监控
- 快捷操作入口
- 数据可视化图表

### 🔐 门禁管理
- 多重认证方式（钥匙、人脸、指纹）
- 分级权限控制（区域→单元→楼层→房间）
- 临时授权码和常驻码管理
- 进出记录实时追踪

### 📹 监控管理
- 全覆盖监控网络管理
- 2D小区地图集成
- 实时监控画面查看
- 智能告警系统

### 🏢 物业管理
- 服务工单管理系统
- 访客登记和审核
- 物业费用管理
- 公告发布系统

### 🌆 社区管理
- 人口统计和数据分析
- 社区疫苗管理
- 幼儿入学服务
- 社区活动组织

### 👥 用户管理
- 多角色用户管理
- 权限分配和控制
- 登录记录追踪
- 批量操作功能

### ⚙️ 系统设置
- 基础配置管理
- 安全策略设置
- 通知系统配置
- 数据备份恢复

## 🛠️ 技术栈

### 前端技术
- **框架**: Vue 3.4+ with Composition API
- **语言**: TypeScript 5.0+
- **UI库**: Element Plus 2.4+
- **状态管理**: Pinia 2.1+
- **路由**: Vue Router 4.2+
- **构建工具**: Vite 5.0+
- **包管理**: pnpm 8.0+

### 后端技术
- **框架**: NestJS 10.0+
- **语言**: TypeScript 5.0+
- **数据库**: MySQL 8.0+ / Redis 7.0+
- **ORM**: TypeORM 0.3+
- **认证**: JWT + Passport
- **文档**: Swagger/OpenAPI

### 开发工具
- **代码规范**: ESLint + Prettier
- **Git钩子**: Husky + lint-staged
- **提交规范**: Conventional Commits
- **API测试**: Postman/Insomnia

## 🚀 快速开始

### 环境要求
- Node.js >= 18.0.0
- pnpm >= 8.0.0
- MySQL >= 8.0.0
- Redis >= 7.0.0

### 安装依赖

```bash
# 克隆项目
git clone <repository-url>
cd smart-community-system

# 安装前端依赖
cd smart-community-web
pnpm install

# 安装后端依赖
cd ../smart-community-backend/nodejs/user-service
npm install
```

### 配置环境

1. **数据库配置**
```bash
# 创建数据库
mysql -u root -p
CREATE DATABASE smart_community;
```

2. **环境变量配置**
```bash
# 后端环境变量
cp smart-community-backend/nodejs/user-service/.env.example .env
# 编辑 .env 文件，配置数据库连接等信息
```

### 启动服务

```bash
# 启动后端服务
cd smart-community-backend/nodejs/user-service
npm run start:dev

# 启动前端服务
cd smart-community-web
pnpm dev:main
```

### 访问系统
- 前端地址: http://localhost:3003
- 后端API: http://localhost:3001
- API文档: http://localhost:3001/api/docs

## 👥 用户角色

### 🔑 总管端
- 系统最高权限
- 管理所有社区和小区
- 系统配置和维护

### 🏘️ 社区端
- 管理多个小区
- 数据分析和统计
- 社区服务管理

### 🏢 物业端
- 单个小区管理
- 日常物业事务处理
- 住户服务支持

### 🏠 住户端
- 房屋所有者权限
- 完整功能访问
- 租户授权管理

### 🏠 租户端
- 租住用户权限
- 受住户授权限制
- 基础服务功能

## 📱 移动端支持

系统设计支持Flutter移动端开发，提供：
- 住户/租户移动应用
- 物业管理移动端
- 访客登记小程序
- 紧急通知推送

## 🔒 安全特性

- **身份认证**: JWT令牌 + 双因子认证
- **权限控制**: 基于RBAC的细粒度权限
- **数据加密**: 敏感数据加密存储
- **访问控制**: IP白名单 + 登录锁定
- **审计日志**: 完整的操作记录追踪

## 📊 监控告警

- **系统监控**: CPU、内存、磁盘使用率
- **服务监控**: 接口响应时间、错误率
- **业务监控**: 门禁异常、设备故障
- **告警通知**: 邮件、短信、推送多渠道

## 🔄 数据备份

- **自动备份**: 定时数据库备份
- **增量备份**: 减少存储空间占用
- **异地备份**: 多地容灾保障
- **快速恢复**: 一键数据恢复功能

## 📈 性能优化

- **前端优化**: 代码分割、懒加载、CDN加速
- **后端优化**: 数据库索引、缓存策略、连接池
- **网络优化**: HTTP/2、Gzip压缩、静态资源缓存
- **监控优化**: 性能指标监控、瓶颈分析

## 🧪 测试策略

- **单元测试**: Jest + Vue Test Utils
- **集成测试**: Supertest + Test Containers
- **E2E测试**: Cypress 自动化测试
- **性能测试**: Artillery 压力测试

## 📦 部署方案

### Docker部署
```bash
# 构建镜像
docker-compose build

# 启动服务
docker-compose up -d
```

### 生产环境
- **前端**: Nginx + PM2
- **后端**: PM2 + Cluster模式
- **数据库**: MySQL主从 + Redis集群
- **负载均衡**: Nginx反向代理

## 🤝 贡献指南

1. Fork 项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情

## 📞 联系我们

- 项目地址: [GitHub Repository]
- 问题反馈: [Issues]
- 技术支持: support@smartcommunity.com
- 官方网站: https://smartcommunity.com

## 🙏 致谢

感谢所有为这个项目做出贡献的开发者和用户！

---

**智慧社区管理系统** - 让社区管理更智能、更高效！