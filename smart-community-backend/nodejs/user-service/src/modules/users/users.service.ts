import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserStatus, UserType } from './entities/user.entity';
import { UserProfile } from './entities/user-profile.entity';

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

    // 临时使用简单的密码处理（生产环境需要bcrypt）
    const hashedPassword = `hashed_${createUserDto.password}`;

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

  // 创建一些模拟数据
  async createMockData(): Promise<void> {
    const mockUsers = [
      {
        username: 'admin',
        password: 'admin123',
        email: 'admin@example.com',
        realName: '系统管理员',
        userType: UserType.ADMIN,
        phone: '13800138000',
      },
      {
        username: 'property001',
        password: 'property123',
        email: 'property@example.com',
        realName: '物业管理员',
        userType: UserType.PROPERTY,
        phone: '13800138001',
      },
      {
        username: 'resident001',
        password: 'resident123',
        email: 'resident@example.com',
        realName: '张三',
        userType: UserType.OWNER,
        phone: '13800138002',
      },
    ];

    for (const userData of mockUsers) {
      const existingUser = await this.findByUsername(userData.username);
      if (!existingUser) {
        await this.create(userData);
      }
    }
  }
}