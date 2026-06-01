import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ProductionOrder } from './production-order.entity';
import { User } from '../../users/entities/user.entity';

export enum PhaseName {
  CREATION = 'creation',
  STONE_SETTING = 'stone_setting',
  POLISHING = 'polishing',
}

export enum PhaseStatus {
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  RECLAIMED = 'reclaimed',
}

@Entity('phase_history')
export class PhaseHistory {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'production_order_id' })
  productionOrderId: number;

  @ManyToOne(() => ProductionOrder, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'production_order_id' })
  productionOrder: ProductionOrder;

  @Column({
    type: 'enum',
    enum: PhaseName,
    name: 'phase_name',
  })
  phaseName: PhaseName;

  @Column({ name: 'user_id' })
  userId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({
    type: 'enum',
    enum: PhaseStatus,
    default: PhaseStatus.COMPLETED,
  })
  status: PhaseStatus;

  @Column({ type: 'decimal', precision: 8, scale: 2, nullable: true, name: 'initial_gold_weight' })
  initialGoldWeight?: number;

  @Column({ type: 'decimal', precision: 8, scale: 2, nullable: true, name: 'final_gold_weight' })
  finalGoldWeight?: number;

  @Column({ type: 'decimal', precision: 8, scale: 2, nullable: true, name: 'gold_used' })
  goldUsed?: number;

  @Column({ type: 'jsonb', nullable: true, name: 'stones_used' })
  stonesUsed?: any[];

  @Column({ type: 'jsonb', nullable: true })
  images?: string[];

  @Column({ type: 'text', nullable: true })
  notes?: string;

  @Column({ type: 'text', nullable: true, name: 'cancellation_motif' })
  cancellationMotif?: string;

  @Column({ name: 'cancelled_by', nullable: true })
  cancelledById?: number;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'cancelled_by' })
  cancelledBy?: User;

  @Column({ name: 'cancelled_at', nullable: true })
  cancelledAt?: Date;

  @Column({ type: 'int', nullable: true, name: 'central_stones_count' })
  centralStonesCount?: number;

  @Column({ type: 'int', nullable: true, name: 'surrounding_stones_count' })
  surroundingStonesCount?: number;

  @Column({ type: 'decimal', precision: 10, scale: 3, nullable: true, name: 'final_product_weight' })
  finalProductWeight?: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
