import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserInventory } from './entities/user-inventory.entity';
import { InventoryRequest } from './entities/inventory-request.entity';
import { AdminInventory } from './entities/admin-inventory.entity';
import { PhaseHistory } from '../production/entities/phase-history.entity';
import { Material } from '../materials/entities/material.entity';
import { Stone } from '../stones/entities/stone.entity';
import { InventoryService } from './inventory.service';
import { InventoryController } from './inventory.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([UserInventory, InventoryRequest, AdminInventory, PhaseHistory, Material, Stone]),
    AuthModule,
  ],
  providers: [InventoryService],
  controllers: [InventoryController],
  exports: [InventoryService],
})
export class InventoryModule {}
