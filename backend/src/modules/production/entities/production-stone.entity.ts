import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ProductionOrder } from './production-order.entity';
import { Stone } from '../../stones/entities/stone.entity';

@Entity('production_stones')
export class ProductionStone {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'production_order_id' })
  productionOrderId: number;

  @ManyToOne(() => ProductionOrder, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'production_order_id' })
  productionOrder: ProductionOrder;

  @Column({ name: 'stone_id' })
  stoneId: number;

  @ManyToOne(() => Stone)
  @JoinColumn({ name: 'stone_id' })
  stone: Stone;

  @Column({ type: 'decimal', precision: 8, scale: 2, name: 'carats_used' })
  caratsUsed: number;
}
