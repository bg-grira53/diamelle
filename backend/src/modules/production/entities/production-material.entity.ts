import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ProductionOrder } from './production-order.entity';
import { Material } from '../../materials/entities/material.entity';

@Entity('production_materials')
export class ProductionMaterial {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'production_order_id' })
  productionOrderId: number;

  @ManyToOne(() => ProductionOrder, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'production_order_id' })
  productionOrder: ProductionOrder;

  @Column({ name: 'material_id' })
  materialId: number;

  @ManyToOne(() => Material)
  @JoinColumn({ name: 'material_id' })
  material: Material;

  @Column({ type: 'decimal', precision: 10, scale: 3, name: 'grams_used' })
  gramsUsed: number;
}
