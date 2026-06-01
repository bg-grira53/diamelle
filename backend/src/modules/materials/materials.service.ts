import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Material } from './entities/material.entity';

@Injectable()
export class MaterialsService {
  constructor(
    @InjectRepository(Material)
    private materialsRepository: Repository<Material>,
  ) {}

  async findAll(filters?: {
    materialType?: string;
    purity?: string;
  }): Promise<Material[]> {
    const query = this.materialsRepository.createQueryBuilder('material');
    
    if (filters?.materialType) {
      query.andWhere('material.materialType = :materialType', { materialType: filters.materialType });
    }
    if (filters?.purity) {
      query.andWhere('material.purity = :purity', { purity: filters.purity });
    }
    
    return query.orderBy('material.createdAt', 'DESC').getMany();
  }

  async findOne(id: number): Promise<Material> {
    const material = await this.materialsRepository.findOne({ where: { id } });
    if (!material) {
      throw new NotFoundException(`Material with ID ${id} not found`);
    }
    return material;
  }

  async create(materialData: Partial<Material>): Promise<Material> {
    const material = this.materialsRepository.create(materialData);
    return this.materialsRepository.save(material);
  }

  async update(id: number, materialData: Partial<Material>): Promise<Material> {
    const material = await this.findOne(id);
    Object.assign(material, materialData);
    return this.materialsRepository.save(material);
  }

  async remove(id: number): Promise<void> {
    const material = await this.findOne(id);
    await this.materialsRepository.remove(material);
  }

  async getLowStock(threshold: number = 100): Promise<Material[]> {
    return this.materialsRepository
      .createQueryBuilder('material')
      .where('material.quantityGrams < :threshold', { threshold })
      .getMany();
  }

  async getTotalValue(): Promise<number> {
    const result = await this.materialsRepository
      .createQueryBuilder('material')
      .select('SUM(material.quantityGrams * material.costPerGram)', 'total')
      .getRawOne();
    return parseFloat(result?.total || '0');
  }
}
