import { Controller, Get, Post, Put, Delete, Body, Param, Query, ParseIntPipe, UseGuards, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ProductionService } from './production.service';
import { ProductionOrder } from './entities/production-order.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('production-orders')
@Controller('production-orders')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ProductionController {
  constructor(private readonly productionService: ProductionService) {}

  @Get()
  @ApiOperation({ summary: 'Get all production orders' })
  findAll(
    @Query('status') status?: string,
    @Query('priority') priority?: string,
    @CurrentUser() user?: any
  ): Promise<ProductionOrder[]> {
    return this.productionService.findAllOrders({ status, priority }, user);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get production order by ID' })
  findOne(@Param('id', ParseIntPipe) id: number): Promise<ProductionOrder> {
    return this.productionService.findOrderById(id);
  }

  @Get(':id/details')
  @ApiOperation({ summary: 'Get production order with materials' })
  getDetails(@Param('id', ParseIntPipe) id: number): Promise<ProductionOrder> {
    return this.productionService.getOrderWithMaterials(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create production order' })
  create(@Body() data: Partial<ProductionOrder>): Promise<ProductionOrder> {
    return this.productionService.createOrder(data);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update production order' })
  update(@Param('id', ParseIntPipe) id: number, @Body() data: Partial<ProductionOrder>): Promise<ProductionOrder> {
    return this.productionService.updateOrder(id, data);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Cancel production order' })
  remove(@Param('id', ParseIntPipe) id: number): Promise<ProductionOrder> {
    return this.productionService.updateOrder(id, { status: 'cancelled' as any });
  }

  @Post(':id/assign')
  @ApiOperation({ summary: 'Assign order to a craftsman' })
  assign(
    @Param('id', ParseIntPipe) orderId: number,
    @Body() data: { craftsmanId: number }
  ) {
    return this.productionService.assignToCraftsman(orderId, data.craftsmanId);
  }

  @Post(':id/start')
  @ApiOperation({ summary: 'Start production with initial gold weight' })
  start(
    @Param('id', ParseIntPipe) orderId: number,
    @Body() data: { userId: number; initialGoldWeight?: number }
  ) {
    return this.productionService.startProduction(orderId, data.userId, data.initialGoldWeight);
  }

  @Post(':id/dispatch')
  @ApiOperation({ summary: 'Dispatch to next phase/user' })
  dispatch(
    @Param('id', ParseIntPipe) orderId: number,
    @CurrentUser() user: any,
    @Body() data: {
      userId: number;
      userRole: string;
      assignedToUserId?: number;
      initialGoldWeight?: number;
      finalGoldWeight?: number;
      stonesUsed?: {
        stoneType: 'pierre' | 'lot';
        palier?: number;
        caratsUsed: number;
        isFullStone: boolean;
      }[];
      images?: string[];
      notes?: string;
      cancelled?: boolean;
      cancellationMotif?: string;
    }
  ) {
    return this.productionService.dispatchToUser(orderId, { ...data, userRole: user.role });
  }

  @Get(':id/phases')
  @ApiOperation({ summary: 'Get production phases' })
  getPhases(@Param('id', ParseIntPipe) orderId: number) {
    return this.productionService.getPhasesByOrder(orderId);
  }

  @Get(':id/history')
  @ApiOperation({ summary: 'Get phase history' })
  getHistory(@Param('id', ParseIntPipe) orderId: number) {
    return this.productionService.getPhaseHistory(orderId);
  }

  @Get('history/all')
  @ApiOperation({ summary: 'Get all phase history (admin)' })
  getAllHistory(
    @Query('phaseName') phaseName?: string,
    @Query('userId') userId?: string,
    @Query('status') status?: string
  ) {
    return this.productionService.getAllPhaseHistory({
      phaseName,
      userId: userId ? parseInt(userId) : undefined,
      status,
    });
  }

  @Post(':id/reassign')
  @ApiOperation({ summary: 'Admin: Cancel and reassign order to any user/phase' })
  reassign(
    @Param('id', ParseIntPipe) orderId: number,
    @CurrentUser() user: any,
    @Body() data: {
      reason?: string;
      returnToAdmin?: boolean;
      newHolderId?: number;
      newPhase?: string;
    }
  ) {
    return this.productionService.reassignOrder(orderId, user, data);
  }

  @Post(':id/reclaim')
  @ApiOperation({ summary: 'User: Reject/reclaim assigned order' })
  reclaim(
    @Param('id', ParseIntPipe) orderId: number,
    @CurrentUser() user: any,
    @Body() data: {
      currentWeight: number;
      images?: string[];
      reason: string;
    }
  ) {
    return this.productionService.reclaimOrder(orderId, user, data);
  }
}
