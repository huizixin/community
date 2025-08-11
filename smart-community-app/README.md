# 智慧社区管理系统 - 移动端应用

## 项目概述

智慧社区管理系统移动端应用，采用Flutter跨平台开发，支持iOS和Android双平台。

## 技术栈

- **开发框架**: Flutter 3.x
- **开发语言**: Dart 3.x
- **状态管理**: Provider / Riverpod / Bloc
- **网络请求**: Dio
- **本地存储**: SharedPreferences / Hive
- **路由管理**: Go Router
- **UI组件**: Material Design 3

## 项目结构

```
smart-community-app/
├── lib/
│   ├── main.dart                 # 应用入口
│   ├── app/                      # 应用配置
│   │   ├── app.dart             # 应用主体
│   │   ├── routes.dart          # 路由配置
│   │   └── theme.dart           # 主题配置
│   ├── core/                     # 核心功能
│   │   ├── constants/           # 常量定义
│   │   ├── errors/              # 错误处理
│   │   ├── network/             # 网络配置
│   │   ├── storage/             # 本地存储
│   │   └── utils/               # 工具函数
│   ├── features/                 # 功能模块
│   │   ├── auth/                # 认证模块
│   │   │   ├── data/            # 数据层
│   │   │   ├── domain/          # 业务层
│   │   │   └── presentation/    # 表现层
│   │   ├── home/                # 首页模块
│   │   ├── access/              # 门禁模块
│   │   ├── surveillance/        # 监控模块
│   │   ├── property/            # 物业模块
│   │   ├── community/           # 社区模块
│   │   └── profile/             # 个人中心
│   ├── shared/                   # 共享资源
│   │   ├── data/                # 共享数据
│   │   ├── domain/              # 共享业务
│   │   └── presentation/        # 共享UI
│   └── widgets/                  # 公共组件
│       ├── buttons/             # 按钮组件
│       ├── cards/               # 卡片组件
│       ├── forms/               # 表单组件
│       └── layouts/             # 布局组件
├── assets/                       # 资源文件
│   ├── images/                  # 图片资源
│   ├── icons/                   # 图标资源
│   ├── fonts/                   # 字体资源
│   └── animations/              # 动画资源
├── test/                         # 测试文件
│   ├── unit/                    # 单元测试
│   ├── widget/                  # 组件测试
│   └── integration/             # 集成测试
├── android/                      # Android配置
├── ios/                          # iOS配置
├── web/                          # Web配置
├── pubspec.yaml                  # 依赖配置
└── README.md                     # 项目说明
```

## 核心功能模块

### 1. 认证模块 (auth)
- 用户登录/注册
- 生物识别认证
- 密码找回
- 自动登录

### 2. 首页模块 (home)
- 数据概览
- 快捷功能
- 通知消息
- 天气信息

### 3. 门禁模块 (access)
- 门禁开启
- 通行记录
- 访客授权
- 权限管理

### 4. 监控模块 (surveillance)
- 实时监控
- 历史回放
- 告警通知
- 设备状态

### 5. 物业模块 (property)
- 费用缴纳
- 维修报修
- 投诉建议
- 公告通知

### 6. 社区模块 (community)
- 社区活动
- 邻里互助
- 便民服务
- 社区资讯

### 7. 个人中心 (profile)
- 个人信息
- 房屋管理
- 设置选项
- 帮助反馈

## 用户角色

### 住户端功能
- ✅ 物业费缴纳和查询
- ✅ 维修申请和进度跟踪
- ✅ 访客授权和管理
- ✅ 车位租赁和管理
- ✅ 快递代收通知
- ✅ 社区监控查看
- ✅ 租户权限管理

### 租户端功能
- ✅ 基础生活服务
- ✅ 物业费缴纳
- ✅ 维修申请
- ✅ 有限访客授权
- ✅ 社区通知查看

### 物业端功能
- ✅ 工单处理和派发
- ✅ 访客管理和授权
- ✅ 财务统计和管理
- ✅ 通知公告发布
- ✅ 设备状态监控

## 开发环境搭建

### 1. 环境要求
```bash
# Flutter SDK
Flutter 3.16.0 或更高版本
Dart 3.2.0 或更高版本

# 开发工具
Android Studio / VS Code
Xcode (iOS开发)
```

### 2. 安装依赖
```bash
# 获取依赖
flutter pub get

# 生成代码
flutter packages pub run build_runner build
```

### 3. 运行项目
```bash
# 运行在调试模式
flutter run

# 运行在发布模式
flutter run --release

# 指定设备运行
flutter run -d <device_id>
```

## 主要依赖包

### 核心依赖
```yaml
dependencies:
  flutter:
    sdk: flutter
  
  # 状态管理
  provider: ^6.1.1
  riverpod: ^2.4.9
  
  # 网络请求
  dio: ^5.4.0
  retrofit: ^4.0.3
  
  # 本地存储
  shared_preferences: ^2.2.2
  hive: ^2.2.3
  hive_flutter: ^1.1.0
  
  # 路由管理
  go_router: ^12.1.3
  
  # UI组件
  material_design_icons_flutter: ^7.0.7296
  cached_network_image: ^3.3.0
  
  # 工具库
  intl: ^0.19.0
  logger: ^2.0.2+1
```

### 开发依赖
```yaml
dev_dependencies:
  flutter_test:
    sdk: flutter
  
  # 代码生成
  build_runner: ^2.4.7
  json_annotation: ^4.8.1
  json_serializable: ^6.7.1
  
  # 代码分析
  flutter_lints: ^3.0.1
  
  # 测试
  mockito: ^5.4.4
  integration_test:
    sdk: flutter
```

## 架构设计

### Clean Architecture
```
┌─────────────────────────────────────────────────────────┐
│                    Presentation Layer                    │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐     │
│  │   Widgets   │  │   Screens   │  │   Providers │     │
│  └─────────────┘  └─────────────┘  └─────────────┘     │
├─────────────────────────────────────────────────────────┤
│                     Domain Layer                        │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐     │
│  │  Entities   │  │ Use Cases   │  │ Repositories│     │
│  └─────────────┘  └─────────────┘  └─────────────┘     │
├─────────────────────────────────────────────────────────┤
│                      Data Layer                         │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐     │
│  │   Models    │  │ Data Sources│  │   Services  │     │
│  └─────────────┘  └─────────────┘  └─────────────┘     │
└─────────────────────────────────────────────────────────┘
```

### 状态管理
- **Provider**: 简单状态管理
- **Riverpod**: 复杂状态管理
- **Bloc**: 事件驱动状态管理

## UI设计规范

### 设计系统
- **主色调**: #3b82f6 (科技蓝)
- **辅助色**: #10b981 (成功绿), #f59e0b (警告橙)
- **字体**: Roboto / Noto Sans CJK
- **圆角**: 8px, 12px, 16px
- **间距**: 8pt网格系统

### 组件规范
- **按钮高度**: 48dp
- **输入框高度**: 56dp
- **列表项高度**: 72dp
- **底部导航**: 56dp

## 测试策略

### 测试类型
```bash
# 单元测试
flutter test

# 组件测试
flutter test test/widget_test.dart

# 集成测试
flutter test integration_test/
```

### 测试覆盖率
```bash
# 生成覆盖率报告
flutter test --coverage
genhtml coverage/lcov.info -o coverage/html
```

## 构建和发布

### Android构建
```bash
# 构建APK
flutter build apk --release

# 构建AAB
flutter build appbundle --release
```

### iOS构建
```bash
# 构建iOS应用
flutter build ios --release

# 构建IPA
flutter build ipa --release
```

### 代码混淆
```bash
# 启用代码混淆
flutter build apk --obfuscate --split-debug-info=build/debug-info
```

## 性能优化

### 构建优化
- 启用代码混淆
- 移除未使用的资源
- 压缩图片资源
- 使用矢量图标

### 运行时优化
- 懒加载页面
- 图片缓存
- 网络请求缓存
- 内存管理

## 安全规范

### 数据安全
- 敏感数据加密存储
- 网络传输加密
- 证书绑定
- 代码混淆

### 权限管理
- 最小权限原则
- 动态权限申请
- 权限使用说明
- 隐私政策

## 国际化

### 多语言支持
```yaml
dependencies:
  flutter_localizations:
    sdk: flutter
  intl: ^0.19.0
```

### 支持语言
- 简体中文 (zh_CN)
- 繁体中文 (zh_TW)
- 英语 (en_US)

## 持续集成

### GitHub Actions
```yaml
name: Flutter CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: subosito/flutter-action@v2
      - run: flutter pub get
      - run: flutter test
      - run: flutter build apk
```

## 版本管理

### 版本号规范
- **主版本号**: 重大功能更新
- **次版本号**: 新功能添加
- **修订版本号**: Bug修复

### 发布流程
1. 功能开发完成
2. 代码审查
3. 测试验证
4. 版本构建
5. 应用商店发布

## 监控和分析

### 崩溃监控
- Firebase Crashlytics
- Sentry

### 性能监控
- Firebase Performance
- 自定义性能指标

### 用户分析
- Firebase Analytics
- 用户行为分析

## 开发规范

### 代码规范
- 遵循Dart官方代码规范
- 使用flutter_lints进行代码检查
- 统一的命名规范
- 完整的注释文档

### Git工作流
- feature分支开发
- Pull Request审查
- 自动化测试
- 持续集成部署

## 常见问题

### 开发问题
1. **Flutter版本兼容性**: 确保使用推荐的Flutter版本
2. **依赖冲突**: 使用`flutter pub deps`检查依赖关系
3. **构建失败**: 清理缓存`flutter clean`后重新构建

### 性能问题
1. **应用启动慢**: 优化启动页面，减少初始化操作
2. **内存泄漏**: 正确释放资源，避免循环引用
3. **UI卡顿**: 使用异步操作，避免阻塞UI线程

## 联系方式

- **项目负责人**: 移动端开发团队
- **邮箱**: mobile@smartcommunity.com
- **文档**: [Flutter官方文档](https://flutter.dev/docs)
- **问题反馈**: [GitHub Issues](https://github.com/smart-community/app/issues)

## 更新日志

### v1.0.0 (2024-01-15)
- 初始版本发布
- 基础功能实现
- 用户认证系统
- 门禁管理功能
- 物业服务功能

### 后续版本规划
- v1.1.0: 监控功能增强
- v1.2.0: 社区服务完善
- v1.3.0: 性能优化
- v2.0.0: 重大功能更新