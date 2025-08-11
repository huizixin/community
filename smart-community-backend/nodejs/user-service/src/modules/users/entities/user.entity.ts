import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  // ManyToMany,
  // JoinTable,
  // OneToMany,
} from 'typeorm';
import { Exclude } from 'class-transformer';
// import { Role } from '../../roles/entities/role.entity';
// import { UserProfile } from './user-profile.entity';

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
  DELETED = 'deleted',
}

export enum UserType {
  ADMIN = 'admin',           // 总管
  COMMUNITY = 'community',   // 社区管理员
  PROPERTY = 'property',     // 物业管理员
  OWNER = 'owner',          // 住户
  TENANT = 'tenant',        // 租户
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, length: 50 })
  username: string;

  @Column({ unique: true, length: 100 })
  email: string;

  @Column({ nullable: true, length: 20 })
  phone: string;

  @Column()
  @Exclude()
  password: string;

  @Column({
    type: 'enum',
    enum: UserType,
    default: UserType.TENANT,
  })
  userType: UserType;

  @Column({
    type: 'enum',
    enum: UserStatus,
    default: UserStatus.ACTIVE,
  })
  status: UserStatus;

  @Column({ nullable: true, length: 100 })
  realName: string;

  @Column({ nullable: true, length: 18 })
  idCard: string;

  @Column({ nullable: true })
  avatar: string;

  @Column({ type: 'timestamp', nullable: true })
  lastLoginAt: Date;

  @Column({ nullable: true })
  lastLoginIp: string;

  @Column({ default: 0 })
  loginCount: number;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, any>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // 关联角色 - 暂时注释，等待角色模块完成
  // @ManyToMany(() => Role, role => role.users)
  // @JoinTable({
  //   name: 'user_roles',
  //   joinColumn: { name: 'user_id', referencedColumnName: 'id' },
  //   inverseJoinColumn: { name: 'role_id', referencedColumnName: 'id' },
  // })
  // roles: Role[];

  // 用户详细信息 - 暂时注释，等待UserProfile模块完成
  // @OneToMany(() => UserProfile, profile => profile.user)
  // profiles: UserProfile[];

  constructor(partial: Partial<User>) {
    Object.assign(this, partial);
  }
}