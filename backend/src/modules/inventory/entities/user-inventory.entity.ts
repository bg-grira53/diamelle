import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Stone } from '../../stones/entities/stone.entity';

export enum InventoryType {
  GOLD = 'gold',
  STONE = 'stone',
}

export enum StoneUsedType {
  PIERRE = 'pierre',
  LOT = 'lot',
}

@Entity('user_inventory')
export class UserInventory {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'user_id' })
  userId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({
    type: 'enum',
    enum: InventoryType,
  })
  type: InventoryType;

  @Column({ name: 'stone_id', nullable: true })
  stoneId?: number;

  @ManyToOne(() => Stone, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'stone_id' })
  stone?: Stone;

  @Column({
    type: 'enum',
    enum: StoneUsedType,
    nullable: true,
    name: 'stone_type',
  })
  stoneType?: StoneUsedType;

  @Column({
    type: 'int',
    nullable: true,
    name: 'palier',
  })
  palier?: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  quantity: number;

  @Column({ name: 'assigned_by', nullable: true })
  assignedById?: number;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'assigned_by' })
  assignedBy?: User;

  @CreateDateColumn({ name: 'assigned_at' })
  assignedAt: Date;

  @Column({ type: 'text', nullable: true })
  notes?: string;
}
