import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Subject, takeUntil, debounceTime } from 'rxjs';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { Select } from 'primeng/select';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { TagModule } from 'primeng/tag';
import { CheckboxModule } from 'primeng/checkbox';
import { TooltipModule } from 'primeng/tooltip';
import { MessageService } from 'primeng/api';
import { ApiService } from '../../core/services/api.service';
import { AutocompleteComponent, AutocompleteItem } from '../../shared/components/autocomplete/autocomplete.component';

@Component({
  selector: 'app-stones',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TableModule,
    ButtonModule,
    CardModule,
    InputTextModule,
    InputNumberModule,
    Select,
    DialogModule,
    ToastModule,
    TagModule,
    CheckboxModule,
    TooltipModule,
    AutocompleteComponent
  ],
  providers: [MessageService],
  templateUrl: './stones.component.html',
  styleUrls: ['./stones.component.scss']
})
export class StonesComponent implements OnInit, OnDestroy {
  stones: any[] = [];
  displayDialog = false;
  editMode = false;
  editingStoneId: number | null = null;
  stoneForm!: FormGroup;
  suppliers: any[] = [];

  // Filter state
  searchTerm = '';
  filterCategorie = '';
  filterStoneType = '';
  filterCouleur = '';
  showFilters = false;
  showZeroRemaining = true;
  
  private destroy$ = new Subject<void>();
  
  categories = [
    { value: 'diamond', label: 'Diamant' },
    { value: 'emerald', label: 'Émeraude' },
    { value: 'ruby', label: 'Rubis' },
    { value: 'sapphire', label: 'Saphir' },
    { value: 'other', label: 'Autre' }
  ];
  
  formes = [
    { value: 'round', label: 'Rond' },
    { value: 'princess', label: 'Princesse' },
    { value: 'emerald', label: 'Émeraude' },
    { value: 'cushion', label: 'Coussin' },
    { value: 'oval', label: 'Ovale' },
    { value: 'pear', label: 'Poire' },
    { value: 'marquise', label: 'Marquise' },
    { value: 'radiant', label: 'Radiant' },
    { value: 'asscher', label: 'Asscher' },
    { value: 'heart', label: 'Cœur' }
  ];
  
  stoneInventoryTypes = [
    { value: 'pierre', label: 'Pierre (entière)' },
    { value: 'lot', label: 'Lot' }
  ];
  
  qualites = [
    { value: 'naturel', label: 'Naturel' },
    { value: 'cvd', label: 'CVD' },
    { value: 'hpht', label: 'HPHT' }
  ];
  
  paliers = [
    { value: 4, label: '0.003 - 0.005' },
    { value: 5, label: '0.005 - 0.015' },
    { value: 6, label: '0.02 - 0.04' },
    { value: 7, label: '0.05 - 0.07' },
    { value: 8, label: '0.08 - 0.12' },
    { value: 9, label: '0.13 - 0.17' },
    { value: 10, label: '0.18 - 0.2' },
    { value: 11, label: '0.2 - 0.24' },
    { value: 12, label: '0.25 - 0.29' },
    { value: 13, label: '0.3 - 0.35' },
    { value: 14, label: '0.36 - 0.39' },
    { value: 15, label: '0.4 - 0.44' },
    { value: 16, label: '0.45 - 0.49' },
    { value: 17, label: '0.5 - 0.59' },
    { value: 18, label: '0.6 - 0.69' },
    { value: 19, label: '0.7 - 0.79' },
    { value: 20, label: '0.8 - 0.89' },
    { value: 21, label: '0.9 - 0.99' },
    { value: 22, label: '1 - 1.49' },
    { value: 23, label: '0.005 - 0.15' }
  ];
  
  couleurs = [
    { value: 'D', label: 'D - Incolore exceptionnel' },
    { value: 'E', label: 'E - Incolore exceptionnel' },
    { value: 'F', label: 'F - Incolore exceptionnel' },
    { value: 'G', label: 'G - Incolore' },
    { value: 'H', label: 'H - Incolore' },
    { value: 'I', label: 'I - Presque incolore' },
    { value: 'J', label: 'J - Presque incolore' },
    { value: 'K', label: 'K - Légèrement teinté' },
    { value: 'L', label: 'L - Légèrement teinté' },
    { value: 'M', label: 'M - Légèrement teinté' },
    { value: 'N', label: 'N - Très légèrement teinté' }
  ];
  
  clartes = [
    { value: 'FL', label: 'FL - Sans défaut' },
    { value: 'IF', label: 'IF - Pur à la loupe' },
    { value: 'VVS1', label: 'VVS1 - Très très légèrement inclus' },
    { value: 'VVS2', label: 'VVS2 - Très très légèrement inclus' },
    { value: 'VS1', label: 'VS1 - Très légèrement inclus' },
    { value: 'VS2', label: 'VS2 - Très légèrement inclus' },
    { value: 'SI1', label: 'SI1 - Légèrement inclus' },
    { value: 'SI2', label: 'SI2 - Légèrement inclus' },
    { value: 'I1', label: 'I1 - Inclus (Piqué 1)' },
    { value: 'I2', label: 'I2 - Inclus (Piqué 2)' },
    { value: 'I3', label: 'I3 - Inclus (Piqué 3)' }
  ];
  
  coupes = [
    { value: 'excellent', label: 'Excellente' },
    { value: 'very_good', label: 'Très Bonne' },
    { value: 'good', label: 'Bonne' },
    { value: 'fair', label: 'Acceptable' },
    { value: 'poor', label: 'Médiocre' }
  ];
  
  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    private cdr: ChangeDetectorRef,
    private messageService: MessageService
  ) {}
  
  ngOnInit(): void {
    this.initForm();
    this.loadStones();
    this.loadSuppliers();
  }
  
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
  
  initForm(): void {
    this.stoneForm = this.fb.group({
      categorie: ['', Validators.required],
      designation: [null, Validators.required],
      forme: [''],
      stoneType: ['lot'],
      palier: [null],
      couleur: [''],
      poidsCarats: [0, [Validators.required, Validators.min(0.01)]],
      prixParCarat: [0, [Validators.required, Validators.min(0.01)]],
      total: [0],
      qualite: [''],
      clarte: [''],
      coupe: [''],
      numCertificat: [''],
      fournisseurId: [null],
      margeG: [0, Validators.min(0)],
      margeP: [0, Validators.min(0)],
      prixVenteG: [0],
      prixVenteP: [0],
      tva: [19, [Validators.min(0)]],
      montantTva: [0]
    });
    
    this.stoneForm.valueChanges.pipe(
      takeUntil(this.destroy$),
      debounceTime(100)
    ).subscribe(() => {
      this.calculateValues();
    });
  }
  
  calculateValues(): void {
    const poids = this.stoneForm.get('poidsCarats')?.value || 0;
    const prixCarat = this.stoneForm.get('prixParCarat')?.value || 0;
    const margeG = this.stoneForm.get('margeG')?.value || 0;
    const margeP = this.stoneForm.get('margeP')?.value || 0;
    const tva = this.stoneForm.get('tva')?.value || 19;
    
    const total = poids * prixCarat;
    const prixVenteG = total + (total * margeG / 100);
    const prixVenteP = prixVenteG + (prixVenteG * margeP / 100);
    const montantTva = prixVenteP * (tva / 100);
    
    this.stoneForm.patchValue({
      total: Number(total.toFixed(3)),
      prixVenteG: Number(prixVenteG.toFixed(3)),
      prixVenteP: Number(prixVenteP.toFixed(3)),
      montantTva: Number(montantTva.toFixed(3))
    }, { emitEvent: false });
  }
  
  onCategoryChange(): void {
    this.stoneForm.patchValue({ designation: null, forme: '' });
  }
  
  onDesignationChange(event: any): void {
    this.stoneForm.patchValue({ designation: event });
  }
  
  loadStones(): void {
    this.api.get('stones').subscribe({
      next: (data: any) => {
        this.stones = data;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error loading stones:', err)
    });
  }
  
  loadSuppliers(): void {
    this.api.get('suppliers').subscribe({
      next: (data: any) => {
        this.suppliers = data.map((s: any) => ({ id: s.id, label: s.name }));
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error loading suppliers:', err)
    });
  }
  
  openNew(): void {
    this.editMode = false;
    this.editingStoneId = null;
    this.stoneForm.reset({
      categorie: 'diamond',
      designation: null,
      forme: 'round',
      stoneType: 'lot',
      palier: null,
      couleur: '',
      poidsCarats: 0,
      prixParCarat: 0,
      total: 0,
      qualite: '',
      clarte: '',
      coupe: '',
      numCertificat: '',
      fournisseurId: null,
      margeG: 0,
      margeP: 0,
      prixVenteG: 0,
      prixVenteP: 0,
      tva: 19,
      montantTva: 0
    });
    this.displayDialog = true;
  }
  
  editStone(stone: any): void {
    this.editMode = true;
    this.editingStoneId = stone.id;
    this.stoneForm.patchValue({
      categorie: stone.categorie || 'diamond',
      designation: stone.designation ? { id: stone.id, label: stone.designation } : null,
      forme: stone.forme || '',
      stoneType: stone.stoneType || 'lot',
      palier: stone.palier || null,
      couleur: stone.couleur || '',
      poidsCarats: Number(stone.availableCarats) || 0,
      prixParCarat: Number(stone.prixParCarat) || 0,
      qualite: stone.qualite || '',
      clarte: stone.clarte || '',
      coupe: stone.coupe || '',
      numCertificat: stone.numCertificat || '',
      fournisseurId: stone.fournisseurId || null,
      margeG: Number(stone.margeG) || 0,
      margeP: Number(stone.margeP) || 0,
      tva: Number(stone.tva) || 19,
    });
    this.displayDialog = true;
  }
  
  saveStone(): void {
    if (this.stoneForm.invalid) {
      this.stoneForm.markAllAsTouched();
      this.messageService.add({ severity: 'error', summary: 'Erreur', detail: 'Veuillez remplir tous les champs obligatoires' });
      return;
    }
    
    const formValue = this.stoneForm.value;
    const stoneData: any = {
      categorie: formValue.categorie,
      designation: formValue.designation?.label || formValue.designation,
      forme: formValue.forme || null,
      stoneType: formValue.stoneType || null,
      palier: formValue.palier || null,
      couleur: formValue.couleur || null,
      poidsCarats: formValue.poidsCarats,
      prixParCarat: formValue.prixParCarat,
      qualite: formValue.qualite || null,
      clarte: formValue.clarte || null,
      coupe: formValue.coupe || null,
      numCertificat: formValue.numCertificat || null,
      fournisseurId: formValue.fournisseurId || null,
      margeG: formValue.margeG,
      margeP: formValue.margeP,
      tva: formValue.tva
    };
    
    const request = this.editMode
      ? this.api.put(`stones/${this.editingStoneId}`, stoneData)
      : this.api.post('stones', stoneData);
    
    request.subscribe({
      next: () => {
        this.loadStones();
        this.displayDialog = false;
        this.messageService.add({ severity: 'success', summary: 'Succès', detail: 'Pierre enregistrée avec succès' });
      },
      error: (err) => {
        console.error('Error saving stone:', err);
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: 'Erreur lors de l\'enregistrement' });
      }
    });
  }
   
  deleteStone(id: number): void {
    if (confirm('Supprimer cette pierre ?')) {
      this.api.delete(`stones/${id}`).subscribe({
        next: () => {
          this.loadStones();
          this.messageService.add({ severity: 'success', summary: 'Succès', detail: 'Pierre supprimée' });
        },
        error: (err) => {
          console.error('Error deleting stone:', err);
          this.messageService.add({ severity: 'error', summary: 'Erreur', detail: 'Erreur lors de la suppression' });
        }
      });
    }
  }
  
  // ── Filter ──────────────────────────────────────────────────────────────

  get filteredStones(): any[] {
    let result = this.stones;
    if (this.searchTerm.trim()) {
      const q = this.searchTerm.toLowerCase();
      result = result.filter(s =>
        s.code?.toLowerCase().includes(q) ||
        s.designation?.toLowerCase().includes(q) ||
        s.couleur?.toLowerCase().includes(q) ||
        s.numCertificat?.toLowerCase().includes(q)
      );
    }
    if (this.filterCategorie) result = result.filter(s => s.categorie === this.filterCategorie);
    if (this.filterStoneType) result = result.filter(s => s.stoneType === this.filterStoneType);
    if (this.filterCouleur) result = result.filter(s => s.couleur === this.filterCouleur);
    if (!this.showZeroRemaining) result = result.filter(s => (s.remainingQuantity ?? 0) > 0);
    return result;
  }

  get activeFilterCount(): number {
    let n = 0;
    if (this.filterCategorie) n++;
    if (this.filterStoneType) n++;
    if (this.filterCouleur) n++;
    if (!this.showZeroRemaining) n++;
    return n;
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.filterCategorie = '';
    this.filterStoneType = '';
    this.filterCouleur = '';
    this.showZeroRemaining = true;
  }

  // ── Label helpers ────────────────────────────────────────────────────────

  getCategoryLabel(cat: string): string {
    return this.categories.find(c => c.value === cat)?.label || cat;
  }

  getCategorySeverity(cat: string): 'success' | 'secondary' | 'info' | 'warn' | 'danger' | 'contrast' {
    const map: Record<string, 'success' | 'secondary' | 'info' | 'warn' | 'danger' | 'contrast'> = {
      diamond: 'info', emerald: 'success', ruby: 'danger', sapphire: 'contrast', other: 'secondary'
    };
    return map[cat] || 'secondary';
  }

  getFormeLabel(forme: string): string {
    return this.formes.find(f => f.value === forme)?.label || forme || '-';
  }

  getStoneTypeLabel(type: string): string {
    return this.stoneInventoryTypes.find(t => t.value === type)?.label || type || '-';
  }

  getStoneTypeSeverity(type: string): 'success' | 'secondary' | 'info' | 'warn' | 'danger' | 'contrast' {
    return type === 'pierre' ? 'contrast' : 'warn';
  }

  getPalierLabel(palier: number): string {
    const found = this.paliers.find(p => p.value === palier);
    return found ? found.label : (palier ? String(palier) : '—');
  }
}
