import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Supplier } from './entities/supplier.entity';

@Injectable()
export class SuppliersService {
  constructor(
    @InjectRepository(Supplier)
    private suppliersRepository: Repository<Supplier>,
  ) {}

  async findAll(query?: string): Promise<Supplier[]> {
    const where: any = {};
    if (query) {
      where.name = Like(`%${query}%`);
    }
    return this.suppliersRepository.find({
      where,
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number): Promise<Supplier> {
    const supplier = await this.suppliersRepository.findOne({ where: { id } });
    if (!supplier) {
      throw new NotFoundException(`Supplier with ID ${id} not found`);
    }
    return supplier;
  }

  async create(supplierData: Partial<Supplier>): Promise<Supplier> {
    const supplier = this.suppliersRepository.create(supplierData);
    return this.suppliersRepository.save(supplier);
  }

  async update(id: number, supplierData: Partial<Supplier>): Promise<Supplier> {
    const supplier = await this.findOne(id);
    Object.assign(supplier, supplierData);
    return this.suppliersRepository.save(supplier);
  }

  async remove(id: number): Promise<void> {
    const supplier = await this.findOne(id);
    supplier.isActive = false;
    await this.suppliersRepository.save(supplier);
  }

  async search(query: string): Promise<Supplier[]> {
    return this.suppliersRepository
      .createQueryBuilder('supplier')
      .where('supplier.name ILIKE :query', { query: `%${query}%` })
      .orWhere('supplier.contactPerson ILIKE :query', { query: `%${query}%` })
      .orWhere('supplier.email ILIKE :query', { query: `%${query}%` })
      .take(10)
      .getMany();
  }
}
