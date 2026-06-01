import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, DeepPartial } from 'typeorm';
import { SalesOrder, SalesOrderStatus } from './entities/sales-order.entity';
import { SalesOrderItem, SalesOrderItemType } from './entities/sales-order-item.entity';
import { Product } from '../products/entities/product.entity';
import { ProductionOrder, ProductionStatus, ProductionPhase, Priority } from '../production/entities/production-order.entity';
import { ProductionService } from '../production/production.service';

@Injectable()
export class SalesService {
  constructor(
    @InjectRepository(SalesOrder)
    private ordersRepository: Repository<SalesOrder>,
    @InjectRepository(SalesOrderItem)
    private orderItemsRepository: Repository<SalesOrderItem>,
    @InjectRepository(Product)
    private productsRepository: Repository<Product>,
    @InjectRepository(ProductionOrder)
    private productionOrdersRepository: Repository<ProductionOrder>,
    private dataSource: DataSource,
  ) {}

  async findAll(filters?: { status?: string; customerId?: number }): Promise<SalesOrder[]> {
    const query = this.ordersRepository.createQueryBuilder('order')
      .leftJoinAndSelect('order.customer', 'customer')
      .leftJoinAndSelect('order.createdBy', 'createdBy')
      .leftJoinAndSelect('order.items', 'items')
      .orderBy('order.createdAt', 'DESC');
    
    if (filters?.status) query.andWhere('order.status = :status', { status: filters.status });
    if (filters?.customerId) query.andWhere('order.customerId = :customerId', { customerId: filters.customerId });
    
    return query.getMany();
  }

  async findById(id: number): Promise<SalesOrder> {
    const order = await this.ordersRepository.findOne({
      where: { id },
      relations: ['customer', 'createdBy', 'items']
    });
    if (!order) throw new NotFoundException(`Order ${id} not found`);
    return order;
  }

  async create(data: Partial<SalesOrder>): Promise<SalesOrder> {
    const orderData: any = { ...data };
    orderData.subtotal = orderData.subtotal ? Number(orderData.subtotal) : null;
    orderData.discountAmount = orderData.discountAmount ? Number(orderData.discountAmount) : null;
    orderData.discountPercentage = orderData.discountPercentage ? Number(orderData.discountPercentage) : null;
    orderData.taxAmount = orderData.taxAmount ? Number(orderData.taxAmount) : null;
    orderData.totalAmount = orderData.totalAmount ? Number(orderData.totalAmount) : null;
    
    const order = new SalesOrder();
    Object.assign(order, orderData);
    order.orderDate = new Date();
    const savedOrder = await this.ordersRepository.save(order);
    
    if (data.items && data.items.length > 0) {
      const items: DeepPartial<SalesOrderItem>[] = [];
      for (const item of data.items) {
        const itemData: any = { ...item };
        itemData.orderId = savedOrder.id;
        itemData.quantity = Number(item.quantity) || 1;
        itemData.unitPrice = Number(item.unitPrice) || 0;
        itemData.unitCost = item.unitCost ? Number(item.unitCost) : null;
        itemData.subtotal = Number(item.subtotal) || (Number(item.unitPrice) || 0);
        items.push(itemData);
      }
      await this.orderItemsRepository.save(items);
    }
    
    return this.findById(savedOrder.id);
  }

  async update(id: number, data: Partial<SalesOrder>): Promise<SalesOrder> {
    const orderData: any = { ...data };
    delete orderData.items;
    delete orderData.customer;
    delete orderData.createdBy;
    
    if (orderData.subtotal) orderData.subtotal = Number(orderData.subtotal);
    if (orderData.discountAmount) orderData.discountAmount = Number(orderData.discountAmount);
    if (orderData.discountPercentage) orderData.discountPercentage = Number(orderData.discountPercentage);
    if (orderData.taxAmount) orderData.taxAmount = Number(orderData.taxAmount);
    if (orderData.totalAmount) orderData.totalAmount = Number(orderData.totalAmount);
    
    await this.ordersRepository.update(id, orderData);
    
    if (data.items !== undefined) {
      await this.orderItemsRepository.delete({ orderId: id });
      
      if (data.items && data.items.length > 0) {
        const items: DeepPartial<SalesOrderItem>[] = [];
        for (const item of data.items) {
          const itemData: any = { ...item };
          itemData.orderId = id;
          itemData.quantity = Number(item.quantity) || 1;
          itemData.unitPrice = Number(item.unitPrice) || 0;
          itemData.unitCost = item.unitCost ? Number(item.unitCost) : null;
          itemData.subtotal = Number(item.subtotal) || (Number(item.unitPrice) || 0);
          items.push(itemData);
        }
        await this.orderItemsRepository.save(items);
      }
    }
    
    return this.findById(id);
  }

  async calculateTotals(id: number): Promise<SalesOrder> {
    const order = await this.findById(id);
    const TVA_RATE = 0.19;
    
    const subtotal = Number(order.subtotal) || 0;
    const discountAmount = Number(order.discountAmount) || 0;
    const taxableAmount = subtotal - discountAmount;
    const taxAmount = taxableAmount * TVA_RATE;
    const totalAmount = taxableAmount + taxAmount;
    
    await this.ordersRepository.update(id, {
      taxAmount,
      totalAmount
    });
    
    return this.findById(id);
  }

  async delete(id: number): Promise<void> {
    const order = await this.findById(id);
    
    // Delete order items first
    await this.orderItemsRepository.delete({ orderId: id });
    
    // Delete the order
    await this.ordersRepository.delete(id);
  }

  async confirmOrder(id: number, userId: number): Promise<SalesOrder> {
    const order = await this.findById(id);
    
    if (order.status !== SalesOrderStatus.DRAFT) {
      throw new BadRequestException('Only draft orders can be confirmed');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      let hasProductionItems = false;

      for (const item of order.items) {
        if (item.itemType === SalesOrderItemType.EXISTING) {
          // Check stock and decrease
          const product = await queryRunner.manager.findOne(Product, { where: { id: item.productId } });
          if (!product || (product.stockQuantity || 0) < 1) {
            throw new BadRequestException(`Product ${product?.name || item.productId} is out of stock`);
          }
          await queryRunner.manager.update(Product, item.productId, {
            stockQuantity: (product.stockQuantity || 0) - 1
          });
        } else if (item.itemType === SalesOrderItemType.PRODUCTION) {
          // Create production order
          hasProductionItems = true;
          const productionOrder = queryRunner.manager.create(ProductionOrder, {
            productId: item.productId,
            customerId: order.customerId,
            quantity: 1,
            status: ProductionStatus.PENDING,
            currentPhase: ProductionPhase.CREATION,
            priority: Priority.NORMAL,
            notes: `Production for Sales Order ${order.orderNumber}`,
            createdById: userId,
            salesOrderItemId: item.id,
            productionCost: item.unitCost || 0
          });
          const savedProduction = await queryRunner.manager.save(productionOrder);
          
          // Update item with production order ID
          await queryRunner.manager.update(SalesOrderItem, item.id, {
            productionOrderId: savedProduction.id
          });
        }
      }

      // Update order status
      const newStatus = hasProductionItems ? SalesOrderStatus.IN_PRODUCTION : SalesOrderStatus.CONFIRMED;
      await queryRunner.manager.update(SalesOrder, id, { status: newStatus });

      await queryRunner.commitTransaction();
      return this.findById(id);
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async deliverOrder(id: number): Promise<SalesOrder> {
    const order = await this.findById(id);
    
    if (order.status !== SalesOrderStatus.READY && order.status !== SalesOrderStatus.CONFIRMED) {
      throw new BadRequestException('Only ready or confirmed orders can be delivered');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Mark production orders as sold
      for (const item of order.items) {
        if (item.productionOrderId) {
          await queryRunner.manager.update(ProductionOrder, item.productionOrderId, {
            isSold: true
          });
          
          // Add to finished goods inventory
          if (item.productId) {
            const product = await queryRunner.manager.findOne(Product, { where: { id: item.productId } });
            if (product) {
              await queryRunner.manager.update(Product, item.productId, {
                stockQuantity: (product.stockQuantity || 0) + 1
              });
            }
          }
        }
      }

      await queryRunner.manager.update(SalesOrder, id, { status: SalesOrderStatus.DELIVERED });

      await queryRunner.commitTransaction();
      return this.findById(id);
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async getProductionStatus(id: number): Promise<any> {
    const order = await this.findById(id);
    const productionStatuses: any[] = [];

    for (const item of order.items) {
      if (item.productionOrderId) {
        const prodOrder = await this.productionOrdersRepository.findOne({
          where: { id: item.productionOrderId }
        });
        if (prodOrder) {
          productionStatuses.push({
            itemId: item.id,
            designation: item.designation,
            productionOrderId: prodOrder.id,
            status: prodOrder.status,
            currentPhase: prodOrder.currentPhase,
            orderNumber: prodOrder.orderNumber
          });
        }
      }
    }

    return productionStatuses;
  }
}
