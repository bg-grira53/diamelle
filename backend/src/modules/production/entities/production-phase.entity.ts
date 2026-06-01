import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ProductionOrder } from './production-order.entity';
import { User } from '../../users/entities/user.entity';

export enum PhaseName {
  DESIGN = 'design',
  CREATION = 'creation',
  STONE_SETTING = 'stone_setting',
  POLISHING = 'polishing',
}

export enum PhaseStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  ON_HOLD = 'on_hold',
}

@Entity('production_phases')
export class ProductionPhase {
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

  @Column({ name: 'assigned_to', nullable: true })
  assignedToId: number;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'assigned_to' })
  assignedTo: User;

  @Column({
    type: 'enum',
    enum: PhaseStatus,
    default: PhaseStatus.PENDING,
  })
  status: PhaseStatus;

  @Column({ type: 'date', nullable: true, name: 'start_date' })
  startDate: Date;

  @Column({ type: 'date', nullable: true, name: 'end_date' })
  endDate: Date;

  @Column({ type: 'decimal', precision: 6, scale: 2, name: 'estimated_hours', nullable: true })
  estimatedHours: number;

  @Column({ type: 'decimal', precision: 6, scale: 2, name: 'actual_hours', nullable: true })
  actualHours: number;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
