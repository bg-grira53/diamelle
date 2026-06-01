import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { ProductionOrder, ProductionStatus, ProductionPhase } from './entities/production-order.entity';
import { ProductionPhase as ProdPhaseEntity, PhaseName, PhaseStatus } from './entities/production-phase.entity';
import { ProductionMaterial } from './entities/production-material.entity';
import { ProductionStone } from './entities/production-stone.entity';
import { PhaseHistory, PhaseName as HistoryPhaseName, PhaseStatus as HistoryPhaseStatus } from './entities/phase-history.entity';
import { Material } from '../materials/entities/material.entity';
import { Stone } from '../stones/entities/stone.entity';
import { InventoryService } from '../inventory/inventory.service';
import { InventoryType, StoneUsedType, UserInventory } from '../inventory/entities/user-inventory.entity';

interface DispatchData {
  userId: number;
  userRole: string;
  assignedToUserId?: number;
  initialGoldWeight?: number;
  finalGoldWeight?: number;
  stonesUsed?: {
    stoneId?: number;
    stoneCode?: string;
    stoneType: 'pierre' | 'lot';
    stoneCategory?: string;
    palier?: number;
    caratsUsed: number;
    isFullStone: boolean;
  }[];
  centralStonesCount?: number;
  surroundingStonesCount?: number;
  finalProductWeight?: number;
  images?: string[];
  notes?: string;
  cancelled?: boolean;
  cancellationMotif?: string;
}

@Injectable()
export class ProductionService {
  constructor(
    @InjectRepository(ProductionOrder)
    private ordersRepository: Repository<ProductionOrder>,
    @InjectRepository(ProdPhaseEntity)
    private phasesRepository: Repository<ProdPhaseEntity>,
    @InjectRepository(ProductionMaterial)
    private prodMaterialsRepository: Repository<ProductionMaterial>,
    @InjectRepository(ProductionStone)
    private prodStonesRepository: Repository<ProductionStone>,
    @InjectRepository(PhaseHistory)
    private phaseHistoryRepository: Repository<PhaseHistory>,
    @InjectRepository(Material)
    private materialsRepository: Repository<Material>,
    @InjectRepository(Stone)
    private stonesRepository: Repository<Stone>,
    @InjectRepository(UserInventory)
    private inventoryRepository: Repository<UserInventory>,
    private dataSource: DataSource,
    private inventoryService: InventoryService,
  ) {}

  async findAllOrders(filters?: { status?: string; priority?: string }, user?: any): Promise<ProductionOrder[]> {
    const query = this.ordersRepository.createQueryBuilder('order')
      .leftJoinAndSelect('order.product', 'product')
      .leftJoinAndSelect('order.customer', 'customer')
      .leftJoinAndSelect('order.currentHolder', 'currentHolder')
      .orderBy('order.createdAt', 'DESC');
    
    if (filters?.status) query.andWhere('order.status = :status', { status: filters.status });
    if (filters?.priority) query.andWhere('order.priority = :priority', { priority: filters.priority });
    
    if (user && user.role !== 'admin') {
      query.andWhere('order.currentHolderId = :userId', { userId: user.id });
      query.andWhere('order.status != :cancelledStatus', { cancelledStatus: ProductionStatus.CANCELLED });
    }
    
    return query.getMany();
  }

  async findOrderById(id: number): Promise<ProductionOrder> {
    const order = await this.ordersRepository.findOne({
      where: { id },
      relations: ['product', 'product.category', 'customer', 'createdBy', 'currentHolder']
    });
    if (!order) throw new NotFoundException(`Order ${id} not found`);
    
    if (!order.currentPhase) {
      if (order.status === ProductionStatus.PENDING) {
        order.currentPhase = ProductionPhase.CREATION;
      } else if (order.status === ProductionStatus.IN_PRODUCTION) {
        order.currentPhase = ProductionPhase.CREATION;
      } else if (order.status === ProductionStatus.IN_SETTING) {
        order.currentPhase = ProductionPhase.STONE_SETTING;
      } else if (order.status === ProductionStatus.IN_POLISHING) {
        order.currentPhase = ProductionPhase.POLISHING;
      }
    }
    
    // Get initial gold weight from phase history
    if (order.currentPhase === ProductionPhase.CREATION || order.currentPhase === ProductionPhase.STONE_SETTING || order.currentPhase === ProductionPhase.POLISHING) {
      const creationHistory = await this.phaseHistoryRepository.findOne({
        where: { productionOrderId: id, phaseName: HistoryPhaseName.CREATION, status: HistoryPhaseStatus.COMPLETED }
      });
      if (creationHistory && creationHistory.initialGoldWeight) {
        (order as any).initialGoldWeight = creationHistory.initialGoldWeight;
      }
    }
    
    return order;
  }

  async getOrderWithMaterials(id: number): Promise<any> {
    const order = await this.ordersRepository.findOne({
      where: { id },
      relations: ['product', 'customer', 'createdBy', 'currentHolder']
    });
    if (!order) throw new NotFoundException(`Order ${id} not found`);

    const materials = await this.prodMaterialsRepository.find({
      where: { productionOrderId: id },
      relations: ['material']
    });

    const stones = await this.prodStonesRepository.find({
      where: { productionOrderId: id },
      relations: ['stone']
    });

    return { ...order, materials, stones };
  }

  async createOrder(data: Partial<ProductionOrder>): Promise<ProductionOrder> {
    const order = this.ordersRepository.create({
      ...data,
      status: ProductionStatus.PENDING,
      currentPhase: ProductionPhase.CREATION,
    });
    return this.ordersRepository.save(order);
  }

  async updateOrder(id: number, data: Partial<ProductionOrder>): Promise<ProductionOrder> {
    await this.ordersRepository.update(id, data);
    return this.findOrderById(id);
  }

  async assignToCraftsman(orderId: number, craftsmanId: number): Promise<ProductionOrder> {
    const order = await this.findOrderById(orderId);
    
    if (order.status !== ProductionStatus.PENDING) {
      throw new BadRequestException('Order is not pending');
    }

    await this.ordersRepository.update(orderId, {
      currentHolderId: craftsmanId,
    });

    return this.findOrderById(orderId);
  }

  async dispatchToUser(orderId: number, data: DispatchData): Promise<ProductionOrder> {
    const { userId, userRole, assignedToUserId, initialGoldWeight, finalGoldWeight, stonesUsed, centralStonesCount, surroundingStonesCount, finalProductWeight, images, notes, cancelled, cancellationMotif } = data;
    
    const order = await this.findOrderById(orderId);
    const phase = order.currentPhase || ProductionPhase.CREATION;

    console.log('=== DISPATCH DEBUG ===');
    console.log('stonesUsed received:', JSON.stringify(stonesUsed));
    console.log('finalGoldWeight:', finalGoldWeight);
    console.log('phase:', phase);
    console.log('======================');

    const phaseFlow: Record<ProductionPhase, { nextPhase: ProductionPhase | null; status: ProductionStatus; allowedRole: string }> = {
      [ProductionPhase.CREATION]: { nextPhase: ProductionPhase.STONE_SETTING, status: ProductionStatus.IN_SETTING, allowedRole: 'craftsman' },
      [ProductionPhase.STONE_SETTING]: { nextPhase: ProductionPhase.POLISHING, status: ProductionStatus.IN_POLISHING, allowedRole: 'stone_setter' },
      [ProductionPhase.POLISHING]: { nextPhase: null, status: ProductionStatus.COMPLETED, allowedRole: 'polisher' },
    };

    const current = phaseFlow[phase];
    if (!current) {
      throw new BadRequestException('Invalid production phase');
    }

    if (userRole !== current.allowedRole && userRole !== 'admin') {
      throw new BadRequestException(`Only ${current.allowedRole} can receive this production`);
    }

    // Validate gold usage doesn't exceed inventory
    if (!cancelled && phase === ProductionPhase.CREATION && finalGoldWeight) {
      const goldInventory = await this.inventoryRepository.findOne({
        where: { userId, type: InventoryType.GOLD }
      });
      const availableGold = goldInventory ? Number(goldInventory.quantity) : 0;
      if (Number(finalGoldWeight) > availableGold) {
        throw new BadRequestException(`Quantité d'or utilisée (${finalGoldWeight}g) supérieure au stock disponible (${availableGold}g)`);
      }
    }

    // Validate stone usage doesn't exceed inventory
    if (!cancelled && stonesUsed && stonesUsed.length > 0) {
      for (const stone of stonesUsed) {
        const stoneInventory = await this.inventoryRepository.findOne({
          where: { 
            userId, 
            type: InventoryType.STONE, 
            stoneType: stone.stoneType as StoneUsedType,
            ...(stone.stoneType === 'lot' ? { palier: stone.palier } : {}),
            ...(stone.stoneId ? { stoneId: stone.stoneId } : {})
          }
        });
        if (stoneInventory) {
          const available = Number(stoneInventory.quantity);
          const used = Number(stone.caratsUsed);
          if (used > available) {
            throw new BadRequestException(`Quantité utilisée pour ${stone.stoneCode || 'pierre'} (${used}ct) supérieure au stock disponible (${available}ct)`);
          }
        }
      }
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      let goldUsed = 0;
      
      if (!cancelled) {
        // For creation phase: use finalGoldWeight as the gold used (weight of finished piece)
        if (phase === ProductionPhase.CREATION && finalGoldWeight) {
          goldUsed = Number(finalGoldWeight);
          if (goldUsed > 0) {
            await this.inventoryService.useFromInventory(userId, {
              type: InventoryType.GOLD,
              quantity: goldUsed,
            });
          }
        }

        if (stonesUsed && stonesUsed.length > 0) {
          for (const stone of stonesUsed) {
            await this.inventoryService.useFromInventory(userId, {
              type: InventoryType.STONE,
              stoneType: stone.stoneType as StoneUsedType,
              palier: stone.palier,
              quantity: Number(stone.caratsUsed),
            });
          }
        }
      }

      const historyPhaseName = this.mapPhaseToHistory(phase);
      const phaseHistory = new PhaseHistory();
      phaseHistory.productionOrderId = orderId;
      phaseHistory.phaseName = historyPhaseName;
      phaseHistory.userId = userId;
      phaseHistory.status = cancelled ? HistoryPhaseStatus.CANCELLED : HistoryPhaseStatus.COMPLETED;
      if (finalGoldWeight) {
        phaseHistory.finalGoldWeight = Number(finalGoldWeight);
        phaseHistory.goldUsed = Number(finalGoldWeight);
      }
      if (stonesUsed) phaseHistory.stonesUsed = stonesUsed;
      if (images) phaseHistory.images = images;
      if (notes) phaseHistory.notes = notes;
      if (cancellationMotif) phaseHistory.cancellationMotif = cancellationMotif;
      if (centralStonesCount !== undefined) phaseHistory.centralStonesCount = centralStonesCount;
      if (surroundingStonesCount !== undefined) phaseHistory.surroundingStonesCount = surroundingStonesCount;
      if (finalProductWeight !== undefined) phaseHistory.finalProductWeight = Number(finalProductWeight);
      if (cancelled) {
        phaseHistory.cancelledById = userId;
        phaseHistory.cancelledAt = new Date();
      }
      await queryRunner.manager.save(phaseHistory);

      if (!cancelled) {
        const next = current.nextPhase;
        const newStatus = next ? current.status : ProductionStatus.COMPLETED;
        const isComplete = newStatus === ProductionStatus.COMPLETED;

        const updateData: any = {
          currentHolderId: assignedToUserId || userId,
          status: newStatus,
          actualCompletionDate: isComplete ? new Date() : null,
        };

        if (next) {
          updateData.currentPhase = next;
        }

        await queryRunner.manager.update(ProductionOrder, orderId, updateData);

        if (isComplete) {
          await this.deductInventory(orderId, queryRunner);
        }
      } else {
        await queryRunner.manager.update(ProductionOrder, orderId, {
          status: ProductionStatus.CANCELLED,
          currentHolderId: null,
        });
      }

      await queryRunner.commitTransaction();
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }

    return this.findOrderById(orderId);
  }

  private mapPhaseToHistory(phase: ProductionPhase): HistoryPhaseName {
    switch (phase) {
      case ProductionPhase.CREATION:
        return HistoryPhaseName.CREATION;
      case ProductionPhase.STONE_SETTING:
        return HistoryPhaseName.STONE_SETTING;
      case ProductionPhase.POLISHING:
        return HistoryPhaseName.POLISHING;
      default:
        return HistoryPhaseName.CREATION;
    }
  }

  async startProduction(orderId: number, userId: number, initialGoldWeight?: number): Promise<ProductionOrder> {
    const order = await this.findOrderById(orderId);

    if (order.status !== ProductionStatus.PENDING) {
      throw new BadRequestException('Production already started');
    }

    if (initialGoldWeight) {
      await this.inventoryService.useFromInventory(userId, {
        type: InventoryType.GOLD,
        quantity: Number(initialGoldWeight),
      });
    }

    await this.ordersRepository.update(orderId, {
      currentHolderId: userId,
      status: ProductionStatus.IN_PRODUCTION,
      currentPhase: ProductionPhase.CREATION,
    });

    return this.findOrderById(orderId);
  }

  private async deductInventory(orderId: number, queryRunner?: any): Promise<void> {
    const qr = queryRunner || this.dataSource.createQueryRunner();
    if (!queryRunner) {
      await qr.connect();
      await qr.startTransaction();
    }

    try {
      const materials = await this.prodMaterialsRepository.find({ where: { productionOrderId: orderId } });
      for (const m of materials) {
        await qr.manager.increment(Material, { id: m.materialId }, 'quantityGrams', -Number(m.gramsUsed));
      }

      const stones = await this.prodStonesRepository.find({ where: { productionOrderId: orderId } });
      for (const s of stones) {
        await qr.manager.increment(Stone, { id: s.stoneId }, 'availableCarats', -Number(s.caratsUsed));
      }

      if (!queryRunner) {
        await qr.commitTransaction();
      }
    } catch (err) {
      if (!queryRunner) {
        await qr.rollbackTransaction();
      }
      throw err;
    } finally {
      if (!queryRunner) {
        await qr.release();
      }
    }
  }

  async getPhasesByOrder(orderId: number): Promise<ProdPhaseEntity[]> {
    return this.phasesRepository.find({
      where: { productionOrderId: orderId },
      relations: ['assignedTo'],
      order: { id: 'ASC' }
    });
  }

  async getPhaseHistory(orderId: number): Promise<PhaseHistory[]> {
    return this.phaseHistoryRepository.find({
      where: { productionOrderId: orderId },
      relations: ['user', 'cancelledBy'],
      order: { createdAt: 'ASC' }
    });
  }

  async getAllPhaseHistory(filters?: { phaseName?: string; userId?: number; status?: string }): Promise<PhaseHistory[]> {
    const query = this.phaseHistoryRepository.createQueryBuilder('history')
      .leftJoinAndSelect('history.user', 'user')
      .leftJoinAndSelect('history.cancelledBy', 'cancelledBy')
      .leftJoinAndSelect('history.productionOrder', 'order')
      .orderBy('history.createdAt', 'DESC');

    if (filters?.phaseName) {
      query.andWhere('history.phaseName = :phaseName', { phaseName: filters.phaseName });
    }
    if (filters?.userId) {
      query.andWhere('history.userId = :userId', { userId: filters.userId });
    }
    if (filters?.status) {
      query.andWhere('history.status = :status', { status: filters.status });
    }

    return query.getMany();
  }

  async reassignOrder(orderId: number, user: any, data: {
    reason?: string;
    returnToAdmin?: boolean;
    newHolderId?: number;
    newPhase?: string;
  }): Promise<ProductionOrder> {
    if (user.role !== 'admin') {
      throw new BadRequestException('Only admin can reassign orders');
    }

    const order = await this.findOrderById(orderId);
    
    if (order.status === ProductionStatus.COMPLETED) {
      throw new BadRequestException('Cannot reassign completed orders');
    }

    const updateData: any = {};

    // Handle reason
    if (data.reason) {
      updateData.notes = (order.notes || '') + `\n[Réassignation par admin - ${new Date().toLocaleString()}] ${data.reason}`;
    }

    // Handle holder assignment
    if (data.returnToAdmin) {
      updateData.currentHolderId = null;
    } else if (data.newHolderId) {
      updateData.currentHolderId = data.newHolderId;
    }

    // Handle phase change
    if (data.newPhase) {
      const validPhases = ['creation', 'stone_setting', 'polishing'];
      if (!validPhases.includes(data.newPhase)) {
        throw new BadRequestException('Invalid phase. Must be: creation, stone_setting, or polishing');
      }
      updateData.currentPhase = data.newPhase as ProductionPhase;
      
      // Update status based on phase
      if (data.newPhase === 'creation') {
        updateData.status = ProductionStatus.IN_PRODUCTION;
      } else if (data.newPhase === 'stone_setting') {
        updateData.status = ProductionStatus.IN_SETTING;
      } else if (data.newPhase === 'polishing') {
        updateData.status = ProductionStatus.IN_POLISHING;
      }
    }

    await this.ordersRepository.update(orderId, updateData);
    return this.findOrderById(orderId);
  }

  async reclaimOrder(orderId: number, user: any, data: {
    currentWeight: number;
    images?: string[];
    reason: string;
  }): Promise<ProductionOrder> {
    const order = await this.findOrderById(orderId);

    // Admin can reclaim any order, regular users must be the current holder
    if (user.role !== 'admin' && order.currentHolderId !== user.id) {
      throw new BadRequestException('You are not the current holder of this order');
    }

    if (order.status === ProductionStatus.COMPLETED || order.status === ProductionStatus.CANCELLED) {
      throw new BadRequestException('Cannot reclaim completed or cancelled orders');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Record the reclamation in phase history
      const phase = order.currentPhase || ProductionPhase.CREATION;
      const historyPhaseName = this.mapPhaseToHistory(phase);
      
      const phaseHistory = new PhaseHistory();
      phaseHistory.productionOrderId = orderId;
      phaseHistory.phaseName = historyPhaseName;
      phaseHistory.userId = user.id;
      phaseHistory.status = HistoryPhaseStatus.RECLAIMED;
      phaseHistory.finalGoldWeight = Number(data.currentWeight);
      phaseHistory.images = data.images;
      phaseHistory.notes = `[RÉCLAMATION] ${data.reason}`;
      phaseHistory.cancellationMotif = data.reason;
      phaseHistory.cancelledById = user.id;
      phaseHistory.cancelledAt = new Date();
      
      await queryRunner.manager.save(phaseHistory);

      // Return order to admin
      await queryRunner.manager.update(ProductionOrder, orderId, {
        currentHolderId: null,
        status: ProductionStatus.RECLAIMED,
        notes: (order.notes || '') + `\n[Réclamation par ${user.username} - ${new Date().toLocaleString()}] Raison: ${data.reason}`
      });

      await queryRunner.commitTransaction();
      return this.findOrderById(orderId);
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }
}
