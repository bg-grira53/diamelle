import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  BeforeInsert,
} from 'typeorm';
import { Product } from '../../products/entities/product.entity';
import { Customer } from '../../customers/entities/customer.entity';
import { User } from '../../users/entities/user.entity';

export enum ProductionStatus {
  PENDING = 'pending',
  IN_PRODUCTION = 'in_production',
  IN_SETTING = 'in_setting',
  IN_POLISHING = 'in_polishing',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  RECLAIMED = 'reclaimed',
}

export enum Priority {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high',
  URGENT = 'urgent',
}

export enum ProductionPhase {
  CREATION = 'creation',
  STONE_SETTING = 'stone_setting',
  POLISHING = 'polishing',
}

@Entity('production_orders')
export class ProductionOrder {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, name: 'order_number' })
  orderNumber: string;

  @Column({ name: 'product_id', nullable: true })
  productId: number;

  @ManyToOne(() => Product, { nullable: true })
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @Column({ name: 'customer_id', nullable: true })
  customerId: number;

  @ManyToOne(() => Customer, { nullable: true })
  @JoinColumn({ name: 'customer_id' })
  customer: Customer;

  @Column({ default: 1 })
  quantity: number;

  @Column({
    type: 'enum',
    enum: ProductionStatus,
    default: ProductionStatus.PENDING,
  })
  status: ProductionStatus;

  @Column({
    type: 'enum',
    enum: ProductionPhase,
    nullable: true,
    name: 'current_phase',
  })
  currentPhase: ProductionPhase;

  @Column({ name: 'current_holder_id', nullable: true })
  currentHolderId: number | null;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'current_holder_id' })
  currentHolder: User;

  @Column({
    type: 'enum',
    enum: Priority,
    default: Priority.NORMAL,
  })
  priority: Priority;

  @Column({ type: 'date', nullable: true, name: 'estimated_completion_date' })
  estimatedCompletionDate: Date;

  @Column({ type: 'date', nullable: true, name: 'actual_completion_date' })
  actualCompletionDate: Date;

  @Column({ nullable: true, name: 'qr_code_url' })
  qrCodeUrl: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ name: 'created_by', nullable: true })
  createdById: number;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'created_by' })
  createdBy: User;

  @Column({ default: false, name: 'is_sold' })
  isSold: boolean;

  @Column({ name: 'sales_order_item_id', nullable: true })
  salesOrderItemId: number;

  @Column({ type: 'decimal', precision: 12, scale: 3, nullable: true, name: 'production_cost' })
  productionCost: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @BeforeInsert()
  generateOrderNumber() {
    if (!this.orderNumber) {
      const year = new Date().getFullYear();
      const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
      this.orderNumber = `PO-${year}-${random}`;
    }
  }
}
