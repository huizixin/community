import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import configuration from './config/configuration';

@Module({
  imports: [
    ConfigModule.forRoot({
      load: [configuration],
      isGlobal: true,
    }),
    // 暂时注释掉数据库连接，先让服务启动
    // TypeOrmModule.forRootAsync({
    //   useFactory: () => ({
    //     type: 'postgres',
    //     host: process.env.DB_HOST || 'localhost',
    //     port: parseInt(process.env.DB_PORT || '5432', 10),
    //     username: process.env.DB_USERNAME || 'postgres',
    //     password: process.env.DB_PASSWORD || 'password',
    //     database: process.env.DB_NAME || 'smart_community',
    //     entities: [],
    //     synchronize: true,
    //     logging: false,
    //   }),
    // }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}