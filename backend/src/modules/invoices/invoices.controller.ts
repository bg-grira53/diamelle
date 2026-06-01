import { Controller, Get, Post, Put, Delete, Param, Query, Body, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { InvoicesService } from './invoices.service';
import { Invoice, InvoicePaymentStatus, PaymentMethod } from './entities/invoice.entity';

@ApiTags('invoices')
@Controller('invoices')
export class InvoicesController {
  constructor(private readonly invoicesService: InvoicesService) {}

  @Get()
  @ApiOperation({ summary: 'Get all invoices' })
  findAll(@Query('customerId') customerId?: number, @Query('paymentStatus') paymentStatus?: string): Promise<Invoice[]> {
    return this.invoicesService.findAll({ customerId, paymentStatus });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get invoice by ID' })
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Invoice> {
    return this.invoicesService.findById(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create invoice' })
  create(@Body() data: Partial<Invoice>): Promise<Invoice> {
    return this.invoicesService.create(data);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update invoice' })
  update(@Param('id', ParseIntPipe) id: number, @Body() data: Partial<Invoice>): Promise<Invoice> {
    return this.invoicesService.update(id, data);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete invoice' })
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.invoicesService.remove(id);
  }

  @Post('from-sales-order/:salesOrderId')
  @ApiOperation({ summary: 'Create invoice from sales order' })
  createFromSalesOrder(@Param('salesOrderId', ParseIntPipe) salesOrderId: number): Promise<Invoice> {
    return this.invoicesService.createFromSalesOrder(salesOrderId);
  }

  @Post(':id/calculate')
  @ApiOperation({ summary: 'Calculate invoice totals' })
  calculate(@Param('id', ParseIntPipe) id: number): Promise<Invoice> {
    return this.invoicesService.calculateInvoice(id);
  }

  @Put(':id/payment')
  @ApiOperation({ summary: 'Update payment status' })
  updatePayment(
    @Param('id', ParseIntPipe) id: number,
    @Body() data: { status: InvoicePaymentStatus; method?: PaymentMethod }
  ): Promise<Invoice> {
    return this.invoicesService.updatePaymentStatus(id, data.status, data.method);
  }
}
