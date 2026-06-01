import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SalesOrder } from './entities/sales-order.entity';
import { SalesOrderItem } from './entities/sales-order-item.entity';
import { SalesService } from './sales.service';
import { SalesController } from './sales.controller';
import { Product } from '../products/entities/product.entity';
import { ProductionOrder } from '../production/entities/production-order.entity';

@Module({
  imports: [TypeOrmModule.forFeature([SalesOrder, SalesOrderItem, Product, ProductionOrder])],
  providers: [SalesService],
  controllers: [SalesController],
  exports: [SalesService],
})
export class SalesModule {}
