import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { SalesOrder } from './sales-order.entity';
import { Product } from '../../products/entities/product.entity';

export enum SalesOrderItemType {
  EXISTING = 'existing',
  PRODUCTION = 'production',
}

@Entity('sales_order_items')
export class SalesOrderItem {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'order_id' })
  orderId: number;

  @ManyToOne(() => SalesOrder, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'order_id' })
  order: SalesOrder;

  @Column({ name: 'product_id', nullable: true })
  productId: number;

  @ManyToOne(() => Product, { nullable: true })
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @Column()
  designation: string;

  @Column({
    type: 'enum',
    enum: SalesOrderItemType,
    default: SalesOrderItemType.EXISTING,
    name: 'item_type',
  })
  itemType: SalesOrderItemType;

  @Column({ name: 'production_order_id', nullable: true })
  productionOrderId: number;

  @Column({ type: 'decimal', precision: 12, scale: 3, name: 'unit_cost', nullable: true })
  unitCost: number | null;

  @Column({ type: 'decimal', precision: 10, scale: 3 })
  quantity: number;

  @Column({ type: 'decimal', precision: 12, scale: 3, name: 'unit_price' })
  unitPrice: number;

  @Column({ type: 'decimal', precision: 12, scale: 3 })
  subtotal: number;
}
