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
  selector: 'app-suppliers',
  standalone: true,
  imports: [CommonModule, TableModule, ButtonModule, CardModule, InputTextModule, DialogModule, FormsModule],
  templateUrl: './suppliers.component.html',
  styleUrl: './suppliers.component.scss'
})
export class SuppliersComponent implements OnInit {
  suppliers: any[] = [];
  displayDialog = false;
  editMode = false;
  newSupplier: any = {};
  constructor(private api: ApiService, private cdr: ChangeDetectorRef) {}
  ngOnInit(): void { this.loadSuppliers(); }
  loadSuppliers(): void { this.api.get('suppliers').subscribe({ next: (data: any) => { this.suppliers = data; this.cdr.detectChanges(); }, error: (err) => console.error('Error:', err) }); }
  openNew(): void { this.editMode = false; this.newSupplier = {}; this.displayDialog = true; }
  saveSupplier(): void {
    if (this.editMode) this.api.put('suppliers/' + this.newSupplier.id, this.newSupplier).subscribe({ next: () => { this.loadSuppliers(); this.displayDialog = false; } });
    else this.api.post('suppliers', this.newSupplier).subscribe({ next: () => { this.loadSuppliers(); this.displayDialog = false; } });
  }
  editSupplier(s: any): void { this.editMode = true; this.newSupplier = {...s}; this.displayDialog = true; }
  deleteSupplier(id: number): void { if (confirm('Êtes-vous sûr?')) this.api.delete('suppliers/' + id).subscribe({ next: () => this.loadSuppliers() }); }
}
