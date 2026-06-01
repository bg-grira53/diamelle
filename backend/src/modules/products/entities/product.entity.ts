import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ProductCategory } from './product-category.entity';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, name: 'article_number' })
  articleNumber: string;

  @Column({ nullable: true })
  name: string;

  @Column({ name: 'designation', nullable: true })
  designation: string;

  @Column({ name: 'category_id', nullable: true })
  categoryId: number;

  @ManyToOne(() => ProductCategory, { nullable: true })
  @JoinColumn({ name: 'category_id' })
  category: ProductCategory;

  @Column({ nullable: true })
  description: string;

  @Column({ nullable: true })
  famille: string;

  @Column({ nullable: true })
  titre: string;

  @Column({ type: 'decimal', precision: 10, scale: 3, nullable: true })
  poids: number;

  @Column({ nullable: true })
  couleur: string;

  @Column({ type: 'decimal', precision: 12, scale: 3, name: 'prix_gramme', nullable: true })
  prixGramme: number;

  @Column({ type: 'decimal', precision: 12, scale: 3, name: 'prix_gramme_mo', nullable: true })
  prixGrammeMO: number;

  @Column({ type: 'decimal', precision: 12, scale: 3, nullable: true })
  total: number;

  @Column({ type: 'decimal', precision: 10, scale: 3, name: 'poids_18k', nullable: true })
  poids18K: number;

  @Column({ name: 'artisan_id', nullable: true })
  artisanId: number;

  @Column({ type: 'decimal', precision: 10, scale: 3, name: 'base_weight_grams', nullable: true })
  baseWeightGrams: number;

  @Column({ type: 'decimal', precision: 12, scale: 3, name: 'calculated_cost', nullable: true })
  calculatedCost: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, name: 'margin_percentage', nullable: true })
  marginPercentage: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, name: 'minimum_margin_percentage', nullable: true })
  minimumMarginPercentage: number;

  @Column({ type: 'decimal', precision: 12, scale: 3, name: 'retail_price', nullable: true })
  retailPrice: number;

  @Column({ type: 'decimal', precision: 12, scale: 3, name: 'wholesale_price', nullable: true })
  wholesalePrice: number;

  @Column({ type: 'decimal', precision: 10, scale: 3, name: 'labor_cost', nullable: true })
  laborCost: number;

  @Column({ nullable: true, name: 'image_url' })
  imageUrl: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ default: false, name: 'is_custom' })
  isCustom: boolean;

  @Column({ default: 'existing', name: 'item_type' })
  itemType: string;

  @Column({ type: 'decimal', precision: 10, scale: 3, name: 'stock_quantity', default: 0 })
  stockQuantity: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
