import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike, IsNull, Or, Equal } from 'typeorm';
import { Designation } from './designation.entity';

@Injectable()
export class DesignationsService {
  constructor(
    @InjectRepository(Designation)
    private designationsRepository: Repository<Designation>,
  ) {}

  async findAll(search?: string, type?: string, categorie?: string): Promise<Designation[]> {
    const where: any = {};
    if (search) {
      where.name = ILike(`%${search}%`);
    }
    if (type) {
      // Include untyped designations only for article queries (legacy records created before type was added)
      where.type = type === 'article' ? Or(Equal(type), IsNull()) : type;
    }
    if (categorie) {
      where.categorie = categorie;
    }
    return this.designationsRepository.find({
      where,
      order: { name: 'ASC' },
    });
  }

  async findOne(id: number): Promise<Designation | null> {
    return this.designationsRepository.findOne({ where: { id } });
  }

  async create(data: Partial<Designation>): Promise<Designation> {
    const designation = this.designationsRepository.create(data);
    return this.designationsRepository.save(designation);
  }

  async update(id: number, data: Partial<Designation>): Promise<Designation | null> {
    await this.designationsRepository.update(id, data);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.designationsRepository.delete(id);
  }

  async findOrCreate(name: string, type?: string, categorie?: string): Promise<Designation> {
    const where: any = { name };
    if (type) {
      where.type = type;
    }
    let designation = await this.designationsRepository.findOne({ where });
    if (!designation) {
      designation = await this.create({ name, type, categorie });
    }
    return designation;
  }
}
