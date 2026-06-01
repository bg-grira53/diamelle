import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { InventoryService } from './inventory.service';
import { InventoryType, StoneUsedType } from './entities/user-inventory.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { RequestStatus } from './entities/inventory-request.entity';

@ApiTags('inventory')
@Controller('inventory')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get('user/:userId')
  @ApiOperation({ summary: 'Get user inventory' })
  getUserInventory(
    @Param('userId', ParseIntPipe) userId: number,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.inventoryService.getUserInventory(
      userId,
      page ? parseInt(page) : undefined,
      limit ? parseInt(limit) : undefined,
    );
  }

  @Get('my-inventory')
  @ApiOperation({ summary: 'Get current user inventory' })
  getMyInventory(
    @CurrentUser() user: any,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.inventoryService.getUserInventory(
      user.id,
      page ? parseInt(page) : undefined,
      limit ? parseInt(limit) : undefined,
    );
  }

  @Post('assign')
  @ApiOperation({ summary: 'Admin: Assign gold/stones to user' })
  assign(
    @CurrentUser() user: any,
    @Body()
    data: {
      userId: number;
      type: InventoryType;
      stoneType?: StoneUsedType;
      stoneId?: number;
      palier?: number;
      quantity: number;
      notes?: string;
    },
  ) {
    return this.inventoryService.assignToUser(user.id, data);
  }

  @Get('available')
  @ApiOperation({ summary: 'Get available quantity for assignment (assigned - used + retrieved)' })
  getAvailableForAssignment(
    @Query('type') type: InventoryType,
    @Query('stoneId') stoneId?: string,
  ) {
    return this.inventoryService.getAvailableForAssignment(
      type,
      stoneId ? parseInt(stoneId) : undefined,
    );
  }

  @Post('request')
  @ApiOperation({ summary: 'Request gold/stones from admin' })
  createRequest(
    @CurrentUser() user: any,
    @Body()
    data: {
      type: InventoryType;
      stoneType?: StoneUsedType;
      palier?: number;
      quantity: number;
    },
  ) {
    return this.inventoryService.createRequest(user.id, data);
  }

  @Get('requests/pending')
  @ApiOperation({ summary: 'Admin: Get pending requests' })
  getPendingRequests() {
    return this.inventoryService.getPendingRequests();
  }

  @Get('requests/all')
  @ApiOperation({ summary: 'Admin: Get all requests' })
  getAllRequests() {
    return this.inventoryService.getAllRequests();
  }

  @Post('requests/:id/process')
  @ApiOperation({ summary: 'Admin: Process request (approve/reject)' })
  processRequest(
    @Param('id', ParseIntPipe) requestId: number,
    @CurrentUser() user: any,
    @Body() data: { approved: boolean; rejectionReason?: string },
  ) {
    return this.inventoryService.processRequest(
      requestId,
      user.id,
      data.approved,
      data.rejectionReason,
    );
  }

  @Post('use')
  @ApiOperation({ summary: 'Use from inventory (deduct)' })
  useFromInventory(
    @CurrentUser() user: any,
    @Body()
    data: {
      type: InventoryType;
      stoneType?: StoneUsedType;
      palier?: number;
      quantity: number;
    },
  ) {
    return this.inventoryService.useFromInventory(user.id, data);
  }

  @Post('return')
  @ApiOperation({ summary: 'Return to inventory' })
  returnToInventory(
    @CurrentUser() user: any,
    @Body()
    data: {
      type: InventoryType;
      stoneType?: StoneUsedType;
      palier?: number;
      quantity: number;
    },
  ) {
    return this.inventoryService.returnToInventory(user.id, data);
  }

  @Get('balance/gold/:userId')
  @ApiOperation({ summary: 'Get user gold balance' })
  getUserGoldBalance(@Param('userId', ParseIntPipe) userId: number) {
    return this.inventoryService.getUserGoldBalance(userId);
  }

  @Get('balance/stones/:userId')
  @ApiOperation({ summary: 'Get user stones balance' })
  getUserStonesBalance(
    @Param('userId', ParseIntPipe) userId: number,
    @Query('stoneType') stoneType?: StoneUsedType,
    @Query('palier') palier?: string,
  ) {
    return this.inventoryService.getUserStonesBalance(
      userId,
      stoneType,
      palier ? parseInt(palier) : undefined,
    );
  }

  @Get('all')
  @ApiOperation({ summary: 'Admin: Get all inventory' })
  getAllInventory() {
    return this.inventoryService.getAllInventory();
  }

  @Get('summary/:userId')
  @ApiOperation({ summary: 'Get inventory summary for user (totals)' })
  getInventorySummary(@Param('userId', ParseIntPipe) userId: number) {
    return this.inventoryService.getInventorySummary(userId);
  }

  @Get('admin-inventory')
  @ApiOperation({ summary: 'Admin: Get admin central inventory' })
  getAdminInventory() {
    return this.inventoryService.getAdminInventory();
  }

  @Get('admin-stock')
  @ApiOperation({ summary: 'Admin: Get current admin stock (materials minus net dispatched)' })
  getAdminStock() {
    return this.inventoryService.getAdminStock();
  }

  @Post('retrieve')
  @ApiOperation({ summary: 'Admin: Retrieve gold/stones from user' })
  retrieve(
    @CurrentUser() user: any,
    @Body() data: {
      userId: number;
      type: InventoryType;
      stoneId?: number;
      quantity: number;
    },
  ) {
    return this.inventoryService.retrieveFromUser(user.id, data);
  }
}
