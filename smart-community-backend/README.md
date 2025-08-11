# 智慧社区管理系统 - 后端服务

## 项目概述

智慧社区管理系统后端服务，采用微服务架构，支持Node.js和Java双技术栈开发。

## 技术栈

### Node.js技术栈
- **运行环境**: Node.js 18.x LTS
- **Web框架**: NestJS 10.x
- **语言**: TypeScript 5.x
- **数据库**: PostgreSQL 15+, Redis 7.x, MongoDB 6.x
- **消息队列**: Kafka, RabbitMQ
- **服务注册**: Nacos 2.x
- **容器化**: Docker, Kubernetes

### Java技术栈
- **JDK版本**: OpenJDK 17 LTS
- **框架**: Spring Boot 3.x + Spring Cloud
- **构建工具**: Maven 3.8+ / Gradle 7.x
- **微服务**: Spring Cloud Gateway + Nacos

## 项目结构

```
smart-community-backend/
├── nodejs/                    # Node.js微服务
│   ├── gateway/              # API网关服务
│   ├── user-service/         # 用户管理服务
│   ├── access-service/       # 门禁管理服务
│   ├── surveillance-service/ # 监控管理服务
│   ├── property-service/     # 物业管理服务
│   ├── community-service/    # 社区服务
│   ├── notification-service/ # 通知服务
│   └── shared/              # 共享模块
│       ├── utils/           # 工具函数
│       ├── middleware/      # 中间件
│       ├── types/          # 类型定义
│       └── config/         # 配置文件
├── java/                     # Java微服务
│   ├── gateway/             # 网关服务
│   ├── common/              # 公共模块
│   ├── user-service/        # 用户管理服务
│   ├── access-service/      # 门禁管理服务
│   ├── surveillance-service/# 监控管理服务
│   ├── property-service/    # 物业管理服务
│   ├── community-service/   # 社区服务
│   └── notification-service/# 通知服务
├── docker/                  # Docker配置
│   ├── docker-compose.yml   # 开发环境
│   ├── docker-compose.prod.yml # 生产环境
│   └── Dockerfile.template  # Dockerfile模板
├── k8s/                     # Kubernetes配置
│   ├── namespace.yaml       # 命名空间
│   ├── configmap.yaml       # 配置映射
│   ├── secret.yaml          # 密钥配置
│   └── services/            # 各服务配置
├── scripts/                 # 脚本文件
│   ├── build.sh            # 构建脚本
│   ├── deploy.sh           # 部署脚本
│   └── init-db.sql         # 数据库初始化
└── docs/                   # 文档
    ├── api/                # API文档
    ├── deployment/         # 部署文档
    └── development/        # 开发文档
```

## 核心服务

### 1. 用户管理服务 (user-service)
- 用户认证和授权
- 角色权限管理
- 用户信息管理
- JWT Token管理

### 2. 门禁管理服务 (access-service)
- 门禁设备管理
- 权限控制
- 通行记录
- 授权码管理

### 3. 监控管理服务 (surveillance-service)
- 监控设备管理
- 视频流处理
- 录像存储
- 告警管理

### 4. 物业管理服务 (property-service)
- 工单管理
- 访客管理
- 财务管理
- 通知公告

### 5. 社区服务 (community-service)
- 人口统计
- 社区活动
- 公共服务
- 数据分析

### 6. 通知服务 (notification-service)
- 消息推送
- 短信通知
- 邮件通知
- 系统通知

## 数据库设计

### 主数据库 (MySQL)
- 用户信息表
- 房屋信息表
- 设备信息表
- 权限关系表
- 业务数据表

### 缓存数据库 (Redis)
- 用户会话缓存
- 热点数据缓存
- 分布式锁
- 消息队列

### 文档数据库 (MongoDB)
- 操作日志
- 监控数据
- 配置信息
- 非结构化数据

## API设计规范

### RESTful API
```
GET    /api/v1/users          # 获取用户列表
POST   /api/v1/users          # 创建用户
GET    /api/v1/users/:id      # 获取用户详情
PUT    /api/v1/users/:id      # 更新用户信息
DELETE /api/v1/users/:id      # 删除用户
```

### 响应格式
```json
{
  "code": 200,
  "message": "success",
  "data": {},
  "timestamp": "2024-01-15T10:30:00Z"
}
```

## 开发环境搭建

### 1. 环境要求
- Node.js 18.x LTS
- Java 17 LTS
- MySQL 8.0
- Redis 7.x
- Docker & Docker Compose

### 2. 安装依赖
```bash
# Node.js项目
cd nodejs/user-service
npm install

# Java项目
cd java/user-service
mvn install
```

### 3. 启动服务
```bash
# 使用Docker Compose启动所有服务
docker-compose up -d

# 或单独启动服务
cd nodejs/user-service
npm run dev
```

## 部署说明

### Docker部署
```bash
# 构建镜像
docker build -t smart-community/user-service .

# 运行容器
docker run -d -p 3000:3000 smart-community/user-service
```

### Kubernetes部署
```bash
# 应用配置
kubectl apply -f k8s/

# 查看服务状态
kubectl get pods -n smart-community
```

## 监控和日志

### 应用监控
- **APM**: Skywalking
- **指标**: Prometheus + Grafana
- **链路追踪**: Jaeger

### 日志管理
- **收集**: Filebeat
- **存储**: Elasticsearch
- **分析**: Kibana

## 安全规范

### 认证授权
- JWT Token认证
- RBAC权限控制
- API限流
- 参数校验

### 数据安全
- 数据加密存储
- 传输加密(HTTPS)
- SQL注入防护
- XSS攻击防护

## 开发规范

### 代码规范
- ESLint + Prettier (Node.js)
- Checkstyle (Java)
- 统一的命名规范
- 完整的注释文档

### Git工作流
- feature分支开发
- code review机制
- 自动化测试
- CI/CD流程

## 测试

### 测试类型
- 单元测试
- 集成测试
- API测试
- 性能测试

### 测试工具
- Jest (Node.js)
- JUnit (Java)
- Postman/Newman (API)
- JMeter (性能)

## 联系方式

- **项目负责人**: 技术团队
- **邮箱**: tech@smartcommunity.com
- **文档**: [项目文档](./docs/)
- **问题反馈**: [GitHub Issues](https://github.com/smart-community/backend/issues)