import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum StoneCategory {
  DIAMOND = 'diamond',
  EMERALD = 'emerald',
  RUBY = 'ruby',
  SAPPHIRE = 'sapphire',
  OTHER = 'other',
}

export enum StoneShape {
  ROUND = 'round',
  PRINCESS = 'princess',
  EMERALD = 'emerald',
  CUSHION = 'cushion',
  OVAL = 'oval',
  PEAR = 'pear',
  MARQUISE = 'marquise',
  RADIANT = 'radiant',
  ASSCHER = 'asscher',
  HEART = 'heart',
}

export enum StoneType {
  NATURAL = 'natural',
  SYNTHETIC = 'synthetic',
  LAB_GROWN = 'lab_grown',
}

export enum StoneInventoryType {
  PIERRE = 'pierre',
  LOT = 'lot',
}

export enum Clarity {
  FL = 'FL',
  IF = 'IF',
  VVS1 = 'VVS1',
  VVS2 = 'VVS2',
  VS1 = 'VS1',
  VS2 = 'VS2',
  SI1 = 'SI1',
  SI2 = 'SI2',
  I1 = 'I1',
  I2 = 'I2',
  I3 = 'I3',
}

export enum Cut {
  EXCELLENT = 'excellent',
  VERY_GOOD = 'very_good',
  GOOD = 'good',
  FAIR = 'fair',
  POOR = 'poor',
}

export enum DiamondColor {
  D = 'D',
  E = 'E',
  F = 'F',
  G = 'G',
  H = 'H',
  I = 'I',
  J = 'J',
  K = 'K',
  L = 'L',
  M = 'M',
  N = 'N',
}

@Entity('stones')
export class Stone {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  code: string;

  @Column({
    type: 'enum',
    enum: StoneCategory,
  })
  categorie: StoneCategory;

  @Column()
  designation: string;

  @Column({
    type: 'enum',
    enum: StoneShape,
  })
  forme: StoneShape;

  @Column({
    type: 'enum',
    enum: StoneType,
    default: StoneType.NATURAL,
  })
  type: StoneType;

  @Column({
    type: 'enum',
    enum: StoneInventoryType,
    default: StoneInventoryType.LOT,
    name: 'stone_type',
  })
  stoneType: StoneInventoryType;

  @Column({
    type: 'int',
    nullable: true,
    name: 'palier',
  })
  palier: number;

  @Column({ nullable: true })
  qualite: string;

  @Column({ nullable: true })
  couleur: string;

  @Column({ nullable: true })
  clarte: string;

  @Column({ nullable: true })
  coupe: string;

  @Column({ type: 'decimal', precision: 12, scale: 3, nullable: true, name: 'prix_par_carat' })
  prixParCarat: number;

  @Column({ type: 'decimal', precision: 12, scale: 3, nullable: true, name: 'total_value' })
  totalValue: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true, name: 'marge_g' })
  margeG: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true, name: 'marge_p' })
  margeP: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true, name: 'prix_vente_g' })
  prixVenteG: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true, name: 'prix_vente_p' })
  prixVenteP: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 19, name: 'tva' })
  tva: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true, name: 'montant_tva' })
  montantTva: number;

  @Column({ nullable: true, name: 'num_certificat' })
  numCertificat: string;

  @Column({ nullable: true, name: 'certification_file' })
  certificationFile: string;

  @Column({ name: 'fournisseur_id', nullable: true })
  fournisseurId: number;

  @Column({ type: 'decimal', precision: 8, scale: 2, name: 'available_carats' })
  availableCarats: number;

  @Column({ type: 'date', name: 'purchase_date', nullable: true })
  purchaseDate: Date;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
