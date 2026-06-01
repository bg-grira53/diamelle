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
import { Customer } from '../../customers/entities/customer.entity';
import { User } from '../../users/entities/user.entity';
import { SalesOrderItem } from './sales-order-item.entity';

export enum SalesOrderStatus {
  DRAFT = 'draft',
  CONFIRMED = 'confirmed',
  IN_PRODUCTION = 'in_production',
  READY = 'ready',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
}

export enum PaymentStatus {
  PENDING = 'pending',
  PARTIAL = 'partial',
  PAID = 'paid',
}

@Entity('sales_orders')
export class SalesOrder {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, name: 'order_number' })
  orderNumber: string;

  @Column({ name: 'customer_id', nullable: true })
  customerId: number;

  @ManyToOne(() => Customer, { nullable: true })
  @JoinColumn({ name: 'customer_id' })
  customer: Customer;

  @Column({ type: 'date', nullable: true, name: 'order_date' })
  orderDate: Date;

  @Column({ type: 'date', nullable: true, name: 'delivery_date' })
  deliveryDate: Date;

  @Column({
    type: 'enum',
    enum: SalesOrderStatus,
    default: SalesOrderStatus.DRAFT,
  })
  status: SalesOrderStatus;

  @Column({ type: 'decimal', precision: 12, scale: 3, nullable: true })
  subtotal: number;

  @Column({ type: 'decimal', precision: 10, scale: 3, nullable: true, name: 'discount_amount' })
  discountAmount: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true, name: 'discount_percentage' })
  discountPercentage: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true, name: 'margin_percentage' })
  marginPercentage: number;

  @Column({ default: false, name: 'is_below_minimum_margin' })
  isBelowMinimumMargin: boolean;

  @Column({ nullable: true, name: 'margin_override_reason', type: 'text' })
  marginOverrideReason: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true, name: 'tax_amount' })
  taxAmount: number;

  @Column({ type: 'decimal', precision: 12, scale: 3, nullable: true, name: 'total_amount' })
  totalAmount: number;

  @Column({
    type: 'enum',
    enum: PaymentStatus,
    default: PaymentStatus.PENDING,
    name: 'payment_status',
  })
  paymentStatus: PaymentStatus;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ name: 'created_by', nullable: true })
  createdById: number;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'created_by' })
  createdBy: User;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => SalesOrderItem, item => item.order, { cascade: true, eager: true })
  items: SalesOrderItem[];

  @BeforeInsert()
  generateOrderNumber() {
    if (!this.orderNumber) {
      const year = new Date().getFullYear();
      const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
      this.orderNumber = `SO-${year}-${random}`;
    }
  }
}
