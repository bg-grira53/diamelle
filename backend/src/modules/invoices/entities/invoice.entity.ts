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
import { SalesOrder } from '../../sales/entities/sales-order.entity';
import { Customer } from '../../customers/entities/customer.entity';
import { User } from '../../users/entities/user.entity';
import { InvoiceItem } from './invoice-item.entity';

export enum InvoiceType {
  STANDARD = 'standard',
  PROFORMA = 'proforma',
  CREDIT_NOTE = 'credit_note',
}

export enum InvoicePaymentStatus {
  UNPAID = 'unpaid',
  PARTIAL = 'partial',
  PAID = 'paid',
  OVERDUE = 'overdue',
}

export enum PaymentMethod {
  CASH = 'cash',
  CHECK = 'check',
  BANK_TRANSFER = 'bank_transfer',
  CREDIT_CARD = 'credit_card',
}

@Entity('invoices')
export class Invoice {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, name: 'invoice_number' })
  invoiceNumber: string;

  @Column({ name: 'sales_order_id', nullable: true })
  salesOrderId: number;

  @ManyToOne(() => SalesOrder, { nullable: true })
  @JoinColumn({ name: 'sales_order_id' })
  salesOrder: SalesOrder;

  @Column({ name: 'customer_id', nullable: true })
  customerId: number;

  @ManyToOne(() => Customer, { nullable: true })
  @JoinColumn({ name: 'customer_id' })
  customer: Customer;

  @Column({ type: 'date', name: 'invoice_date' })
  invoiceDate: Date;

  @Column({ type: 'date', nullable: true, name: 'due_date' })
  dueDate: Date;

  @Column({
    type: 'enum',
    enum: InvoiceType,
    default: InvoiceType.STANDARD,
    name: 'invoice_type',
  })
  invoiceType: InvoiceType;

  @Column({ type: 'decimal', precision: 12, scale: 3, nullable: true })
  subtotal: number;

  @Column({ type: 'decimal', precision: 10, scale: 3, nullable: true, name: 'discount_amount' })
  discountAmount: number;

  @Column({ type: 'decimal', precision: 12, scale: 3, nullable: true, name: 'taxable_amount' })
  taxableAmount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true, name: 'tva_amount' })
  tvaAmount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true, name: 'timbre_fiscal' })
  timbreFiscal: number;

  @Column({ type: 'decimal', precision: 12, scale: 3, nullable: true, name: 'total_amount_ht' })
  totalAmountHt: number;

  @Column({ type: 'decimal', precision: 12, scale: 3, nullable: true, name: 'total_amount_ttc' })
  totalAmountTtc: number;

  @Column({
    type: 'enum',
    enum: InvoicePaymentStatus,
    default: InvoicePaymentStatus.UNPAID,
    name: 'payment_status',
  })
  paymentStatus: InvoicePaymentStatus;

  @Column({
    type: 'enum',
    enum: PaymentMethod,
    nullable: true,
    name: 'payment_method',
  })
  paymentMethod: PaymentMethod;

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

  @OneToMany(() => InvoiceItem, item => item.invoice, { cascade: true, eager: true })
  items: InvoiceItem[];

  @BeforeInsert()
  generateInvoiceNumber() {
    if (!this.invoiceNumber) {
      const year = new Date().getFullYear();
      const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
      this.invoiceNumber = `${year}/${random}`;
    }
  }
}
