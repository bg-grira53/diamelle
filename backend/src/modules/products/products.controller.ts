import { Controller, Get, Post, Put, Delete, Body, Param, Query, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ProductsService } from './products.service';
import { Product } from './entities/product.entity';

@ApiTags('products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all products' })
  findAll(@Query('categoryId') categoryId?: number): Promise<Product[]> {
    return this.productsService.findAll(categoryId);
  }

  @Get('categories')
  @ApiOperation({ summary: 'Get all categories' })
  getCategories() {
    return this.productsService.getCategories();
  }

  @Get('artisans')
  @ApiOperation({ summary: 'Get all artisans (craftsmen)' })
  getArtisans() {
    return this.productsService.getArtisans();
  }

  @Get('search')
  @ApiOperation({ summary: 'Search products by code, designation or name' })
  search(@Query('q') q: string): Promise<Product[]> {
    if (!q || q.trim().length === 0) return Promise.resolve([]);
    return this.productsService.search(q.trim());
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get product by ID' })
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Product> {
    return this.productsService.findById(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create new product' })
  create(@Body() data: Partial<Product>): Promise<Product> {
    return this.productsService.create(data);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update product' })
  update(@Param('id', ParseIntPipe) id: number, @Body() data: Partial<Product>): Promise<Product> {
    return this.productsService.update(id, data);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete product' })
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.productsService.remove(id);
  }

  @Post('categories')
  @ApiOperation({ summary: 'Create category' })
  createCategory(@Body() data: any) {
    return this.productsService.createCategory(data);
  }
}
