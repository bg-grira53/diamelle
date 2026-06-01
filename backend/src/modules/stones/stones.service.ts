import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Stone } from './entities/stone.entity';
import { UserInventory } from '../inventory/entities/user-inventory.entity';

@Injectable()
export class StonesService {
  constructor(
    @InjectRepository(Stone)
    private stonesRepository: Repository<Stone>,
    @InjectRepository(UserInventory)
    private userInventoryRepository: Repository<UserInventory>,
  ) {}

  async findAll(filters?: {
    categorie?: string;
    forme?: string;
  }): Promise<any[]> {
    const query = this.stonesRepository.createQueryBuilder('stone');

    if (filters?.categorie) {
      query.andWhere('stone.categorie = :categorie', { categorie: filters.categorie });
    }
    if (filters?.forme) {
      query.andWhere('stone.forme = :forme', { forme: filters.forme });
    }

    const stones = await query.orderBy('stone.createdAt', 'DESC').getMany();

    // Aggregate net assigned quantity per stone in one query
    const rows = await this.userInventoryRepository
      .createQueryBuilder('inv')
      .select('inv.stone_id', 'stoneId')
      .addSelect('SUM(inv.quantity)', 'total')
      .where('inv.type = :type', { type: 'stone' })
      .groupBy('inv.stone_id')
      .getRawMany();

    const assignedMap = new Map<number, number>();
    for (const row of rows) {
      assignedMap.set(Number(row.stoneId), Number(row.total) || 0);
    }

    return stones.map(stone => {
      const assigned = Math.max(0, assignedMap.get(stone.id) || 0);
      const remaining = Math.max(0, Number(stone.availableCarats) - assigned);
      return { ...stone, assignedQuantity: assigned, remainingQuantity: remaining };
    });
  }

  async findOne(id: number): Promise<Stone> {
    const stone = await this.stonesRepository.findOne({ where: { id } });
    if (!stone) {
      throw new NotFoundException(`Stone with ID ${id} not found`);
    }
    return stone;
  }

  async create(stoneData: Partial<Stone>): Promise<Stone> {
    const lastStone = await this.stonesRepository
      .createQueryBuilder('stone')
      .orderBy('stone.id', 'DESC')
      .getOne();
    
    const nextId = (lastStone?.id || 0) + 1;
    const code = `STONE-${String(nextId).padStart(4, '0')}`;
    
    const raw = stoneData as any;
    const poids = Number(raw.availableCarats ?? raw.poidsCarats) || 0;
    const prixCarat = Number(raw.prixParCarat) || 0;
    const totalValue = poids * prixCarat;
    const margeG = Number(raw.margeG) || 0;
    const margeP = Number(raw.margeP) || 0;
    const tva = Number(raw.tva) || 19;
    const prixVenteG = totalValue + (totalValue * margeG / 100);
    const prixVenteP = prixVenteG + (prixVenteG * margeP / 100);

    const stone = this.stonesRepository.create({
      ...stoneData,
      availableCarats: poids,
      prixParCarat: prixCarat,
      totalValue,
      code,
      prixVenteG,
      prixVenteP,
      montantTva: prixVenteP * (tva / 100),
    });
    return this.stonesRepository.save(stone);
  }

  async update(id: number, stoneData: Partial<Stone>): Promise<Stone> {
    const stone = await this.findOne(id);
    const sd = stoneData as any;
    if (sd.poidsCarats !== undefined && sd.availableCarats === undefined) {
      sd.availableCarats = sd.poidsCarats;
    }
    Object.assign(stone, sd);

    // Recalculate selling prices using raw input values (not entity-mapped ones)
    const poids = Number(sd.availableCarats ?? stone.availableCarats) || 0;
    const prixCarat = Number(sd.prixParCarat) || 0;
    const totalValue = poids * prixCarat;
    const margeG = Number(sd.margeG ?? stone.margeG) || 0;
    const margeP = Number(sd.margeP ?? stone.margeP) || 0;
    const tva = Number(sd.tva ?? stone.tva) || 19;
    stone.prixParCarat = prixCarat;
    stone.totalValue = totalValue;
    stone.prixVenteG = totalValue + (totalValue * margeG / 100);
    stone.prixVenteP = stone.prixVenteG + (stone.prixVenteG * margeP / 100);
    stone.montantTva = stone.prixVenteP * (tva / 100);

    return this.stonesRepository.save(stone);
  }

  async remove(id: number): Promise<void> {
    const stone = await this.findOne(id);
    await this.stonesRepository.remove(stone);
  }

  async getLowStock(threshold: number = 10): Promise<Stone[]> {
    return this.stonesRepository
      .createQueryBuilder('stone')
      .where('stone.availableCarats < :threshold', { threshold })
      .getMany();
  }

  async getTotalValue(): Promise<number> {
    const result = await this.stonesRepository
      .createQueryBuilder('stone')
      .select('SUM(stone.totalValue)', 'total')
      .getRawOne();
    return parseFloat(result?.total || '0');
  }

  async generateCodesForExisting(): Promise<void> {
    const stones = await this.stonesRepository.find();
    let counter = 1;
    for (const stone of stones) {
      if (!stone.code) {
        stone.code = `STONE-${String(counter).padStart(4, '0')}`;
        counter++;
      }
    }
    await this.stonesRepository.save(stones);
  }
}
