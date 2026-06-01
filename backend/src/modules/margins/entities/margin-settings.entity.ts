import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ProductCategory } from '../../products/entities/product-category.entity';

@Entity('margin_settings')
export class MarginSettings {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true, name: 'category_id' })
  categoryId: number;

  @ManyToOne(() => ProductCategory, { nullable: true })
  @JoinColumn({ name: 'category_id' })
  category: ProductCategory;

  @Column({ type: 'decimal', precision: 5, scale: 2, name: 'minimum_margin_percentage' })
  minimumMarginPercentage: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, name: 'recommended_margin_percentage' })
  recommendedMarginPercentage: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
