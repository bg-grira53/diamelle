import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

export enum MaterialType {
  GOLD = 'gold',
  SILVER = 'silver',
  PLATINUM = 'platinum',
  OTHER = 'other_metal',
}

export enum GoldColor {
  YELLOW = 'yellow',
  WHITE = 'white',
  ROSE = 'rose',
  GREEN = 'green',
}

@Entity('materials')
export class Material {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'enum',
    enum: MaterialType,
    name: 'material_type',
  })
  materialType: MaterialType;

  @Column()
  purity: string;

  @Column({
    type: 'enum',
    enum: GoldColor,
    nullable: true,
  })
  color: GoldColor;

  @Column({ type: 'decimal', precision: 10, scale: 3, name: 'quantity_grams' })
  quantityGrams: number;

  @Column({ type: 'decimal', precision: 10, scale: 3, name: 'cost_per_gram' })
  costPerGram: number;

  @Column({ name: 'supplier_id', nullable: true })
  supplierId: number;

  @Column({ type: 'date', name: 'purchase_date', nullable: true })
  purchaseDate: Date;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
