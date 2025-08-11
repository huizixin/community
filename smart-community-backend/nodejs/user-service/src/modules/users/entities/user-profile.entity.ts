import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';

export enum Gender {
  MALE = 'male',
  FEMALE = 'female',
  OTHER = 'other',
}

@Entity('user_profiles')
export class UserProfile {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @Column({
    type: 'enum',
    enum: Gender,
    nullable: true,
  })
  gender: Gender;

  @Column({ type: 'date', nullable: true })
  birthday: Date;

  @Column({ nullable: true, length: 200 })
  address: string;

  @Column({ nullable: true, length: 50 })
  city: string;

  @Column({ nullable: true, length: 50 })
  province: string;

  @Column({ nullable: true, length: 10 })
  zipCode: string;

  @Column({ nullable: true, length: 50 })
  company: string;

  @Column({ nullable: true, length: 50 })
  position: string;

  @Column({ nullable: true, length: 500 })
  bio: string;

  @Column({ type: 'jsonb', nullable: true })
  socialLinks: Record<string, string>;

  @Column({ type: 'jsonb', nullable: true })
  preferences: Record<string, any>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // 关联用户
  @ManyToOne(() => User, user => user.profiles)
  @JoinColumn({ name: 'userId' })
  user: User;

  constructor(partial: Partial<UserProfile>) {
    Object.assign(this, partial);
  }
}