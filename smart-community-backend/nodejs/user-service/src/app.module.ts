import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MockController } from './controllers/mock.controller';
// import { DatabaseModule } from './database/database.module';
// import { UsersModule } from './modules/users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    // 暂时禁用数据库连接，等待MySQL驱动安装完成
    // DatabaseModule,
    // UsersModule,
  ],
  controllers: [AppController, MockController],
  providers: [AppService],
})
export class AppModule {}
