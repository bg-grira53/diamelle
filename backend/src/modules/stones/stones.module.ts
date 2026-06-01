import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Stone } from './entities/stone.entity';
import { UserInventory } from '../inventory/entities/user-inventory.entity';
import { StonesService } from './stones.service';
import { StonesController } from './stones.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Stone, UserInventory])],
  providers: [StonesService],
  controllers: [StonesController],
  exports: [StonesService],
})
export class StonesModule {}
