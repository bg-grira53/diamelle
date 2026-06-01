import { Controller, Get, Post, Put, Delete, Body, Param, Query, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { DesignationsService } from './designations.service';
import { Designation } from './designation.entity';

@ApiTags('designations')
@Controller('designations')
export class DesignationsController {
  constructor(private readonly designationsService: DesignationsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all designations with optional search' })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'type', required: false })
  @ApiQuery({ name: 'categorie', required: false })
  findAll(
    @Query('search') search?: string,
    @Query('type') type?: string,
    @Query('categorie') categorie?: string,
  ): Promise<Designation[]> {
    return this.designationsService.findAll(search, type, categorie);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get designation by ID' })
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Designation | null> {
    return this.designationsService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create new designation' })
  create(@Body() data: Partial<Designation>): Promise<Designation> {
    return this.designationsService.create(data);
  }

  @Post('find-or-create')
  @ApiOperation({ summary: 'Find or create designation by name' })
  findOrCreate(@Body() body: { name: string; type?: string; categorie?: string }): Promise<Designation> {
    return this.designationsService.findOrCreate(body.name, body.type, body.categorie);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update designation' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() data: Partial<Designation>,
  ): Promise<Designation | null> {
    return this.designationsService.update(id, data);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete designation' })
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.designationsService.remove(id);
  }
}
