export default () => ({
  port: parseInt(process.env.PORT, 10) || 3001,
  
  database: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 5432,
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
    name: process.env.DB_NAME || 'smart_community',
    synchronize: process.env.DB_SYNCHRONIZE === 'true',
    logging: process.env.DB_LOGGING === 'true',
    ssl: process.env.DB_SSL === 'true',
  },

  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT, 10) || 6379,
    password: process.env.REDIS_PASSWORD || '',
    db: parseInt(process.env.REDIS_DB, 10) || 0,
  },

  jwt: {
    secret: process.env.JWT_SECRET || 'smart-community-secret-key',
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
  },

  nacos: {
    serverAddr: process.env.NACOS_SERVER_ADDR || 'localhost:8848',
    namespace: process.env.NACOS_NAMESPACE || 'public',
    groupName: process.env.NACOS_GROUP_NAME || 'DEFAULT_GROUP',
  },

  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true,
  },

  app: {
    name: 'user-service',
    version: '1.0.0',
    description: '智慧社区用户管理服务',
  },
});