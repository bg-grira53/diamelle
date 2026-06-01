import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { DialogModule } from 'primeng/dialog';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [CommonModule, TableModule, ButtonModule, CardModule, InputTextModule, DialogModule, FormsModule],
  templateUrl: './customers.component.html',
  styleUrl: './customers.component.scss'
})
export class CustomersComponent implements OnInit {
  customers: any[] = [];
  displayDialog = false;
  editMode = false;
  newCustomer: any = {};

  constructor(private api: ApiService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void { this.loadCustomers(); }

  loadCustomers(): void {
    this.api.get('customers').subscribe({
      next: (data: any) => { this.customers = data; this.cdr.detectChanges(); },
      error: (err) => console.error(err)
    });
  }

  openNew(): void {
    this.editMode = false;
    this.newCustomer = { customerType: 'individual' };
    this.displayDialog = true;
  }

  saveCustomer(): void {
    if (this.editMode) {
      this.api.put('customers/' + this.newCustomer.id, this.newCustomer).subscribe({ next: () => { this.loadCustomers(); this.displayDialog = false; } });
    } else {
      this.api.post('customers', this.newCustomer).subscribe({ next: () => { this.loadCustomers(); this.displayDialog = false; } });
    }
  }

  editCustomer(c: any): void { this.editMode = true; this.newCustomer = {...c}; this.displayDialog = true; }

  deleteCustomer(id: number): void {
    if (confirm('Êtes-vous sûr?')) {
      this.api.delete('customers/' + id).subscribe({ next: () => this.loadCustomers() });
    }
  }
}
