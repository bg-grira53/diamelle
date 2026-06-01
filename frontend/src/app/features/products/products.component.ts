import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Subject, takeUntil, debounceTime } from 'rxjs';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { Select } from 'primeng/select';
import { TextareaModule } from 'primeng/textarea';
import { Toast } from 'primeng/toast';
import { TagModule } from 'primeng/tag';
import { MessageService } from 'primeng/api';
import { ApiService } from '../../core/services/api.service';
import { AutocompleteComponent, AutocompleteItem } from '../../shared/components/autocomplete/autocomplete.component';
import { FileUploadComponent, UploadedFile } from '../../shared/components/file-upload/file-upload.component';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TableModule,
    ButtonModule,
    CardModule,
    DialogModule,
    InputTextModule,
    InputNumberModule,
    Select,
    TextareaModule,
    Toast,
    TagModule,
    AutocompleteComponent,
    FileUploadComponent
  ],
  providers: [MessageService],
  templateUrl: './products.component.html',
  styleUrls: ['./products.component.scss']
})
export class ProductsComponent implements OnInit, OnDestroy {
  products: any[] = [];
  displayDialog = false;
  editMode = false;
  productForm!: FormGroup;
  uploadedFiles: UploadedFile[] = [];
  selectedProductId: number = 0;
  
  familles: any[] = [];
  artisans: any[] = [];
  
  titres = ['18K', '14K', '9K', '24K'];
  couleurs = ['Jaune', 'Blanc', 'Rose', 'Bicolore'];
  
  private destroy$ = new Subject<void>();
  
  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    private cdr: ChangeDetectorRef,
    private messageService: MessageService
  ) {}
  
  ngOnInit(): void {
    this.initForm();
    this.loadProducts();
    this.loadFamilles();
    this.loadArtisans();
  }
  
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
  
  initForm(): void {
    this.productForm = this.fb.group({
      designation: [null, Validators.required],
      famille: [null],
      titre: [null],
      poids: [0, Validators.min(0)],
      couleur: [null],
      prixGramme: [0, Validators.min(0)],
      prixGrammeMO: [0, Validators.min(0)],
      total: [0],
      poids18K: [0],
      artisanId: [null],
      notes: [null]
    });
    
    this.productForm.valueChanges.pipe(
      takeUntil(this.destroy$),
      debounceTime(100)
    ).subscribe(() => {
      this.calculateValues();
    });
  }
  
  calculateValues(): void {
    const poids = this.productForm.get('poids')?.value || 0;
    const prixGramme = this.productForm.get('prixGramme')?.value || 0;
    const prixGrammeMO = this.productForm.get('prixGrammeMO')?.value || 0;
    
    const total = poids * prixGramme + (poids * prixGrammeMO);
    const poids18K = poids * 0.75;
    
    this.productForm.patchValue({
      total: Number(total.toFixed(3)),
      poids18K: Number(poids18K.toFixed(3))
    }, { emitEvent: false });
  }
  
  loadProducts(): void {
    this.api.get('products').subscribe({
      next: (data: any) => {
        this.products = data;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error loading products:', err)
    });
  }
  
  loadFamilles(): void {
    this.api.get('products/categories').subscribe({
      next: (data: any) => {
        this.familles = data.map((c: any) => ({ id: c.id, label: c.name }));
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error loading familles:', err)
    });
  }
  
  loadArtisans(): void {
    this.api.get('products/artisans').subscribe({
      next: (data: any) => {
        this.artisans = data.map((u: any) => ({ 
          id: u.id, 
          label: `${u.firstName} ${u.lastName}` 
        }));
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error loading artisans:', err)
    });
  }
  
  openNew(): void {
    this.editMode = false;
    this.selectedProductId = 0;
    this.uploadedFiles = [];
    this.productForm.reset({
      designation: null,
      famille: null,
      titre: null,
      poids: 0,
      couleur: null,
      prixGramme: 0,
      prixGrammeMO: 0,
      total: 0,
      poids18K: 0,
      artisanId: null,
      notes: null
    });
    this.displayDialog = true;
  }
  
  editProduct(product: any): void {
    this.editMode = true;
    this.selectedProductId = product.id;
    this.uploadedFiles = [];
    
    const designationValue = product.designation ? { id: product.id, label: product.designation } : null;
    
    this.productForm.patchValue({
      designation: designationValue,
      famille: product.famille || product.categoryId,
      titre: product.titre,
      poids: product.poids || product.baseWeightGrams || 0,
      couleur: product.couleur,
      prixGramme: product.prixGramme || 0,
      prixGrammeMO: product.prixGrammeMO || 0,
      total: product.total || 0,
      poids18K: product.poids18K || 0,
      artisanId: product.artisanId,
      notes: product.notes || null
    });
    
    this.displayDialog = true;
  }
  
  onFilesChange(files: UploadedFile[]): void {
    this.uploadedFiles = files;
  }
  
  async saveProduct(): Promise<void> {
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      this.messageService.add({ 
        severity: 'error', 
        summary: 'Erreur', 
        detail: 'Veuillez remplir tous les champs obligatoires' 
      });
      return;
    }
    
    const formValue = this.productForm.value;
    
    let imageUrls: string[] = [];
    if (this.uploadedFiles.length > 0) {
      try {
        for (const file of this.uploadedFiles) {
          if (file.optimizedFile) {
            const url = await this.uploadImage(file);
            imageUrls.push(url);
          }
        }
      } catch (err) {
        console.error('Error uploading images:', err);
      }
    }
    
    const productData: any = {
      designation: formValue.designation?.label || formValue.designation,
      categoryId: formValue.famille,
      famille: formValue.famille,
      titre: formValue.titre,
      poids: formValue.poids,
      couleur: formValue.couleur,
      prixGramme: formValue.prixGramme,
      prixGrammeMO: formValue.prixGrammeMO,
      total: formValue.total,
      poids18K: formValue.poids18K,
      artisanId: formValue.artisanId,
      baseWeightGrams: formValue.poids,
      calculatedCost: formValue.total,
      name: formValue.designation?.label || formValue.designation,
      notes: formValue.notes
    };
    
    if (imageUrls.length > 0) {
      productData.imageUrl = JSON.stringify(imageUrls);
    }
    
    const request = this.editMode
      ? this.api.put(`products/${this.selectedProductId}`, productData)
      : this.api.post('products', productData);
    
    request.subscribe({
      next: () => {
        this.loadProducts();
        this.displayDialog = false;
        this.messageService.add({ 
          severity: 'success', 
          summary: 'Succès', 
          detail: this.editMode ? 'Article modifié avec succès' : 'Article créé avec succès' 
        });
      },
      error: (err) => {
        console.error('Error saving product:', err);
        this.messageService.add({ 
          severity: 'error', 
          summary: 'Erreur', 
          detail: 'Erreur lors de l\'enregistrement' 
        });
      }
    });
  }
  
  async uploadImage(uploadedFile: UploadedFile): Promise<string> {
    return new Promise((resolve, reject) => {
      const formData = new FormData();
      formData.append('file', uploadedFile.optimizedFile || uploadedFile.file);
      
      this.api.uploadFile<{ url: string }>('upload', formData).subscribe({
        next: (response) => {
          resolve(response.url || '');
        },
        error: (err) => {
          reject(err);
        }
      });
    });
  }
  
  deleteProduct(id: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cet article?')) {
      this.api.delete(`products/${id}`).subscribe({
        next: () => {
          this.loadProducts();
          this.messageService.add({ 
            severity: 'success', 
            summary: 'Succès', 
            detail: 'Article supprimé' 
          });
        },
        error: (err) => {
          console.error('Error deleting product:', err);
          this.messageService.add({ 
            severity: 'error', 
            summary: 'Erreur', 
            detail: 'Erreur lors de la suppression' 
          });
        }
      });
    }
  }
  
  getFamilleLabel(id: number): string {
    const famille = this.familles.find(f => f.id === id);
    return famille?.label || '-';
  }
  
  formatArtisanName(artisanId: number | null): string {
    if (!artisanId) return '-';
    const artisan = this.artisans.find(a => a.id === artisanId);
    return artisan?.label || '-';
  }
}
