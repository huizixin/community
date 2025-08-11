import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserStatus, UserType } from './entities/user.entity';
import { UserProfile } from './entities/user-profile.entity';
import * as bcrypt from 'bcrypt';

export interface CreateUserDto {
  username: string;
  password: string;
  email: string;
  phone?: string;
  realName: string;
  userType: UserType;
  idCard?: string;
}

export interface UpdateUserDto {
  realName?: string;
  phone?: string;
  email?: string;
  avatar?: string;
  status?: UserStatus;
}

export interface UserLoginDto {
  username: string;
  password: string;
}

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(UserProfile)
    private userProfilesRepository: Repository<UserProfile>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    // 检查用户名是否已存在
    const existingUser = await this.usersRepository.findOne({
      where: [
        { username: createUserDto.username },
        { email: createUserDto.email },
      ],
    });

    if (existingUser) {
      throw new ConflictException('用户名或邮箱已存在');
    }

    // 加密密码
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(createUserDto.password, saltRounds);

    // 创建用户
    const user = this.usersRepository.create({
      ...createUserDto,
      password: hashedPassword,
    });

    return await this.usersRepository.save(user);
  }

  async findAll(page = 1, limit = 10, userType?: UserType): Promise<{
    users: User[];
    total: number;
    page: number;
    limit: number;
  }> {
    const queryBuilder = this.usersRepository.createQueryBuilder('user');

    if (userType) {
      queryBuilder.where('user.userType = :userType', { userType });
    }

    queryBuilder
      .orderBy('user.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [users, total] = await queryBuilder.getManyAndCount();

    return {
      users,
      total,
      page,
      limit,
    };
  }

  async findOne(id: string): Promise<User> {
    const user = await this.usersRepository.findOne({
      where: { id },
      relations: ['profiles'],
    });

    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    return user;
  }

  async findByUsername(username: string): Promise<User | null> {
    return await this.usersRepository.findOne({
      where: { username },
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    return await this.usersRepository.findOne({
      where: { email },
    });
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.findOne(id);

    Object.assign(user, updateUserDto);
    return await this.usersRepository.save(user);
  }

  async remove(id: string): Promise<void> {
    const user = await this.findOne(id);
    user.status = UserStatus.DELETED;
    await this.usersRepository.save(user);
  }

  async validateUser(username: string, password: string): Promise<User | null> {
    const user = await this.usersRepository.findOne({
      where: { username },
    });

    if (user && await bcrypt.compare(password, user.password)) {
      // 更新登录信息
      user.lastLoginAt = new Date();
      user.loginCount += 1;
      await this.usersRepository.save(user);
      
      return user;
    }

    return null;
  }

  async updateLoginInfo(userId: string, ip: string): Promise<void> {
    await this.usersRepository.update(userId, {
      lastLoginAt: new Date(),
      lastLoginIp: ip,
      loginCount: () => 'loginCount + 1',
    });
  }

  async changePassword(userId: string, oldPassword: string, newPassword: string): Promise<void> {
    const user = await this.findOne(userId);

    const isOldPasswordValid = await bcrypt.compare(oldPassword, user.password);
    if (!isOldPasswordValid) {
      throw new ConflictException('原密码不正确');
    }

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

    await this.usersRepository.update(userId, {
      password: hashedPassword,
    });
  }

  async getUserStats(): Promise<{
    total: number;
    byType: Record<UserType, number>;
    byStatus: Record<UserStatus, number>;
  }> {
    const total = await this.usersRepository.count();

    const byType = {} as Record<UserType, number>;
    const byStatus = {} as Record<UserStatus, number>;

    // 按用户类型统计
    for (const type of Object.values(UserType)) {
      byType[type] = await this.usersRepository.count({
        where: { userType: type },
      });
    }

    // 按状态统计
    for (const status of Object.values(UserStatus)) {
      byStatus[status] = await this.usersRepository.count({
        where: { status },
      });
    }

    return {
      total,
      byType,
      byStatus,
    };
  }
}