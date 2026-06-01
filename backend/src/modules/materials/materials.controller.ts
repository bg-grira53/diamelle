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
import { MaterialsService } from './materials.service';
import { Material } from './entities/material.entity';

@ApiTags('materials')
@Controller('materials')
export class MaterialsController {
  constructor(private readonly materialsService: MaterialsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all materials' })
  @ApiQuery({ name: 'materialType', required: false })
  @ApiQuery({ name: 'purity', required: false })
  findAll(
    @Query('materialType') materialType?: string,
    @Query('purity') purity?: string,
  ): Promise<Material[]> {
    return this.materialsService.findAll({ materialType, purity });
  }

  @Get('low-stock')
  @ApiOperation({ summary: 'Get low stock materials' })
  @ApiQuery({ name: 'threshold', required: false })
  getLowStock(@Query('threshold') threshold?: number): Promise<Material[]> {
    return this.materialsService.getLowStock(threshold);
  }

  @Get('total-value')
  @ApiOperation({ summary: 'Get total inventory value' })
  getTotalValue(): Promise<number> {
    return this.materialsService.getTotalValue();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get material by ID' })
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Material> {
    return this.materialsService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create new material' })
  create(@Body() materialData: Partial<Material>): Promise<Material> {
    return this.materialsService.create(materialData);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update material' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() materialData: Partial<Material>,
  ): Promise<Material> {
    return this.materialsService.update(id, materialData);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete material' })
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.materialsService.remove(id);
  }
}
