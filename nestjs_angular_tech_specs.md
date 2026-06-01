# NestJS & Angular Technical Specifications

## Technology Stack

### Backend: NestJS
- **Framework**: NestJS 10+ with TypeScript 5+
- **Database**: PostgreSQL 15+ with TypeORM 0.3+
- **Authentication**: @nestjs/passport with JWT strategy
- **Validation**: class-validator & class-transformer
- **File Upload**: @nestjs/platform-express with Multer
- **Image Processing**: Sharp
- **Documentation**: @nestjs/swagger
- **Testing**: Jest

### Frontend: Angular
- **Framework**: Angular 17+ with TypeScript 5+
- **UI Library**: Angular Material 17+ or PrimeNG 17+
- **State Management**: NgRx 17+ (Store, Effects, Entity)
- **HTTP**: HttpClient with interceptors
- **Forms**: Reactive Forms with custom validators
- **Testing**: Karma & Jasmine

---

## NestJS Backend Architecture

### Project Structure
```
/backend/src
├── config/                    # Configuration modules
│   ├── database.config.ts
│   ├── jwt.config.ts
│   └── file-upload.config.ts
├── common/                    # Shared resources
│   ├── decorators/
│   │   ├── roles.decorator.ts
│   │   └── current-user.decorator.ts
│   ├── guards/
│   │   ├── jwt-auth.guard.ts
│   │   └── roles.guard.ts
│   ├── interceptors/
│   │   ├── transform.interceptor.ts
│   │   └── logging.interceptor.ts
│   ├── filters/
│   │   └── http-exception.filter.ts
│   └── pipes/
│       └── validation.pipe.ts
├── modules/
│   ├── auth/                  # Authentication
│   ├── users/                 # User management
│   ├── materials/             # Materials inventory
│   ├── stones/                # Stones inventory
│   ├── production/            # Production orders & phases
│   ├── attachments/           # File uploads
│   ├── barcode/               # QR/Barcode
│   ├── invoices/              # Invoicing
│   ├── reports/               # Reports
│   └── export/                # Data export
├── database/
│   ├── migrations/
│   └── seeds/
├── app.module.ts
└── main.ts
```

### Module Structure Example
```
/modules/production
├── controllers/
│   ├── production-order.controller.ts
│   └── production-phase.controller.ts
├── services/
│   ├── production-order.service.ts
│   └── production-phase.service.ts
├── entities/
│   ├── production-order.entity.ts
│   └── production-phase.entity.ts
├── dto/
│   ├── create-production-order.dto.ts
│   ├── update-production-order.dto.ts
│   └── record-stone-usage.dto.ts
├── repositories/
│   └── production-order.repository.ts
└── production.module.ts
```

---

## Code Examples

### 1. NestJS Entities (TypeORM)

```typescript
// src/modules/users/entities/user.entity.ts
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  BeforeInsert,
  BeforeUpdate
} from 'typeorm';
import { Exclude } from 'class-transformer';
import * as bcrypt from 'bcrypt';

export enum UserRole {
  ADMIN = 'admin',
  MANAGER = 'manager',
  DESIGNER = 'designer',
  CRAFTSMAN = 'craftsman',
  STONE_SETTER = 'stone_setter',
  POLISHER = 'polisher',
  SALES = 'sales',
  ACCOUNTANT = 'accountant'
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  username: string;

  @Column({ unique: true })
  email: string;

  @Column()
  @Exclude()
  password: string;

  @Column({
    type: 'enum',
    enum: UserRole
  })
  role: UserRole;

  @Column({ name: 'first_name' })
  firstName: string;

  @Column({ name: 'last_name' })
  lastName: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ type: 'date', nullable: true, name: 'hire_date' })
  hireDate: Date;

  @Column({ default: true, name: 'is_active' })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @BeforeInsert()
  @BeforeUpdate()
  async hashPassword() {
    if (this.password) {
      this.password = await bcrypt.hash(this.password, 10);
    }
  }

  async validatePassword(password: string): Promise<boolean> {
    return await bcrypt.compare(password, this.password);
  }
}
```

```typescript
// src/modules/production/entities/production-order.entity.ts
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  BeforeInsert
} from 'typeorm';
import { Product } from '../../products/entities/product.entity';
import { Customer } from '../../customers/entities/customer.entity';
import { User } from '../../users/entities/user.entity';
import { ProductionPhase } from './production-phase.entity';

export enum ProductionStatus {
  PENDING = 'pending',
  IN_DESIGN = 'in_design',
  IN_PRODUCTION = 'in_production',
  IN_SETTING = 'in_setting',
  IN_POLISHING = 'in_polishing',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

export enum Priority {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high',
  URGENT = 'urgent'
}

@Entity('production_orders')
export class ProductionOrder {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, name: 'order_number' })
  orderNumber: string;

  @ManyToOne(() => Product, { nullable: true })
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @Column({ nullable: true, name: 'product_id' })
  productId: number;

  @ManyToOne(() => Customer, { nullable: true })
  @JoinColumn({ name: 'customer_id' })
  customer: Customer;

  @Column({ nullable: true, name: 'customer_id' })
  customerId: number;

  @Column()
  quantity: number;

  @Column({
    type: 'enum',
    enum: ProductionStatus,
    default: ProductionStatus.PENDING
  })
  status: ProductionStatus;

  @Column({
    type: 'enum',
    enum: Priority,
    default: Priority.NORMAL
  })
  priority: Priority;

  @Column({ type: 'date', name: 'estimated_completion_date' })
  estimatedCompletionDate: Date;

  @Column({ type: 'date', nullable: true, name: 'actual_completion_date' })
  actualCompletionDate: Date;

  @Column({ nullable: true, name: 'qr_code_url' })
  qrCodeUrl: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'created_by' })
  createdBy: User;

  @Column({ name: 'created_by' })
  createdById: number;

  @OneToMany(() => ProductionPhase, phase => phase.productionOrder, {
    cascade: true
  })
  productionPhases: ProductionPhase[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @BeforeInsert()
  generateOrderNumber() {
    if (!this.orderNumber) {
      const year = new Date().getFullYear();
      const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
      this.orderNumber = `PO-${year}-${random}`;
    }
  }
}
```

### Additional Entities for Pricing and Margin Management

```typescript
// src/modules/pricing/entities/material-pricing.entity.ts
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('material_pricing')
export class MaterialPricing {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'enum',
    enum: ['gold', 'silver', 'platinum']
  })
  materialType: string;

  @Column()
  purity: string; // 18k, 24k, 925, etc.

  @Column({ nullable: true })
  color: string; // yellow, white, rose, green (for gold only)

  @Column({ type: 'decimal', precision: 10, scale: 3, name: 'price_per_gram' })
  pricePerGram: number; // Prix de référence global

  @ManyToOne(() => User)
  @JoinColumn({ name: 'updated_by' })
  updatedBy: User;

  @Column({ name: 'updated_by' })
  updatedById: number;

  @UpdateDateColumn({ name: 'last_updated' })
  lastUpdated: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
```

```typescript
// src/modules/pricing/entities/stone-pricing.entity.ts
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('stone_pricing')
export class StonePricing {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  categorie: string; // diamond, emerald, ruby, sapphire

  @Column()
  palier: string; // price tier

  @Column()
  clarte: string; // FL, IF, VVS1, etc.

  @Column()
  couleur: string; // D, E, F, G, etc. for diamonds

  @Column()
  coupe: string; // excellent, very_good, good, fair, poor

  @Column()
  forme: string; // round, princess, emerald, etc.

  @Column({ type: 'decimal', precision: 8, scale: 2, name: 'min_carat_weight' })
  minCaratWeight: number;

  @Column({ type: 'decimal', precision: 8, scale: 2, name: 'max_carat_weight' })
  maxCaratWeight: number;

  @Column({ type: 'decimal', precision: 10, scale: 3, name: 'price_per_carat' })
  pricePerCarat: number; // Prix de référence global

  @ManyToOne(() => User)
  @JoinColumn({ name: 'updated_by' })
  updatedBy: User;

  @Column({ name: 'updated_by' })
  updatedById: number;

  @UpdateDateColumn({ name: 'last_updated' })
  lastUpdated: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
```

```typescript
// src/modules/pricing/entities/price-history.entity.ts
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('price_history')
export class PriceHistory {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'enum',
    enum: ['material', 'stone'],
    name: 'price_type'
  })
  priceType: string;

  @Column({ nullable: true, name: 'material_type' })
  materialType: string;

  @Column({ nullable: true, name: 'stone_categorie' })
  stoneCategorie: string;

  @Column({ nullable: true })
  purity: string;

  @Column({ nullable: true })
  color: string;

  @Column({ nullable: true })
  clarte: string;

  @Column({ nullable: true })
  couleur: string;

  @Column({ type: 'decimal', precision: 10, scale: 3, name: 'old_price_per_unit' })
  oldPricePerUnit: number;

  @Column({ type: 'decimal', precision: 10, scale: 3, name: 'new_price_per_unit' })
  newPricePerUnit: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, name: 'change_percentage' })
  changePercentage: number;

  @Column({ type: 'text', nullable: true })
  reason: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'changed_by' })
  changedBy: User;

  @Column({ name: 'changed_by' })
  changedById: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
```

```typescript
// src/modules/margins/entities/margin-settings.entity.ts
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn
} from 'typeorm';
import { ProductCategory } from '../../products/entities/product-category.entity';

@Entity('margin_settings')
export class MarginSettings {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => ProductCategory, { nullable: true })
  @JoinColumn({ name: 'category_id' })
  category: ProductCategory;

  @Column({ nullable: true, name: 'category_id' })
  categoryId: number;

  @Column({ 
    type: 'decimal', 
    precision: 5, 
    scale: 2, 
    name: 'minimum_margin_percentage' 
  })
  minimumMarginPercentage: number; // Marge minimale

  @Column({ 
    type: 'decimal', 
    precision: 5, 
    scale: 2, 
    name: 'recommended_margin_percentage' 
  })
  recommendedMarginPercentage: number; // Marge recommandée

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
```

```typescript
// src/modules/margins/entities/margin-alert.entity.ts
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn
} from 'typeorm';
import { SalesOrder } from '../../sales/entities/sales-order.entity';
import { Product } from '../../products/entities/product.entity';
import { User } from '../../users/entities/user.entity';

@Entity('margin_alerts')
export class MarginAlert {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => SalesOrder)
  @JoinColumn({ name: 'sales_order_id' })
  salesOrder: SalesOrder;

  @Column({ name: 'sales_order_id' })
  salesOrderId: number;

  @ManyToOne(() => Product)
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @Column({ name: 'product_id' })
  productId: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, name: 'proposed_margin' })
  proposedMargin: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, name: 'minimum_margin' })
  minimumMargin: number;

  @Column({ type: 'decimal', precision: 5, scale: 2 })
  difference: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'sales_person_id' })
  salesPerson: User;

  @Column({ name: 'sales_person_id' })
  salesPersonId: number;

  @Column({
    type: 'enum',
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  })
  status: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'approved_by' })
  approvedBy: User;

  @Column({ nullable: true, name: 'approved_by' })
  approvedById: number;

  @Column({ type: 'text', nullable: true, name: 'approval_reason' })
  approvalReason: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @Column({ type: 'timestamp', nullable: true, name: 'resolved_at' })
  resolvedAt: Date;
}
```

```typescript
// src/modules/stones/entities/stone.entity.ts (Updated with French fields)
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn
} from 'typeorm';
import { Supplier } from '../../suppliers/entities/supplier.entity';

@Entity('stones')
export class Stone {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  categorie: string; // diamond, emerald, ruby, sapphire, other

  @Column()
  designation: string; // Désignation

  @Column()
  forme: string; // round, princess, emerald, cushion, oval, pear, marquise, radiant

  @Column()
  type: string; // natural, synthetic, lab_grown

  @Column()
  palier: string; // price tier/grade level

  @Column()
  couleur: string; // D, E, F, G, H, I, J, K, L, M, N for diamonds

  @Column({ type: 'decimal', precision: 8, scale: 2, name: 'poids_carats' })
  poidsCarats: number; // Poids en carats

  @Column({ type: 'decimal', precision: 10, scale: 3, name: 'prix_par_carat' })
  prixParCarat: number; // Prix de carat

  @Column()
  qualite: string; // Qualité: general quality grade

  @Column()
  clarte: string; // Clarté: FL, IF, VVS1, VVS2, VS1, VS2, SI1, SI2, I1, I2, I3

  @Column()
  coupe: string; // Coupe: Excellent, Very Good, Good, Fair, Poor

  @Column({ 
    type: 'decimal', 
    precision: 12, 
    scale: 3, 
    name: 'total_value',
    generatedType: 'STORED',
    asExpression: 'poids_carats * prix_par_carat'
  })
  totalValue: number; // Total: automatically calculated

  @Column({ nullable: true, name: 'num_certificat' })
  numCertificat: string; // Numéro de Certificat

  @Column({ nullable: true, name: 'certification_file' })
  certificationFile: string; // File path to certificate

  @ManyToOne(() => Supplier)
  @JoinColumn({ name: 'fournisseur_id' })
  fournisseur: Supplier;

  @Column({ name: 'fournisseur_id' })
  fournisseurId: number;

  @Column({ type: 'decimal', precision: 8, scale: 2, name: 'available_carats' })
  availableCarats: number; // Carats disponibles

  @Column({ type: 'date', name: 'purchase_date' })
  purchaseDate: Date;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
```

```typescript
// src/modules/materials/entities/material.entity.ts (Updated with color field)
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn
} from 'typeorm';
import { Supplier } from '../../suppliers/entities/supplier.entity';

@Entity('materials')
export class Material {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'enum',
    enum: ['gold', 'silver', 'platinum', 'other_metal'],
    name: 'material_type'
  })
  materialType: string;

  @Column()
  purity: string; // 18k, 24k, 925

  @Column({ nullable: true })
  color: string; // yellow, white, rose, green (for gold) - Couleur de l'or

  @Column({ type: 'decimal', precision: 10, scale: 3, name: 'quantity_grams' })
  quantityGrams: number;

  @Column({ type: 'decimal', precision: 10, scale: 3, name: 'cost_per_gram' })
  costPerGram: number; // Prix par gramme (from global settings)

  @ManyToOne(() => Supplier)
  @JoinColumn({ name: 'supplier_id' })
  supplier: Supplier;

  @Column({ name: 'supplier_id' })
  supplierId: number;

  @Column({ type: 'date', name: 'purchase_date' })
  purchaseDate: Date;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
```

### 2. DTOs (Data Transfer Objects)

```typescript
// src/modules/production/dto/create-production-order.dto.ts
import { IsInt, IsString, IsEnum, IsDate, IsOptional, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { Priority } from '../entities/production-order.entity';

export class CreateProductionOrderDto {
  @ApiProperty({ example: 45, description: 'Product ID' })
  @IsInt()
  productId: number;

  @ApiProperty({ example: 12, description: 'Customer ID', required: false })
  @IsOptional()
  @IsInt()
  customerId?: number;

  @ApiProperty({ example: 1, description: 'Quantity to produce' })
  @IsInt()
  @Min(1)
  quantity: number;

  @ApiProperty({ enum: Priority, example: Priority.HIGH })
  @IsEnum(Priority)
  priority: Priority;

  @ApiProperty({ example: '2025-03-01' })
  @Type(() => Date)
  @IsDate()
  estimatedCompletionDate: Date;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}
```

```typescript
// src/modules/production/dto/record-stone-usage.dto.ts
import { IsInt, IsString, IsBoolean, IsNumber, IsOptional, Min, ValidateIf } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RecordStoneUsageDto {
  @ApiProperty({ example: 78 })
  @IsInt()
  stoneId: number;

  @ApiProperty({ 
    example: 'diamond',
    enum: ['diamond', 'cubic_zirconia', 'emerald', 'ruby', 'sapphire', 'other']
  })
  @IsString()
  stoneType: string;

  @ApiProperty({ example: true, description: 'True if using full stones, false for carat amount' })
  @IsBoolean()
  isFullStone: boolean;

  @ApiProperty({ example: 0.5, required: false, description: 'Required if isFullStone is false' })
  @ValidateIf(o => !o.isFullStone)
  @IsNumber()
  @Min(0)
  caratWeight?: number;

  @ApiProperty({ example: 1, required: false, description: 'Required if isFullStone is true' })
  @ValidateIf(o => o.isFullStone)
  @IsInt()
  @Min(1)
  numberOfStones?: number;

  @ApiProperty({ example: 'Center stone for ring', required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}
```

### 3. Services

```typescript
// src/modules/production/services/production-phase.service.ts
import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { ProductionPhase, PhaseStatus } from '../entities/production-phase.entity';
import { ProductionOrder, ProductionStatus } from '../entities/production-order.entity';
import { StoneUsageDetail } from '../entities/stone-usage-detail.entity';
import { Stone } from '../../stones/entities/stone.entity';
import { RecordStoneUsageDto, CompletePhaseDto } from '../dto';

@Injectable()
export class ProductionPhaseService {
  constructor(
    @InjectRepository(ProductionPhase)
    private productionPhaseRepository: Repository<ProductionPhase>,
    
    @InjectRepository(ProductionOrder)
    private productionOrderRepository: Repository<ProductionOrder>,
    
    @InjectRepository(StoneUsageDetail)
    private stoneUsageRepository: Repository<StoneUsageDetail>,
    
    @InjectRepository(Stone)
    private stoneRepository: Repository<Stone>,
  ) {}

  async getTasksByUser(userId: number, statusFilter: string[]): Promise<ProductionPhase[]> {
    return await this.productionPhaseRepository.find({
      where: {
        assignedTo: userId,
        status: In(statusFilter as PhaseStatus[])
      },
      relations: {
        productionOrder: {
          product: true,
          customer: true
        }
      },
      order: {
        productionOrder: {
          priority: 'DESC'
        },
        createdAt: 'ASC'
      }
    });
  }

  async findOne(id: number): Promise<ProductionPhase> {
    const phase = await this.productionPhaseRepository.findOne({
      where: { id },
      relations: ['productionOrder']
    });

    if (!phase) {
      throw new HttpException('Phase not found', HttpStatus.NOT_FOUND);
    }

    return phase;
  }

  async startPhase(id: number): Promise<ProductionPhase> {
    const phase = await this.findOne(id);
    
    if (phase.status !== PhaseStatus.PENDING) {
      throw new HttpException(
        `Cannot start phase with status: ${phase.status}`,
        HttpStatus.BAD_REQUEST
      );
    }

    phase.status = PhaseStatus.IN_PROGRESS;
    phase.startDate = new Date();
    
    return await this.productionPhaseRepository.save(phase);
  }

  async recordStoneUsage(
    phaseId: number,
    dto: RecordStoneUsageDto,
    userId: number
  ): Promise<StoneUsageDetail> {
    const phase = await this.findOne(phaseId);
    const stone = await this.stoneRepository.findOne({ 
      where: { id: dto.stoneId } 
    });
    
    if (!stone) {
      throw new HttpException('Stone not found', HttpStatus.NOT_FOUND);
    }
    
    // Calculate carat weight
    let actualCaratWeight: number;
    if (dto.isFullStone) {
      if (!dto.numberOfStones) {
        throw new HttpException(
          'numberOfStones is required when isFullStone is true',
          HttpStatus.BAD_REQUEST
        );
      }
      actualCaratWeight = stone.caratPerStone * dto.numberOfStones;
    } else {
      if (!dto.caratWeight) {
        throw new HttpException(
          'caratWeight is required when isFullStone is false',
          HttpStatus.BAD_REQUEST
        );
      }
      actualCaratWeight = dto.caratWeight;
    }
    
    // Check availability
    if (stone.availableCarats < actualCaratWeight) {
      throw new HttpException(
        `Insufficient stone inventory. Available: ${stone.availableCarats} carats, Required: ${actualCaratWeight} carats`,
        HttpStatus.BAD_REQUEST
      );
    }
    
    const totalCost = actualCaratWeight * stone.costPerCarat;
    
    // Create usage record
    const usage = this.stoneUsageRepository.create({
      productionOrderId: phase.productionOrderId,
      productionPhaseId: phaseId,
      stoneId: dto.stoneId,
      stoneType: dto.stoneType,
      isFullStone: dto.isFullStone,
      caratWeight: actualCaratWeight,
      numberOfStones: dto.isFullStone ? dto.numberOfStones : null,
      costPerCarat: stone.costPerCarat,
      totalCost,
      recordedBy: userId,
      notes: dto.notes
    });
    
    await this.stoneUsageRepository.save(usage);
    
    // Update inventory
    stone.availableCarats -= actualCaratWeight;
    await this.stoneRepository.save(stone);
    
    return usage;
  }

  async completePhase(
    phaseId: number,
    dto: CompletePhaseDto,
    userId: number
  ): Promise<{ completedPhase: ProductionPhase; nextPhase: ProductionPhase }> {
    const phase = await this.findOne(phaseId);
    
    if (phase.status !== PhaseStatus.IN_PROGRESS) {
      throw new HttpException(
        `Cannot complete phase with status: ${phase.status}`,
        HttpStatus.BAD_REQUEST
      );
    }
    
    // Update phase
    phase.status = PhaseStatus.COMPLETED;
    phase.endDate = new Date();
    phase.actualHours = dto.actualHours;
    phase.notes = dto.notes;
    
    await this.productionPhaseRepository.save(phase);
    
    // Activate next phase
    const phaseOrder = ['design', 'creation', 'stone_setting', 'polishing'];
    const currentIndex = phaseOrder.indexOf(phase.phaseName);
    
    let nextPhase = null;
    let newOrderStatus: ProductionStatus;

    if (currentIndex < phaseOrder.length - 1) {
      const nextPhaseName = phaseOrder[currentIndex + 1];
      nextPhase = await this.productionPhaseRepository.findOne({
        where: {
          productionOrderId: phase.productionOrderId,
          phaseName: nextPhaseName
        }
      });
      
      if (nextPhase) {
        nextPhase.status = PhaseStatus.PENDING;
        await this.productionPhaseRepository.save(nextPhase);
      }

      // Update order status based on next phase
      const statusMap = {
        'creation': ProductionStatus.IN_PRODUCTION,
        'stone_setting': ProductionStatus.IN_SETTING,
        'polishing': ProductionStatus.IN_POLISHING
      };
      newOrderStatus = statusMap[nextPhaseName] || phase.productionOrder.status;
    } else {
      // Last phase - mark order as completed
      newOrderStatus = ProductionStatus.COMPLETED;
    }

    await this.productionOrderRepository.update(
      { id: phase.productionOrderId },
      {
        status: newOrderStatus,
        ...(newOrderStatus === ProductionStatus.COMPLETED && {
          actualCompletionDate: new Date()
        })
      }
    );
    
    return {
      completedPhase: phase,
      nextPhase
    };
  }
}
```

### 4. Controllers

```typescript
// src/modules/production/controllers/production-phase.controller.ts
import { 
  Controller, 
  Get, 
  Post, 
  Param, 
  Body, 
  Query, 
  UseGuards,
  Request,
  ParseIntPipe
} from '@nestjs/common';
import { 
  ApiTags, 
  ApiOperation, 
  ApiBearerAuth, 
  ApiResponse,
  ApiQuery 
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { ProductionPhaseService } from '../services/production-phase.service';
import { RecordStoneUsageDto, CompletePhaseDto } from '../dto';
import { UserRole } from '../../users/entities/user.entity';

@ApiTags('production-phases')
@Controller('production-phases')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class ProductionPhaseController {
  constructor(
    private readonly productionPhaseService: ProductionPhaseService
  ) {}

  @Get('my-tasks')
  @ApiOperation({ summary: 'Get tasks assigned to current user' })
  @ApiQuery({ name: 'status', required: false, example: 'pending,in_progress' })
  @ApiResponse({ 
    status: 200, 
    description: 'Tasks retrieved successfully'
  })
  async getMyTasks(
    @Request() req,
    @Query('status') status?: string
  ) {
    const userId = req.user.id;
    const statusFilter = status ? status.split(',') : ['pending', 'in_progress'];
    
    const tasks = await this.productionPhaseService.getTasksByUser(
      userId,
      statusFilter
    );
    
    return {
      success: true,
      data: tasks
    };
  }

  @Post(':id/start')
  @ApiOperation({ summary: 'Start a production phase' })
  @ApiResponse({ status: 200, description: 'Phase started successfully' })
  @ApiResponse({ status: 403, description: 'Not authorized' })
  @ApiResponse({ status: 404, description: 'Phase not found' })
  async startPhase(
    @Param('id', ParseIntPipe) id: number,
    @Request() req
  ) {
    const userId = req.user.id;
    const phase = await this.productionPhaseService.findOne(id);
    
    // Authorization check
    if (phase.assignedTo !== userId) {
      return {
        success: false,
        error: {
          message: 'Not authorized to start this phase'
        }
      };
    }
    
    const updatedPhase = await this.productionPhaseService.startPhase(id);
    
    return {
      success: true,
      message: 'Phase started successfully',
      data: updatedPhase
    };
  }

  @Post(':id/stones')
  @ApiOperation({ summary: 'Record stone usage for a phase' })
  @ApiResponse({ status: 201, description: 'Stone usage recorded successfully' })
  @Roles(UserRole.STONE_SETTER, UserRole.CRAFTSMAN, UserRole.MANAGER, UserRole.ADMIN)
  async recordStoneUsage(
    @Param('id', ParseIntPipe) id: number,
    @Body() recordStoneUsageDto: RecordStoneUsageDto,
    @Request() req
  ) {
    const usage = await this.productionPhaseService.recordStoneUsage(
      id,
      recordStoneUsageDto,
      req.user.id
    );
    
    return {
      success: true,
      message: 'Stone usage recorded successfully',
      data: usage
    };
  }

  @Post(':id/complete')
  @ApiOperation({ summary: 'Complete a production phase' })
  @ApiResponse({ status: 200, description: 'Phase completed successfully' })
  async completePhase(
    @Param('id', ParseIntPipe) id: number,
    @Body() completePhaseDto: CompletePhaseDto,
    @Request() req
  ) {
    const result = await this.productionPhaseService.completePhase(
      id,
      completePhaseDto,
      req.user.id
    );
    
    return {
      success: true,
      message: 'Phase completed successfully',
      data: result
    };
  }
}
```

### 5. Guards and Decorators

```typescript
// src/common/decorators/roles.decorator.ts
import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../../modules/users/entities/user.entity';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
```

```typescript
// src/common/guards/roles.guard.ts
import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { UserRole } from '../../modules/users/entities/user.entity';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()]
    );

    if (!requiredRoles) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();
    return requiredRoles.some((role) => user.role === role);
  }
}
```

### 6. File Upload Module

```typescript
// src/modules/attachments/services/file-upload.service.ts
import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { extname, join } from 'path';
import { existsSync, mkdirSync } from 'fs';
import { unlink } from 'fs/promises';
import * as sharp from 'sharp';

@Injectable()
export class FileUploadService {
  private readonly uploadDir: string;
  private readonly allowedMimeTypes = [
    'image/jpeg',
    'image/png',
    'image/heic',
    'application/pdf'
  ];
  private readonly maxFileSize: number;

  constructor(private configService: ConfigService) {
    this.uploadDir = this.configService.get<string>('UPLOAD_DIR') || './uploads';
    this.maxFileSize = this.configService.get<number>('MAX_FILE_SIZE') || 10485760;
    this.ensureUploadDirectories();
  }

  private ensureUploadDirectories() {
    const year = new Date().getFullYear().toString();
    const month = (new Date().getMonth() + 1).toString().padStart(2, '0');
    
    const dirs = [
      join(this.uploadDir, year, month),
      join(this.uploadDir, year, month, 'thumbnails'),
      join(this.uploadDir, 'qr-codes')
    ];

    dirs.forEach(dir => {
      if (!existsSync(dir)) {
        mkdirSync(dir, { recursive: true });
      }
    });
  }

  validateFile(file: Express.Multer.File): void {
    if (!this.allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        'Invalid file type. Only JPEG, PNG, HEIC, and PDF allowed.'
      );
    }

    if (file.size > this.maxFileSize) {
      throw new BadRequestException(
        `File size exceeds maximum of ${this.maxFileSize / 1024 / 1024}MB`
      );
    }
  }

  async generateThumbnail(
    filePath: string,
    thumbnailPath: string
  ): Promise<void> {
    await sharp(filePath)
      .resize(300, 300, {
        fit: 'inside',
        withoutEnlargement: true
      })
      .jpeg({ quality: 80 })
      .toFile(thumbnailPath);
  }

  async compressImage(filePath: string): Promise<void> {
    const tempPath = filePath + '.temp';
    
    await sharp(filePath)
      .jpeg({ quality: 85, progressive: true })
      .toFile(tempPath);
    
    await unlink(filePath);
    await sharp(tempPath).toFile(filePath);
    await unlink(tempPath);
  }

  async deleteFile(filePath: string): Promise<void> {
    try {
      await unlink(filePath);
    } catch (error) {
      // File might not exist, ignore error
      console.warn(`Failed to delete file: ${filePath}`);
    }
  }
}
```

---

## Angular Frontend Architecture

### Project Structure
```
/frontend/src/app
├── core/                      # Singleton services, guards
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── api.service.ts
│   │   └── storage.service.ts
│   ├── guards/
│   │   ├── auth.guard.ts
│   │   └── role.guard.ts
│   ├── interceptors/
│   │   ├── auth.interceptor.ts
│   │   └── error.interceptor.ts
│   └── models/
│       ├── user.model.ts
│       └── production-order.model.ts
├── shared/                    # Shared components
│   ├── components/
│   │   ├── header/
│   │   ├── sidebar/
│   │   └── loader/
│   ├── directives/
│   └── pipes/
│       └── currency.pipe.ts
├── features/                  # Feature modules
│   ├── auth/
│   ├── dashboard/
│   ├── production/
│   │   ├── components/
│   │   ├── services/
│   │   ├── store/
│   │   └── production.module.ts
│   ├── inventory/
│   ├── sales/
│   ├── reports/
│   └── worker-portal/
│       ├── components/
│       │   ├── my-tasks/
│       │   ├── task-details/
│       │   ├── barcode-scanner/
│       │   └── photo-upload/
│       ├── services/
│       └── worker-portal.module.ts
└── layouts/
    ├── admin-layout/
    └── worker-layout/
```

### Angular Code Examples

#### 1. Services

```typescript
// src/app/core/services/api.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  get<T>(endpoint: string, params?: any): Observable<T> {
    let httpParams = new HttpParams();
    
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key] !== null && params[key] !== undefined) {
          httpParams = httpParams.append(key, params[key].toString());
        }
      });
    }

    return this.http.get<T>(`${this.apiUrl}/${endpoint}`, { params: httpParams });
  }

  post<T>(endpoint: string, data: any): Observable<T> {
    return this.http.post<T>(`${this.apiUrl}/${endpoint}`, data);
  }

  put<T>(endpoint: string, data: any): Observable<T> {
    return this.http.put<T>(`${this.apiUrl}/${endpoint}`, data);
  }

  delete<T>(endpoint: string): Observable<T> {
    return this.http.delete<T>(`${this.apiUrl}/${endpoint}`);
  }

  uploadFile<T>(endpoint: string, formData: FormData): Observable<T> {
    return this.http.post<T>(`${this.apiUrl}/${endpoint}`, formData);
  }
}
```

```typescript
// src/app/features/production/services/production-phase.service.ts
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
import { 
  ProductionPhase, 
  RecordStoneUsageDto, 
  CompletePhaseDto 
} from '../models';

@Injectable({
  providedIn: 'root'
})
export class ProductionPhaseService {
  private endpoint = 'production-phases';

  constructor(private api: ApiService) {}

  getMyTasks(status?: string): Observable<any> {
    const params = status ? { status } : {};
    return this.api.get(`${this.endpoint}/my-tasks`, params);
  }

  startPhase(phaseId: number): Observable<any> {
    return this.api.post(`${this.endpoint}/${phaseId}/start`, {});
  }

  recordStoneUsage(
    phaseId: number,
    data: RecordStoneUsageDto
  ): Observable<any> {
    return this.api.post(`${this.endpoint}/${phaseId}/stones`, data);
  }

  completePhase(
    phaseId: number,
    data: CompletePhaseDto
  ): Observable<any> {
    return this.api.post(`${this.endpoint}/${phaseId}/complete`, data);
  }
}
```

#### 2. Components

```typescript
// src/app/features/worker-portal/components/my-tasks/my-tasks.component.ts
import { Component, OnInit } from '@angular/core';
import { ProductionPhaseService } from '../../../production/services/production-phase.service';
import { ProductionPhase } from '../../../production/models';

@Component({
  selector: 'app-my-tasks',
  templateUrl: './my-tasks.component.html',
  styleUrls: ['./my-tasks.component.scss']
})
export class MyTasksComponent implements OnInit {
  tasks: ProductionPhase[] = [];
  loading = false;
  displayedColumns: string[] = [
    'orderNumber',
    'productName',
    'phase',
    'priority',
    'status',
    'estimatedHours',
    'dueDate',
    'actions'
  ];

  constructor(
    private productionPhaseService: ProductionPhaseService
  ) {}

  ngOnInit(): void {
    this.loadTasks();
  }

  loadTasks(): void {
    this.loading = true;
    this.productionPhaseService.getMyTasks('pending,in_progress')
      .subscribe({
        next: (response) => {
          this.tasks = response.data;
          this.loading = false;
        },
        error: (error) => {
          console.error('Failed to load tasks', error);
          this.loading = false;
        }
      });
  }

  startTask(phaseId: number): void {
    this.productionPhaseService.startPhase(phaseId)
      .subscribe({
        next: () => {
          this.loadTasks();
          // Show success message
        },
        error: (error) => {
          console.error('Failed to start task', error);
          // Show error message
        }
      });
  }

  getPriorityClass(priority: string): string {
    const classes = {
      'low': 'priority-low',
      'normal': 'priority-normal',
      'high': 'priority-high',
      'urgent': 'priority-urgent'
    };
    return classes[priority] || 'priority-normal';
  }

  getStatusClass(status: string): string {
    const classes = {
      'pending': 'status-pending',
      'in_progress': 'status-in-progress',
      'completed': 'status-completed'
    };
    return classes[status] || '';
  }
}
```

```html
<!-- src/app/features/worker-portal/components/my-tasks/my-tasks.component.html -->
<div class="my-tasks-container">
  <h2>My Tasks</h2>

  <mat-spinner *ngIf="loading"></mat-spinner>

  <table mat-table [dataSource]="tasks" *ngIf="!loading" class="tasks-table">
    <!-- Order Number Column -->
    <ng-container matColumnDef="orderNumber">
      <th mat-header-cell *matHeaderCellDef>Order Number</th>
      <td mat-cell *matCellDef="let task">
        {{ task.productionOrder.orderNumber }}
      </td>
    </ng-container>

    <!-- Product Name Column -->
    <ng-container matColumnDef="productName">
      <th mat-header-cell *matHeaderCellDef>Product</th>
      <td mat-cell *matCellDef="let task">
        {{ task.productionOrder.product?.name }}
      </td>
    </ng-container>

    <!-- Phase Column -->
    <ng-container matColumnDef="phase">
      <th mat-header-cell *matHeaderCellDef>Phase</th>
      <td mat-cell *matCellDef="let task">
        {{ task.phaseName | titlecase }}
      </td>
    </ng-container>

    <!-- Priority Column -->
    <ng-container matColumnDef="priority">
      <th mat-header-cell *matHeaderCellDef>Priority</th>
      <td mat-cell *matCellDef="let task">
        <span [class]="getPriorityClass(task.productionOrder.priority)">
          {{ task.productionOrder.priority | uppercase }}
        </span>
      </td>
    </ng-container>

    <!-- Status Column -->
    <ng-container matColumnDef="status">
      <th mat-header-cell *matHeaderCellDef>Status</th>
      <td mat-cell *matCellDef="let task">
        <span [class]="getStatusClass(task.status)">
          {{ task.status | titlecase }}
        </span>
      </td>
    </ng-container>

    <!-- Estimated Hours Column -->
    <ng-container matColumnDef="estimatedHours">
      <th mat-header-cell *matHeaderCellDef>Est. Hours</th>
      <td mat-cell *matCellDef="let task">
        {{ task.estimatedHours }}h
      </td>
    </ng-container>

    <!-- Due Date Column -->
    <ng-container matColumnDef="dueDate">
      <th mat-header-cell *matHeaderCellDef>Due Date</th>
      <td mat-cell *matCellDef="let task">
        {{ task.productionOrder.estimatedCompletionDate | date:'shortDate' }}
      </td>
    </ng-container>

    <!-- Actions Column -->
    <ng-container matColumnDef="actions">
      <th mat-header-cell *matHeaderCellDef>Actions</th>
      <td mat-cell *matCellDef="let task">
        <button 
          mat-raised-button 
          color="primary"
          *ngIf="task.status === 'pending'"
          (click)="startTask(task.id)">
          <mat-icon>play_arrow</mat-icon>
          Start
        </button>
        <button 
          mat-raised-button 
          color="accent"
          *ngIf="task.status === 'in_progress'"
          [routerLink]="['/worker/task', task.id]">
          <mat-icon>check</mat-icon>
          Complete
        </button>
      </td>
    </ng-container>

    <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
    <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
  </table>

  <div *ngIf="!loading && tasks.length === 0" class="no-tasks">
    <mat-icon>inbox</mat-icon>
    <p>No tasks assigned to you at the moment</p>
  </div>
</div>
```

#### 3. Barcode Scanner Component

```typescript
// src/app/features/worker-portal/components/barcode-scanner/barcode-scanner.component.ts
import { Component, OnInit, OnDestroy, Output, EventEmitter } from '@angular/core';
import { Html5Qrcode } from 'html5-qrcode';

@Component({
  selector: 'app-barcode-scanner',
  templateUrl: './barcode-scanner.component.html',
  styleUrls: ['./barcode-scanner.component.scss']
})
export class BarcodeScannerComponent implements OnInit, OnDestroy {
  @Output() scanSuccess = new EventEmitter<string>();
  @Output() scanError = new EventEmitter<string>();

  private html5QrCode: Html5Qrcode;
  isScanning = false;
  errorMessage: string;

  ngOnInit(): void {
    this.html5QrCode = new Html5Qrcode('qr-reader');
  }

  startScanning(): void {
    this.isScanning = true;
    this.errorMessage = null;

    this.html5QrCode.start(
      { facingMode: 'environment' },
      {
        fps: 10,
        qrbox: { width: 250, height: 250 }
      },
      (decodedText, decodedResult) => {
        this.onScanSuccess(decodedText);
      },
      (errorMessage) => {
        // Scan error, ignore continuous errors
      }
    ).catch((err) => {
      this.errorMessage = 'Failed to start camera';
      this.isScanning = false;
    });
  }

  stopScanning(): void {
    if (this.html5QrCode && this.isScanning) {
      this.html5QrCode.stop().then(() => {
        this.isScanning = false;
      }).catch((err) => {
        console.error('Failed to stop scanning', err);
      });
    }
  }

  private onScanSuccess(decodedText: string): void {
    this.stopScanning();
    this.scanSuccess.emit(decodedText);
  }

  ngOnDestroy(): void {
    this.stopScanning();
  }
}
```

```html
<!-- src/app/features/worker-portal/components/barcode-scanner/barcode-scanner.component.html -->
<mat-card>
  <mat-card-header>
    <mat-card-title>Scan Barcode/QR Code</mat-card-title>
  </mat-card-header>

  <mat-card-content>
    <div *ngIf="errorMessage" class="error-message">
      <mat-icon>error</mat-icon>
      <p>{{ errorMessage }}</p>
    </div>

    <div *ngIf="!isScanning" class="scanner-controls">
      <button 
        mat-raised-button 
        color="primary" 
        (click)="startScanning()">
        <mat-icon>qr_code_scanner</mat-icon>
        Start Scanner
      </button>
    </div>

    <div *ngIf="isScanning">
      <div id="qr-reader"></div>
      <button 
        mat-raised-button 
        color="warn" 
        (click)="stopScanning()"
        class="stop-button">
        <mat-icon>stop</mat-icon>
        Stop Scanner
      </button>
    </div>
  </mat-card-content>
</mat-card>
```

#### 4. Photo Upload Component

```typescript
// src/app/features/worker-portal/components/photo-upload/photo-upload.component.ts
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { AttachmentService } from '../../../production/services/attachment.service';

@Component({
  selector: 'app-photo-upload',
  templateUrl: './photo-upload.component.html',
  styleUrls: ['./photo-upload.component.scss']
})
export class PhotoUploadComponent {
  @Input() productionOrderId: number;
  @Input() phaseId: number;
  @Input() attachmentType: string;
  @Output() uploadComplete = new EventEmitter<any>();

  selectedFiles: File[] = [];
  previews: string[] = [];
  uploading = false;

  constructor(private attachmentService: AttachmentService) {}

  onFilesSelected(event: any): void {
    const files: FileList = event.target.files;
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      
      if (file.type.startsWith('image/')) {
        this.selectedFiles.push(file);
        
        // Generate preview
        const reader = new FileReader();
        reader.onload = (e: any) => {
          this.previews.push(e.target.result);
        };
        reader.readAsDataURL(file);
      }
    }
  }

  captureFromCamera(): void {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.capture = 'environment';
    
    input.onchange = (event: any) => {
      if (event.target.files && event.target.files[0]) {
        const file = event.target.files[0];
        this.selectedFiles.push(file);
        
        const reader = new FileReader();
        reader.onload = (e: any) => {
          this.previews.push(e.target.result);
        };
        reader.readAsDataURL(file);
      }
    };
    
    input.click();
  }

  removeFile(index: number): void {
    this.selectedFiles.splice(index, 1);
    this.previews.splice(index, 1);
  }

  uploadFiles(): void {
    if (this.selectedFiles.length === 0) {
      return;
    }

    this.uploading = true;
    const formData = new FormData();
    
    this.selectedFiles.forEach(file => {
      formData.append('files', file);
    });
    
    formData.append('attachmentType', this.attachmentType);
    if (this.phaseId) {
      formData.append('phaseId', this.phaseId.toString());
    }

    this.attachmentService.uploadAttachments(
      this.productionOrderId,
      formData
    ).subscribe({
      next: (response) => {
        this.uploading = false;
        this.selectedFiles = [];
        this.previews = [];
        this.uploadComplete.emit(response.data);
      },
      error: (error) => {
        this.uploading = false;
        console.error('Upload failed', error);
      }
    });
  }
}
```

```html
<!-- photo-upload.component.html -->
<mat-card>
  <mat-card-header>
    <mat-card-title>Upload Photos</mat-card-title>
  </mat-card-header>

  <mat-card-content>
    <div class="upload-area">
      <input 
        type="file" 
        #fileInput
        multiple 
        accept="image/*"
        (change)="onFilesSelected($event)"
        style="display: none">
      
      <button 
        mat-raised-button 
        (click)="fileInput.click()">
        <mat-icon>upload</mat-icon>
        Select Photos
      </button>

      <button 
        mat-raised-button 
        color="accent"
        (click)="captureFromCamera()">
        <mat-icon>camera_alt</mat-icon>
        Take Photo
      </button>
    </div>

    <div class="preview-grid" *ngIf="previews.length > 0">
      <div 
        *ngFor="let preview of previews; let i = index" 
        class="preview-item">
        <img [src]="preview" alt="Preview">
        <button 
          mat-icon-button 
          color="warn"
          (click)="removeFile(i)">
          <mat-icon>close</mat-icon>
        </button>
      </div>
    </div>

    <button 
      mat-raised-button 
      color="primary"
      [disabled]="selectedFiles.length === 0 || uploading"
      (click)="uploadFiles()">
      <mat-spinner 
        *ngIf="uploading" 
        diameter="20">
      </mat-spinner>
      <span *ngIf="!uploading">Upload {{ selectedFiles.length }} Photo(s)</span>
      <span *ngIf="uploading">Uploading...</span>
    </button>
  </mat-card-content>
</mat-card>
```

#### 5. HTTP Interceptors

```typescript
// src/app/core/interceptors/auth.interceptor.ts
import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from '../services/auth.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private authService: AuthService) {}

  intercept(
    request: HttpRequest<unknown>,
    next: HttpHandler
  ): Observable<HttpEvent<unknown>> {
    const token = this.authService.getToken();

    if (token) {
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
    }

    return next.handle(request);
  }
}
```

```typescript
// src/app/core/interceptors/error.interceptor.ts
import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  constructor(
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  intercept(
    request: HttpRequest<unknown>,
    next: HttpHandler
  ): Observable<HttpEvent<unknown>> {
    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        let errorMessage = 'An error occurred';

        if (error.error instanceof ErrorEvent) {
          // Client-side error
          errorMessage = error.error.message;
        } else {
          // Server-side error
          if (error.status === 401) {
            this.router.navigate(['/auth/login']);
            errorMessage = 'Session expired. Please login again.';
          } else if (error.status === 403) {
            errorMessage = 'You do not have permission to perform this action.';
          } else if (error.error?.error?.message) {
            errorMessage = error.error.error.message;
          }
        }

        this.snackBar.open(errorMessage, 'Close', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });

        return throwError(() => error);
      })
    );
  }
}
```

---

## Configuration Files

### NestJS Main Configuration

```typescript
// src/main.ts
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import * as helmet from 'helmet';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Global prefix
  app.setGlobalPrefix('api/v1');

  // Security
  app.use(helmet());

  // CORS
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:4200',
    credentials: true
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true
      }
    })
  );

  // Swagger documentation
  const config = new DocumentBuilder()
    .setTitle('Jewelry Shop Management API')
    .setDescription('API for managing jewelry shop operations')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(process.env.PORT || 3000);
  console.log(`Application is running on: ${await app.getUrl()}`);
}

bootstrap();
```

### Angular App Module

```typescript
// src/app/app.module.ts
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';

// Material
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBarModule } from '@angular/material/snack-bar';

// NgRx
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';

// Interceptors
import { AuthInterceptor } from './core/interceptors/auth.interceptor';
import { ErrorInterceptor } from './core/interceptors/error.interceptor';

import { environment } from '../environments/environment';

@NgModule({
  declarations: [
    AppComponent
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    HttpClientModule,
    AppRoutingModule,
    
    // Material modules
    MatToolbarModule,
    MatSidenavModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
    
    // NgRx
    StoreModule.forRoot({}),
    EffectsModule.forRoot([]),
    StoreDevtoolsModule.instrument({
      maxAge: 25,
      logOnly: environment.production
    })
  ],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: ErrorInterceptor,
      multi: true
    }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
```

---

This document provides comprehensive NestJS and Angular implementations for the jewelry management system, including complete code examples for all major components, services, guards, and interceptors.
