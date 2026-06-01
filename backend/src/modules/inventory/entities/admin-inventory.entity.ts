import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Stone } from '../../stones/entities/stone.entity';

export enum InventoryType {
  GOLD = 'gold',
  STONE = 'stone',
}

@Entity('admin_inventory')
export class AdminInventory {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'enum',
    enum: InventoryType,
  })
  type: InventoryType;

  @Column({ name: 'stone_id', nullable: true })
  stoneId?: number;

  @ManyToOne(() => Stone, { nullable: true })
  @JoinColumn({ name: 'stone_id' })
  stone?: Stone;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  quantity: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
