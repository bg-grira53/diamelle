import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-invoices',
  standalone: true,
  imports: [CommonModule, TableModule, ButtonModule, CardModule, TagModule, DialogModule, InputTextModule, FormsModule],
  templateUrl: './invoices.component.html',
  styleUrl: './invoices.component.scss'
})
export class InvoicesComponent implements OnInit {
  invoices: any[] = [];
  customers: any[] = [];
  salesOrders: any[] = [];
  displayDialog = false;
  showCreateFromOrder = false;
  editMode = false;
  newInvoice: any = {};
  selectedOrderId: any = null;

  constructor(private api: ApiService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void { this.loadInvoices(); this.loadCustomers(); this.loadSalesOrders(); }

  loadInvoices(): void {
    this.api.get('invoices').subscribe({
      next: (data: any) => { this.invoices = data; this.cdr.detectChanges(); },
      error: (err) => console.error('Error:', err)
    });
  }

  loadCustomers(): void {
    this.api.get('customers').subscribe({
      next: (data: any) => { this.customers = data; this.cdr.detectChanges(); },
      error: (err) => console.error('Error:', err)
    });
  }

  loadSalesOrders(): void {
    this.api.get('sales-orders').subscribe({
      next: (data: any) => { this.salesOrders = data; this.cdr.detectChanges(); },
      error: (err) => console.error('Error:', err)
    });
  }

  createFromOrder(): void {
    if (!this.selectedOrderId) return;
    
    this.api.post('invoices/from-sales-order/' + this.selectedOrderId, {}).subscribe({
      next: () => { 
        this.loadInvoices(); 
        this.showCreateFromOrder = false; 
        this.selectedOrderId = null;
      },
      error: (err) => console.error('Error:', err)
    });
  }

  openNew(): void {
    this.editMode = false;
    this.newInvoice = { 
      invoiceType: 'standard', 
      paymentStatus: 'unpaid', 
      invoiceDate: new Date().toISOString().split('T')[0], 
      dueDate: '', 
      totalAmountHt: 0, 
      discountAmount: 0,
      taxableAmount: 0,
      tvaAmount: 0, 
      timbreFiscal: 0, 
      totalAmountTtc: 0,
      items: []
    };
    this.displayDialog = true;
  }

  editInvoice(inv: any): void {
    this.editMode = true;
    this.newInvoice = { 
      ...inv,
      invoiceDate: inv.invoiceDate ? new Date(inv.invoiceDate).toISOString().split('T')[0] : '',
      dueDate: inv.dueDate ? new Date(inv.dueDate).toISOString().split('T')[0] : '',
      items: inv.items ? [...inv.items] : []
    };
    this.displayDialog = true;
  }

  saveInvoice(): void {
    if (this.editMode) {
      this.api.put('invoices/' + this.newInvoice.id, this.newInvoice).subscribe({
        next: () => { this.loadInvoices(); this.displayDialog = false; },
        error: (err) => console.error('Error:', err)
      });
    } else {
      this.api.post('invoices', this.newInvoice).subscribe({
        next: () => { this.loadInvoices(); this.displayDialog = false; },
        error: (err) => console.error('Error:', err)
      });
    }
  }

  deleteInvoice(id: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette facture?')) {
      this.api.delete('invoices/' + id).subscribe({
        next: () => this.loadInvoices(),
        error: (err) => console.error('Error:', err)
      });
    }
  }

  getStatusLabel(s: string): string {
    const l: any = { unpaid: 'Non payée', partial: 'Partiel', paid: 'Payée', overdue: 'En retard' };
    return l[s] || s;
  }

  getStatusSeverity(s: string): "success" | "info" | "warn" | "danger" | "secondary" | "contrast" | undefined {
    const l: any = { unpaid: 'warning', partial: 'info', paid: 'success', overdue: 'danger' };
    return l[s] || 'info';
  }
}
