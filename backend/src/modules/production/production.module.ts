import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductionOrder } from './entities/production-order.entity';
import { ProductionPhase } from './entities/production-phase.entity';
import { ProductionMaterial } from './entities/production-material.entity';
import { ProductionStone } from './entities/production-stone.entity';
import { PhaseHistory } from './entities/phase-history.entity';
import { Material } from '../materials/entities/material.entity';
import { Stone } from '../stones/entities/stone.entity';
import { UserInventory } from '../inventory/entities/user-inventory.entity';
import { ProductionService } from './production.service';
import { ProductionController } from './production.controller';
import { AuthModule } from '../auth/auth.module';
import { InventoryModule } from '../inventory/inventory.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ProductionOrder, 
      ProductionPhase,
      ProductionMaterial,
      ProductionStone,
      PhaseHistory,
      Material,
      Stone,
      UserInventory
    ]),
    AuthModule,
    InventoryModule
  ],
  providers: [ProductionService],
  controllers: [ProductionController],
  exports: [ProductionService],
})
export class ProductionModule {}
