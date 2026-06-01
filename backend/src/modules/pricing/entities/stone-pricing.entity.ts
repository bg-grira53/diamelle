import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('stone_pricing')
export class StonePricing {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  categorie: string;

  @Column()
  palier: string;

  @Column({ nullable: true })
  clarte: string;

  @Column({ nullable: true })
  couleur: string;

  @Column({ nullable: true })
  coupe: string;

  @Column({ nullable: true })
  forme: string;

  @Column({ type: 'decimal', precision: 8, scale: 2, name: 'min_carat_weight' })
  minCaratWeight: number;

  @Column({ type: 'decimal', precision: 8, scale: 2, name: 'max_carat_weight' })
  maxCaratWeight: number;

  @Column({ type: 'decimal', precision: 10, scale: 3, name: 'price_per_carat' })
  pricePerCarat: number;

  @Column({ name: 'updated_by', nullable: true })
  updatedById: number;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'updated_by' })
  updatedBy: User;

  @UpdateDateColumn({ name: 'last_updated' })
  lastUpdated: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
