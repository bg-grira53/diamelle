import { Controller, Get, Post, Put, Delete, Param, Query, Body, ParseIntPipe, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SalesService } from './sales.service';
import { SalesOrder } from './entities/sales-order.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('sales-orders')
@Controller('sales-orders')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class SalesController {
  constructor(private readonly salesService: SalesService) {}

  @Get()
  @ApiOperation({ summary: 'Get all sales orders' })
  findAll(@Query('status') status?: string, @Query('customerId') customerId?: number): Promise<SalesOrder[]> {
    return this.salesService.findAll({ status, customerId });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get sales order by ID' })
  findOne(@Param('id', ParseIntPipe) id: number): Promise<SalesOrder> {
    return this.salesService.findById(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create sales order' })
  create(@Body() data: Partial<SalesOrder>): Promise<SalesOrder> {
    return this.salesService.create(data);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update sales order' })
  update(@Param('id', ParseIntPipe) id: number, @Body() data: Partial<SalesOrder>): Promise<SalesOrder> {
    return this.salesService.update(id, data);
  }

  @Post(':id/calculate')
  @ApiOperation({ summary: 'Calculate order totals' })
  calculate(@Param('id', ParseIntPipe) id: number): Promise<SalesOrder> {
    return this.salesService.calculateTotals(id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete sales order' })
  delete(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.salesService.delete(id);
  }

  @Post(':id/confirm')
  @ApiOperation({ summary: 'Confirm sales order - creates production orders if needed' })
  confirm(
    @Param('id', ParseIntPipe) id: number,
    @Body() data: { userId: number }
  ): Promise<SalesOrder> {
    return this.salesService.confirmOrder(id, data.userId);
  }

  @Post(':id/deliver')
  @ApiOperation({ summary: 'Deliver sales order - marks production as sold' })
  deliver(@Param('id', ParseIntPipe) id: number): Promise<SalesOrder> {
    return this.salesService.deliverOrder(id);
  }

  @Get(':id/production-status')
  @ApiOperation({ summary: 'Get production status for order items' })
  getProductionStatus(@Param('id', ParseIntPipe) id: number): Promise<any> {
    return this.salesService.getProductionStatus(id);
  }
}
