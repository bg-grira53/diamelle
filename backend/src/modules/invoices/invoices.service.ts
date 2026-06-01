import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Invoice, InvoiceType, InvoicePaymentStatus, PaymentMethod } from './entities/invoice.entity';
import { InvoiceItem } from './entities/invoice-item.entity';
import { SalesOrder } from '../sales/entities/sales-order.entity';

@Injectable()
export class InvoicesService {
  private readonly TVA_RATE = 0.19;
  private readonly TIMBRE_FISCAL_THRESHOLD = 1000;
  private readonly TIMBRE_FISCAL_AMOUNT = 0.6;

  constructor(
    @InjectRepository(Invoice)
    private invoicesRepository: Repository<Invoice>,
    @InjectRepository(InvoiceItem)
    private invoiceItemsRepository: Repository<InvoiceItem>,
    @InjectRepository(SalesOrder)
    private salesOrdersRepository: Repository<SalesOrder>,
  ) {}

  async findAll(filters?: { customerId?: number; paymentStatus?: string }): Promise<Invoice[]> {
    const query = this.invoicesRepository.createQueryBuilder('invoice')
      .leftJoinAndSelect('invoice.customer', 'customer')
      .leftJoinAndSelect('invoice.salesOrder', 'salesOrder')
      .leftJoinAndSelect('invoice.items', 'items')
      .orderBy('invoice.invoiceDate', 'DESC');
    
    if (filters?.customerId) query.andWhere('invoice.customerId = :customerId', { customerId: filters.customerId });
    if (filters?.paymentStatus) query.andWhere('invoice.paymentStatus = :paymentStatus', { paymentStatus: filters.paymentStatus });
    
    return query.getMany();
  }

  async findById(id: number): Promise<Invoice> {
    const invoice = await this.invoicesRepository.findOne({
      where: { id },
      relations: ['customer', 'salesOrder', 'salesOrder.items', 'createdBy', 'items']
    });
    if (!invoice) throw new NotFoundException(`Invoice ${id} not found`);
    return invoice;
  }

  async create(data: Partial<Invoice>): Promise<Invoice> {
    const invoice = this.invoicesRepository.create(data);
    return this.invoicesRepository.save(invoice);
  }

  async update(id: number, data: Partial<Invoice>): Promise<Invoice> {
    await this.invoicesRepository.update(id, data);
    return this.findById(id);
  }

  async remove(id: number): Promise<void> {
    const invoice = await this.findById(id);
    await this.invoicesRepository.remove(invoice);
  }

  async createFromSalesOrder(salesOrderId: number): Promise<Invoice> {
    const salesOrder = await this.salesOrdersRepository.findOne({
      where: { id: salesOrderId },
      relations: ['customer', 'items']
    });
    
    if (!salesOrder) throw new NotFoundException(`Sales order ${salesOrderId} not found`);
    
    const invoice = this.invoicesRepository.create({
      salesOrderId,
      customerId: salesOrder.customerId,
      invoiceDate: new Date(),
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      invoiceType: InvoiceType.STANDARD,
      subtotal: salesOrder.subtotal,
      discountAmount: salesOrder.discountAmount,
    });
    
    const savedInvoice = await this.invoicesRepository.save(invoice);
    
    if (salesOrder.items && salesOrder.items.length > 0) {
      const invoiceItems = salesOrder.items.map(item => {
        return this.invoiceItemsRepository.create({
          invoiceId: savedInvoice.id,
          productId: item.productId,
          designation: item.designation,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          subtotal: item.subtotal
        });
      });
      await this.invoiceItemsRepository.save(invoiceItems);
    }
    
    return this.findById(savedInvoice.id);
  }

  async calculateInvoice(id: number): Promise<Invoice> {
    const invoice = await this.findById(id);
    
    const subtotal = Number(invoice.subtotal) || 0;
    const discountAmount = Number(invoice.discountAmount) || 0;
    
    const taxableAmount = subtotal - discountAmount;
    const tvaAmount = taxableAmount * this.TVA_RATE;
    const totalAmountHt = taxableAmount;
    const timbreFiscal = taxableAmount > this.TIMBRE_FISCAL_THRESHOLD ? this.TIMBRE_FISCAL_AMOUNT : 0;
    const totalAmountTtc = taxableAmount + tvaAmount + timbreFiscal;
    
    await this.invoicesRepository.update(id, {
      taxableAmount,
      tvaAmount,
      timbreFiscal,
      totalAmountHt,
      totalAmountTtc
    });
    
    return this.findById(id);
  }

  async updatePaymentStatus(id: number, status: InvoicePaymentStatus, method?: PaymentMethod): Promise<Invoice> {
    await this.invoicesRepository.update(id, {
      paymentStatus: status,
      paymentMethod: method
    });
    return this.findById(id);
  }
}
