import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserInventory, InventoryType, StoneUsedType } from './entities/user-inventory.entity';
import { InventoryRequest, RequestStatus } from './entities/inventory-request.entity';
import { AdminInventory } from './entities/admin-inventory.entity';
import { PhaseHistory } from '../production/entities/phase-history.entity';
import { Material } from '../materials/entities/material.entity';
import { Stone } from '../stones/entities/stone.entity';

@Injectable()
export class InventoryService {
  constructor(
    @InjectRepository(UserInventory)
    private inventoryRepository: Repository<UserInventory>,
    @InjectRepository(InventoryRequest)
    private requestRepository: Repository<InventoryRequest>,
    @InjectRepository(AdminInventory)
    private adminInventoryRepository: Repository<AdminInventory>,
    @InjectRepository(PhaseHistory)
    private phaseHistoryRepository: Repository<PhaseHistory>,
    @InjectRepository(Material)
    private materialRepository: Repository<Material>,
    @InjectRepository(Stone)
    private stoneRepository: Repository<Stone>,
  ) {}

  async getUserInventory(userId: number, page?: number, limit?: number): Promise<{ data: UserInventory[], total: number }> {
    const query = this.inventoryRepository.createQueryBuilder('inv')
      .where('inv.userId = :userId', { userId })
      .leftJoinAndSelect('inv.stone', 'stone')
      .orderBy('inv.assignedAt', 'DESC');

    if (page && limit) {
      query.skip((page - 1) * limit).take(limit);
    }

    const [data, total] = await query.getManyAndCount();
    return { data, total };
  }

  async getAvailableForAssignment(type: InventoryType, stoneId?: number): Promise<number> {
    let totalQuantity = 0;
    let totalAssigned = 0;

    if (type === InventoryType.GOLD) {
      const materials = await this.materialRepository.find({
        where: { materialType: 'gold' as any },
      });
      
      for (const material of materials) {
        const purity = this.parsePurity(material.purity);
        const quantityGrams = Number(material.quantityGrams) || 0;
        const convertedTo18K = quantityGrams * (purity / 18);
        totalQuantity += convertedTo18K;
      }

      const assignedResult = await this.inventoryRepository
        .createQueryBuilder('inv')
        .select('SUM(quantity)', 'total')
        .where('type = :type', { type: InventoryType.GOLD })
        .getRawOne();
      totalAssigned = Number(assignedResult?.total) || 0;

    } else if (type === InventoryType.STONE && stoneId) {
      const stone: any = await this.stoneRepository.findOne({ where: { id: stoneId } });
      if (stone) {
        totalQuantity = Number(stone.availableCarats) || 0;
      }

      const assignedResult = await this.inventoryRepository
        .createQueryBuilder('inv')
        .select('SUM(quantity)', 'total')
        .where('inv.stone_id = :stoneId', { stoneId })
        .getRawOne();
      totalAssigned = Number(assignedResult?.total) || 0;
    }

    const available = totalQuantity - totalAssigned;
    return available > 0 ? available : 0;
  }

  private parsePurity(purity: string): number {
    const purityMap: Record<string, number> = {
      '24k': 24,
      '24K': 24,
      '24': 24,
      '18k': 18,
      '18K': 18,
      '18': 18,
      '14k': 14,
      '14K': 14,
      '14': 14,
      '10k': 10,
      '10K': 10,
      '10': 10,
      '9k': 9,
      '9K': 9,
      '9': 9,
      '22k': 22,
      '22K': 22,
      '22': 22,
    };
    return purityMap[purity] || 18;
  }

  async assignToUser(
    assignedById: number,
    data: {
      userId: number;
      type: InventoryType;
      stoneType?: StoneUsedType;
      stoneId?: number;
      palier?: number;
      quantity: number;
      notes?: string;
    },
  ): Promise<UserInventory> {
    if (data.type === InventoryType.STONE && !data.stoneType) {
      throw new BadRequestException('Stone type is required for stone inventory');
    }

    if (data.type === InventoryType.STONE && data.stoneType === StoneUsedType.LOT && !data.palier) {
      throw new BadRequestException('Palier is required for lot type stones');
    }

    const available = await this.getAvailableForAssignment(data.type, data.stoneId);
    if (data.quantity > available) {
      throw new BadRequestException(`Quantity exceeds available inventory. Maximum available: ${available}`);
    }

    const inventory = new UserInventory();
    inventory.userId = data.userId;
    inventory.type = data.type;
    if (data.stoneId) inventory.stoneId = data.stoneId;
    if (data.stoneType) inventory.stoneType = data.stoneType;
    if (data.palier) inventory.palier = data.palier;
    inventory.quantity = data.quantity;
    inventory.assignedById = assignedById;
    if (data.notes) inventory.notes = data.notes;

    return this.inventoryRepository.save(inventory);
  }

  async createRequest(
    userId: number,
    data: {
      type: InventoryType;
      stoneType?: StoneUsedType;
      palier?: number;
      quantity: number;
    },
  ): Promise<InventoryRequest> {
    const request = new InventoryRequest();
    request.userId = userId;
    request.type = data.type;
    if (data.stoneType) request.stoneType = data.stoneType;
    if (data.palier) request.palier = data.palier;
    request.quantity = data.quantity;
    request.status = RequestStatus.PENDING;

    return this.requestRepository.save(request);
  }

  async getPendingRequests(): Promise<InventoryRequest[]> {
    return this.requestRepository.find({
      where: { status: RequestStatus.PENDING },
      relations: ['user'],
      order: { createdAt: 'ASC' },
    });
  }

  async processRequest(
    requestId: number,
    processedById: number,
    approved: boolean,
    rejectionReason?: string,
  ): Promise<InventoryRequest> {
    const request = await this.requestRepository.findOne({
      where: { id: requestId },
    });

    if (!request) {
      throw new NotFoundException(`Request ${requestId} not found`);
    }

    if (approved) {
      await this.assignToUser(processedById, {
        userId: request.userId,
        type: request.type,
        stoneType: request.stoneType,
        palier: request.palier,
        quantity: Number(request.quantity),
      });
    }

    request.status = approved ? RequestStatus.APPROVED : RequestStatus.REJECTED;
    request.processedById = processedById;
    request.processedAt = new Date();
    if (rejectionReason) request.rejectionReason = rejectionReason;

    return this.requestRepository.save(request);
  }

  async useFromInventory(
    userId: number,
    data: {
      type: InventoryType;
      stoneType?: StoneUsedType;
      palier?: number;
      quantity: number;
    },
  ): Promise<void> {
    const query: any = {
      userId,
      type: data.type,
    };

    if (data.type === InventoryType.STONE) {
      query.stoneType = data.stoneType;
      if (data.stoneType === StoneUsedType.LOT) {
        query.palier = data.palier;
      }
    }

    const inventory = await this.inventoryRepository.findOne({ where: query });

    if (!inventory) {
      throw new NotFoundException('Inventory item not found');
    }

    if (Number(inventory.quantity) < data.quantity) {
      throw new BadRequestException('Insufficient inventory');
    }

    // Quantity stays as assigned - usage is tracked in phase_history only
    // inventory.quantity = Number(inventory.quantity) - data.quantity;
    // await this.inventoryRepository.save(inventory);
  }

  async returnToInventory(
    userId: number,
    data: {
      type: InventoryType;
      stoneType?: StoneUsedType;
      palier?: number;
      quantity: number;
    },
  ): Promise<UserInventory> {
    const query: any = {
      userId,
      type: data.type,
    };

    if (data.type === InventoryType.STONE) {
      query.stoneType = data.stoneType;
      if (data.stoneType === StoneUsedType.LOT) {
        query.palier = data.palier;
      }
    }

    let inventory = await this.inventoryRepository.findOne({ where: query });

    if (inventory) {
      inventory.quantity = Number(inventory.quantity) + data.quantity;
      return this.inventoryRepository.save(inventory);
    } else {
      const newInventory = new UserInventory();
      newInventory.userId = userId;
      newInventory.type = data.type;
      if (data.stoneType) newInventory.stoneType = data.stoneType;
      if (data.palier) newInventory.palier = data.palier;
      newInventory.quantity = data.quantity;
      return this.inventoryRepository.save(newInventory);
    }
  }

  async getUserGoldBalance(userId: number): Promise<number> {
    const result = await this.inventoryRepository
      .createQueryBuilder('inv')
      .select('SUM(quantity)', 'total')
      .where('inv.userId = :userId', { userId })
      .andWhere('inv.type = :type', { type: InventoryType.GOLD })
      .getRawOne();
    return Number(result?.total) || 0;
  }

  async getUserStonesBalance(
    userId: number,
    stoneType?: StoneUsedType,
    palier?: number,
  ): Promise<UserInventory[]> {
    const query: any = { userId, type: InventoryType.STONE };
    if (stoneType) query.stoneType = stoneType;
    if (palier) query.palier = palier;

    return this.inventoryRepository.find({ where: query });
  }

  async getAllInventory(): Promise<UserInventory[]> {
    return this.inventoryRepository.find({
      relations: ['user', 'assignedBy', 'stone'],
      order: { assignedAt: 'DESC' },
    });
  }

  async getAllRequests(): Promise<InventoryRequest[]> {
    return this.requestRepository.find({
      relations: ['user', 'processedBy'],
      order: { createdAt: 'DESC' },
    });
  }

  async getInventorySummary(userId?: number) {
    const where: any = {};
    if (userId) where.userId = userId;

    const inventory = await this.inventoryRepository.find({ where, relations: ['stone'] });

    const summary = {
      totalGold: 0,
      stonesByType: {} as Record<string, number>,
      items: inventory,
    };

    for (const item of inventory) {
      if (item.type === InventoryType.GOLD) {
        summary.totalGold += Number(item.quantity) || 0;
      } else if (item.type === InventoryType.STONE) {
        const key = item.stoneType || 'unknown';
        summary.stonesByType[key] = (summary.stonesByType[key] || 0) + (Number(item.quantity) || 0);
      }
    }

    return summary;
  }

  async getAdminInventory(): Promise<AdminInventory[]> {
    return this.adminInventoryRepository.find({
      relations: ['stone'],
      order: { createdAt: 'DESC' },
    });
  }

  async retrieveFromUser(
    adminId: number,
    data: {
      userId: number;
      type: InventoryType;
      stoneId?: number;
      quantity: number;
    },
  ): Promise<{ success: boolean; message: string }> {
    const userInventory = await this.inventoryRepository.findOne({
      where: { 
        userId: data.userId, 
        type: data.type,
        ...(data.stoneId ? { stoneId: data.stoneId } : {})
      }
    });

    if (!userInventory) {
      throw new NotFoundException('User inventory item not found');
    }

    let userAssigned = 0;
    let userUsed = 0;

    if (data.type === InventoryType.GOLD) {
      const assignedResult = await this.inventoryRepository
        .createQueryBuilder('inv')
        .select('SUM(quantity)', 'total')
        .where('user_id = :userId', { userId: data.userId })
        .andWhere('type = :type', { type: InventoryType.GOLD })
        .getRawOne();
      userAssigned = Number(assignedResult?.total) || 0;

      const usedResult = await this.phaseHistoryRepository
        .createQueryBuilder('ph')
        .select('SUM(gold_used)', 'total')
        .where('ph.user_id = :userId', { userId: data.userId })
        .andWhere('gold_used IS NOT NULL')
        .getRawOne();
      userUsed = Number(usedResult?.total) || 0;

    } else if (data.type === InventoryType.STONE && data.stoneId) {
      const assignedResult = await this.inventoryRepository
        .createQueryBuilder('inv')
        .select('SUM(quantity)', 'total')
        .where('user_id = :userId', { userId: data.userId })
        .andWhere('stone_id = :stoneId', { stoneId: data.stoneId })
        .getRawOne();
      userAssigned = Number(assignedResult?.total) || 0;

      const phaseHistories = await this.phaseHistoryRepository.find({
        where: { userId: data.userId },
      });
      for (const ph of phaseHistories) {
        if (ph.stonesUsed && Array.isArray(ph.stonesUsed)) {
          for (const stone of ph.stonesUsed) {
            if (stone.stoneId == data.stoneId || stone.stone_id == data.stoneId) {
              userUsed += Number(stone.caratsUsed || stone.carats_used) || 0;
            }
          }
        }
      }
    }

    const availableToRetrieve = userAssigned - userUsed;

    if (data.quantity > availableToRetrieve) {
      throw new BadRequestException(`Insufficient quantity. Available to retrieve: ${availableToRetrieve}`);
    }

    const retrievalRow = new UserInventory();
    retrievalRow.userId = data.userId;
    retrievalRow.type = data.type;
    retrievalRow.stoneId = userInventory.stoneId || undefined;
    retrievalRow.stoneType = userInventory.stoneType || undefined;
    retrievalRow.palier = userInventory.palier || undefined;
    retrievalRow.quantity = -data.quantity;
    retrievalRow.assignedById = adminId;
    retrievalRow.notes = 'Retrieval';
    await this.inventoryRepository.save(retrievalRow);

    let adminInventory = await this.adminInventoryRepository.findOne({
      where: {
        type: data.type,
        ...(data.stoneId ? { stoneId: data.stoneId } : { stoneId: undefined as any })
      }
    });

    if (adminInventory) {
      adminInventory.quantity = Number(adminInventory.quantity) + data.quantity;
      await this.adminInventoryRepository.save(adminInventory);
    } else {
      adminInventory = new AdminInventory();
      adminInventory.type = data.type;
      adminInventory.stoneId = data.stoneId || undefined;
      adminInventory.quantity = data.quantity;
      await this.adminInventoryRepository.save(adminInventory);
    }

    return { success: true, message: `Successfully retrieved ${data.quantity} from user` };
  }

  async getAdminStock() {
    // Gold: total from materials (normalized to 18K) minus net assigned to workers
    const materials = await this.materialRepository.find({
      where: { materialType: 'gold' as any },
    });
    let totalMaterialsGold = 0;
    for (const material of materials) {
      const purity = this.parsePurity(material.purity);
      totalMaterialsGold += Number(material.quantityGrams) * (purity / 18);
    }

    const goldResult = await this.inventoryRepository
      .createQueryBuilder('inv')
      .select('SUM(inv.quantity)', 'total')
      .where('inv.type = :type', { type: InventoryType.GOLD })
      .getRawOne();
    const goldNetAssigned = Number(goldResult?.total) || 0;

    // Stones: aggregate net assigned per stone in one query
    const stoneAssignments = await this.inventoryRepository
      .createQueryBuilder('inv')
      .select('inv.stone_id', 'stoneId')
      .addSelect('SUM(inv.quantity)', 'total')
      .where('inv.type = :type', { type: InventoryType.STONE })
      .groupBy('inv.stone_id')
      .getRawMany();

    const stoneAssignedMap = new Map<number, number>();
    for (const row of stoneAssignments) {
      stoneAssignedMap.set(Number(row.stoneId), Number(row.total) || 0);
    }

    const stones = await this.stoneRepository.find();
    const stoneStats = stones
      .filter(s => Number(s.availableCarats) > 0)
      .map(stone => {
        const netAssigned = stoneAssignedMap.get(stone.id) || 0;
        return {
          stoneId: stone.id,
          code: stone.code,
          designation: stone.designation,
          stoneType: stone.stoneType,
          palier: stone.palier,
          totalCarats: Number(stone.availableCarats),
          netAssigned: Math.max(0, netAssigned),
          available: Math.max(0, Number(stone.availableCarats) - netAssigned),
        };
      });

    return {
      gold: {
        totalMaterials: Math.round(totalMaterialsGold * 100) / 100,
        netAssigned: Math.max(0, Math.round(goldNetAssigned * 100) / 100),
        available: Math.max(0, Math.round((totalMaterialsGold - goldNetAssigned) * 100) / 100),
      },
      stones: stoneStats,
    };
  }
}
