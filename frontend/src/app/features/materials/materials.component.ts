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
  selector: 'app-materials',
  standalone: true,
  imports: [CommonModule, TableModule, ButtonModule, CardModule, InputTextModule, DialogModule, FormsModule],
  templateUrl: './materials.component.html',
  styleUrl: './materials.component.scss'
})
export class MaterialsComponent implements OnInit {
  materials: any[] = [];
  displayDialog = false;
  editMode = false;
  newMaterial: any = {};

  constructor(private api: ApiService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void { this.loadMaterials(); }

  loadMaterials(): void { this.api.get('materials').subscribe({ next: (data: any) => { this.materials = data; this.cdr.detectChanges(); }, error: (err) => console.error('Error loading materials:', err) }); }

  openNew(): void {
    this.editMode = false;
    this.newMaterial = { materialType: 'gold', purity: '18k', color: 'yellow', quantityGrams: 0, costPerGram: 0 };
    this.displayDialog = true;
  }

  saveMaterial(): void {
    if (this.editMode) this.api.put('materials/' + this.newMaterial.id, this.newMaterial).subscribe({ next: () => { this.loadMaterials(); this.displayDialog = false; } });
    else this.api.post('materials', this.newMaterial).subscribe({ next: () => { this.loadMaterials(); this.displayDialog = false; } });
  }

  editMaterial(m: any): void { this.editMode = true; this.newMaterial = {...m}; this.displayDialog = true; }

  deleteMaterial(id: number): void { if (confirm('Supprimer?')) this.api.delete('materials/' + id).subscribe({ next: () => this.loadMaterials() }); }

  getMaterialTypeLabel(type: string): string { const l: any = { gold: 'Or', silver: 'Argent', platinum: 'Platine' }; return l[type] || type; }
  getColorLabel(color: string): string { const l: any = { yellow: 'Jaune', white: 'Blanc', rose: 'Rose' }; return l[color] || color; }
}
