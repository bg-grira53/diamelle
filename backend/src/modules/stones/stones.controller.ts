import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { StonesService } from './stones.service';
import { Stone } from './entities/stone.entity';

@ApiTags('stones')
@Controller('stones')
export class StonesController {
  constructor(private readonly stonesService: StonesService) {}

  @Get()
  @ApiOperation({ summary: 'Get all stones' })
  @ApiQuery({ name: 'categorie', required: false })
  @ApiQuery({ name: 'forme', required: false })
  findAll(
    @Query('categorie') categorie?: string,
    @Query('forme') forme?: string,
  ): Promise<Stone[]> {
    return this.stonesService.findAll({ categorie, forme });
  }

  @Get('low-stock')
  @ApiOperation({ summary: 'Get low stock stones' })
  @ApiQuery({ name: 'threshold', required: false })
  getLowStock(@Query('threshold') threshold?: number): Promise<Stone[]> {
    return this.stonesService.getLowStock(threshold);
  }

  @Get('total-value')
  @ApiOperation({ summary: 'Get total inventory value' })
  getTotalValue(): Promise<number> {
    return this.stonesService.getTotalValue();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get stone by ID' })
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Stone> {
    return this.stonesService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create new stone' })
  create(@Body() stoneData: Partial<Stone>): Promise<Stone> {
    return this.stonesService.create(stoneData);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update stone' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() stoneData: Partial<Stone>,
  ): Promise<Stone> {
    return this.stonesService.update(id, stoneData);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete stone' })
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.stonesService.remove(id);
  }

  @Post('generate-codes')
  @ApiOperation({ summary: 'Generate codes for existing stones' })
  generateCodes(): Promise<void> {
    return this.stonesService.generateCodesForExisting();
  }
}
