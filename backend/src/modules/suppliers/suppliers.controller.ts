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
import { SuppliersService } from './suppliers.service';
import { Supplier } from './entities/supplier.entity';

@ApiTags('suppliers')
@Controller('suppliers')
export class SuppliersController {
  constructor(private readonly suppliersService: SuppliersService) {}

  @Get()
  @ApiOperation({ summary: 'Get all suppliers' })
  @ApiQuery({ name: 'query', required: false })
  findAll(@Query('query') query?: string): Promise<Supplier[]> {
    return this.suppliersService.findAll(query);
  }

  @Get('search')
  @ApiOperation({ summary: 'Search suppliers' })
  @ApiQuery({ name: 'query', required: true })
  search(@Query('query') query: string): Promise<Supplier[]> {
    return this.suppliersService.search(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get supplier by ID' })
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Supplier> {
    return this.suppliersService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create new supplier' })
  create(@Body() supplierData: Partial<Supplier>): Promise<Supplier> {
    return this.suppliersService.create(supplierData);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update supplier' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() supplierData: Partial<Supplier>,
  ): Promise<Supplier> {
    return this.suppliersService.update(id, supplierData);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Deactivate supplier' })
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.suppliersService.remove(id);
  }
}
