import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Subject, takeUntil, debounceTime, switchMap, of } from 'rxjs';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { Select } from 'primeng/select';
import { TextareaModule } from 'primeng/textarea';
import { Toast } from 'primeng/toast';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { AutocompleteComponent } from '../../shared/components/autocomplete/autocomplete.component';
import { FileUploadComponent, UploadedFile } from '../../shared/components/file-upload/file-upload.component';

@Component({
  selector: 'app-sales',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TableModule,
    ButtonModule,
    CardModule,
    TagModule,
    DialogModule,
    InputTextModule,
    InputNumberModule,
    Select,
    TextareaModule,
    Toast,
    AutocompleteComponent,
    FileUploadComponent,
  ],
  providers: [MessageService],
  templateUrl: './sales.component.html',
  styleUrl: './sales.component.scss'
})
export class SalesComponent implements OnInit, OnDestroy {
  orders: any[] = [];
  displayDialog = false;
  editMode = false;
  newOrder: any = {};
  currentUser: any = null;

  // Client search
  clientSearchTerm = '';
  filteredCustomers: any[] = [];
  selectedCustomer: any = null;
  private clientSearchSubject = new Subject<string>();

  // New client dialog
  displayNewClientDialog = false;
  newClientForm!: FormGroup;
  savingClient = false;

  // Article search
  articleSearchCode = '';
  filteredProducts: any[] = [];
  private searchSubject = new Subject<string>();
  private destroy$ = new Subject<void>();

  // New product dialog
  displayNewProductDialog = false;
  newProductForm!: FormGroup;
  familles: any[] = [];
  artisans: any[] = [];
  savingProduct = false;
  uploadedFiles: UploadedFile[] = [];
  titres = ['18K', '14K', '9K', '24K'];
  couleurs = ['Jaune', 'Blanc', 'Rose', 'Bicolore'];

  // Production status dialog
  displayProductionStatus = false;
  productionStatuses: any[] = [];
  selectedOrderForProduction: any = null;

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    private auth: AuthService,
    private cdr: ChangeDetectorRef,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.auth.getCurrentUser();
    this.loadOrders();
    this.loadFamilles();
    this.loadArtisans();
    this.initProductForm();
    this.initClientForm();

    this.clientSearchSubject.pipe(
      debounceTime(300),
      switchMap(q => this.api.get<any[]>('customers', q ? { search: q } : {})),
      takeUntil(this.destroy$)
    ).subscribe({
      next: (data: any) => { this.filteredCustomers = data; this.cdr.detectChanges(); }
    });

    this.searchSubject.pipe(
      debounceTime(300),
      switchMap(q => q.length > 0
        ? this.api.get<any[]>('products/search', { q })
        : of([])),
      takeUntil(this.destroy$)
    ).subscribe({
      next: (data: any) => { this.filteredProducts = data; this.cdr.detectChanges(); }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ── Data loading ──────────────────────────────────────────────────────────

  loadOrders(): void {
    this.api.get('sales-orders').subscribe({
      next: (data: any) => { this.orders = data; this.cdr.detectChanges(); },
      error: (err) => console.error('Error:', err)
    });
  }

  loadFamilles(): void {
    this.api.get('products/categories').subscribe({
      next: (data: any) => { this.familles = data.map((c: any) => ({ id: c.id, label: c.name })); this.cdr.detectChanges(); }
    });
  }

  loadArtisans(): void {
    this.api.get('products/artisans').subscribe({
      next: (data: any) => {
        this.artisans = data.map((u: any) => ({ id: u.id, label: `${u.firstName} ${u.lastName}` }));
        this.cdr.detectChanges();
      }
    });
  }

  // ── Sales order dialog ────────────────────────────────────────────────────

  openNew(): void {
    this.editMode = false;
    this.newOrder = {
      status: 'draft',
      paymentStatus: 'pending',
      orderDate: '',
      deliveryDate: '',
      discountPercentage: 0,
      taxAmount: 0,
      totalAmount: 0,
      items: []
    };
    this.selectedCustomer = null;
    this.clientSearchTerm = '';
    this.filteredCustomers = [];
    this.articleSearchCode = '';
    this.filteredProducts = [];
    this.displayDialog = true;
  }

  editOrder(order: any): void {
    this.editMode = true;
    this.selectedCustomer = order.customer
      ? { id: order.customer.id, firstName: order.customer.firstName, lastName: order.customer.lastName }
      : null;
    this.clientSearchTerm = this.selectedCustomer
      ? `${this.selectedCustomer.firstName} ${this.selectedCustomer.lastName}`
      : '';
    this.filteredCustomers = [];
    this.newOrder = {
      ...order,
      orderDate: order.orderDate ? new Date(order.orderDate).toISOString().split('T')[0] : '',
      deliveryDate: order.deliveryDate ? new Date(order.deliveryDate).toISOString().split('T')[0] : '',
      items: order.items ? [...order.items] : []
    };
    this.articleSearchCode = '';
    this.filteredProducts = [];
    this.displayDialog = true;
  }

  // ── Client search ─────────────────────────────────────────────────────────

  onClientSearch(): void {
    this.selectedCustomer = null;
    this.newOrder.customerId = null;
    this.clientSearchSubject.next(this.clientSearchTerm.trim());
  }

  selectCustomer(customer: any): void {
    this.selectedCustomer = customer;
    this.newOrder.customerId = customer.id;
    this.clientSearchTerm = `${customer.firstName} ${customer.lastName}`;
    this.filteredCustomers = [];
  }

  clearCustomer(): void {
    this.selectedCustomer = null;
    this.newOrder.customerId = null;
    this.clientSearchTerm = '';
    this.filteredCustomers = [];
    this.clientSearchSubject.next('');
  }

  initClientForm(): void {
    this.newClientForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      phone: [''],
      email: ['']
    });
  }

  openNewClientDialog(): void {
    this.newClientForm.reset({ firstName: '', lastName: '', phone: '', email: '' });
    this.displayNewClientDialog = true;
  }

  saveNewClient(): void {
    if (this.newClientForm.invalid) { this.newClientForm.markAllAsTouched(); return; }
    this.savingClient = true;
    const v = this.newClientForm.value;
    this.api.post<any>('customers', v).subscribe({
      next: (customer) => {
        this.savingClient = false;
        this.displayNewClientDialog = false;
        this.selectCustomer(customer);
        this.messageService.add({ severity: 'success', summary: 'Client créé', detail: `${customer.firstName} ${customer.lastName} ajouté.` });
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.savingClient = false;
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: 'Impossible de créer le client.' });
        console.error(err);
        this.cdr.detectChanges();
      }
    });
  }

  // ── Article search ────────────────────────────────────────────────────────

  onCodeSearch(): void {
    if (!this.articleSearchCode.trim()) { this.filteredProducts = []; return; }
    this.searchSubject.next(this.articleSearchCode.trim());
  }

  isAlreadyAdded(productId: number): boolean {
    return !!(this.newOrder.items && this.newOrder.items.some((i: any) => i.productId === productId));
  }

  addProductToOrder(product: any, itemType: 'existing' | 'production' = product.itemType || 'existing'): void {
    if (this.isAlreadyAdded(product.id)) {
      this.messageService.add({ severity: 'warn', summary: 'Doublon', detail: `"${product.designation || product.name}" est déjà dans la commande.` });
      return;
    }
    if (!this.newOrder.items) this.newOrder.items = [];
    this.newOrder.items.push({
      productId: product.id,
      articleNumber: product.articleNumber,
      designation: product.designation || product.name,
      quantity: 1,
      itemType,
      unitPrice: Number(product.retailPrice) || 0,
      unitCost: Number(product.calculatedCost) || 0,
      subtotal: Number(product.retailPrice) || 0
    });
    this.articleSearchCode = '';
    this.filteredProducts = [];
    this.recalculateTotals();
  }

  removeItem(index: number): void {
    this.newOrder.items.splice(index, 1);
    this.recalculateTotals();
  }

  // ── New product dialog ────────────────────────────────────────────────────

  initProductForm(): void {
    this.newProductForm = this.fb.group({
      designation: [null, Validators.required],
      famille: [null],
      titre: [null],
      poids: [0, Validators.min(0)],
      couleur: [null],
      prixGramme: [0, Validators.min(0)],
      prixGrammeMO: [0, Validators.min(0)],
      total: [{ value: 0, disabled: true }],
      poids18K: [{ value: 0, disabled: true }],
      artisanId: [null],
      notes: [null]
    });

    this.newProductForm.valueChanges.pipe(takeUntil(this.destroy$), debounceTime(100))
      .subscribe(() => this.calculateProductValues());
  }

  calculateProductValues(): void {
    const poids = this.newProductForm.get('poids')?.value || 0;
    const prixGramme = this.newProductForm.get('prixGramme')?.value || 0;
    const prixGrammeMO = this.newProductForm.get('prixGrammeMO')?.value || 0;
    this.newProductForm.patchValue({
      total: Number((poids * prixGramme + poids * prixGrammeMO).toFixed(3)),
      poids18K: Number((poids * 0.75).toFixed(3))
    }, { emitEvent: false });
  }

  openNewProductDialog(): void {
    this.newProductForm.reset({
      designation: null, famille: null, titre: null,
      poids: 0, couleur: null, prixGramme: 0, prixGrammeMO: 0,
      total: 0, poids18K: 0, artisanId: null, notes: null
    });
    this.uploadedFiles = [];
    this.displayNewProductDialog = true;
  }

  onFilesChange(files: UploadedFile[]): void {
    this.uploadedFiles = files;
  }

  async saveNewProduct(): Promise<void> {
    if (this.newProductForm.invalid) { this.newProductForm.markAllAsTouched(); return; }
    this.savingProduct = true;
    const v = this.newProductForm.getRawValue();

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

    const data: any = {
      designation: v.designation?.label || v.designation,
      name: v.designation?.label || v.designation,
      categoryId: v.famille,
      famille: v.famille,
      titre: v.titre,
      poids: v.poids,
      couleur: v.couleur,
      prixGramme: v.prixGramme,
      prixGrammeMO: v.prixGrammeMO,
      total: v.total,
      poids18K: v.poids18K,
      artisanId: v.artisanId,
      baseWeightGrams: v.poids,
      calculatedCost: v.total,
      notes: v.notes,
      itemType: 'production'
    };
    if (imageUrls.length > 0) {
      data.imageUrl = JSON.stringify(imageUrls);
    }

    this.api.post('products', data).subscribe({
      next: (product: any) => {
        this.savingProduct = false;
        this.displayNewProductDialog = false;
        this.addProductToOrder(product, 'production');
        this.messageService.add({ severity: 'success', summary: 'Article créé', detail: `${product.designation || product.name} ajouté à la commande.` });
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.savingProduct = false;
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: 'Impossible de créer l\'article.' });
        console.error(err);
        this.cdr.detectChanges();
      }
    });
  }

  uploadImage(uploadedFile: UploadedFile): Promise<string> {
    return new Promise((resolve, reject) => {
      const formData = new FormData();
      formData.append('file', uploadedFile.optimizedFile || uploadedFile.file);
      this.api.uploadFile<{ url: string }>('upload', formData).subscribe({
        next: (response) => resolve(response.url || ''),
        error: (err) => reject(err)
      });
    });
  }

  // ── Totals ────────────────────────────────────────────────────────────────

  calculateSubtotal(): number {
    if (!this.newOrder.items) return 0;
    return this.newOrder.items.reduce((sum: number, item: any) => sum + (item.subtotal || 0), 0);
  }

  recalculateTotals(): void {
    const subtotal = this.calculateSubtotal();
    const discount = (subtotal * (this.newOrder.discountPercentage || 0)) / 100;
    const afterDiscount = subtotal - discount;
    this.newOrder.subtotal = subtotal;
    this.newOrder.discountAmount = discount;
    this.newOrder.taxAmount = afterDiscount * 0.19;
    this.newOrder.totalAmount = afterDiscount + this.newOrder.taxAmount;
  }

  saveOrder(): void {
    this.recalculateTotals();
    const req = this.editMode
      ? this.api.put('sales-orders/' + this.newOrder.id, this.newOrder)
      : this.api.post('sales-orders', this.newOrder);
    req.subscribe({
      next: () => { this.loadOrders(); this.displayDialog = false; },
      error: (err) => console.error('Error:', err)
    });
  }

  // ── Order actions ─────────────────────────────────────────────────────────

  confirmOrder(order: any): void {
    if (!confirm('Confirmer cette vente? Cela créera les ordres de production nécessaires.')) return;
    this.api.post('sales-orders/' + order.id + '/confirm', { userId: this.currentUser.id }).subscribe({
      next: () => { this.loadOrders(); alert('Vente confirmée!'); },
      error: (err) => alert('Erreur: ' + err.message)
    });
  }

  deliverOrder(order: any): void {
    if (!confirm('Marquer cette vente comme livrée?')) return;
    this.api.post('sales-orders/' + order.id + '/deliver', {}).subscribe({
      next: () => { this.loadOrders(); alert('Vente livrée!'); },
      error: (err) => alert('Erreur: ' + err.message)
    });
  }

  viewProductionStatus(order: any): void {
    this.selectedOrderForProduction = order;
    this.api.get('sales-orders/' + order.id + '/production-status').subscribe({
      next: (data: any) => { this.productionStatuses = data; this.displayProductionStatus = true; this.cdr.detectChanges(); },
      error: (err) => console.error('Error:', err)
    });
  }

  deleteOrder(id: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette vente?')) {
      this.api.delete('sales-orders/' + id).subscribe({
        next: () => this.loadOrders(),
        error: (err) => console.error('Error:', err)
      });
    }
  }

  // ── Labels ────────────────────────────────────────────────────────────────

  getStatusLabel(s: string): string {
    const l: any = { draft: 'Brouillon', confirmed: 'Confirmé', in_production: 'En production', ready: 'Prêt', delivered: 'Livré', cancelled: 'Annulé' };
    return l[s] || s;
  }

  getStatusSeverity(s: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | undefined {
    const l: any = { draft: 'secondary', confirmed: 'info', in_production: 'info', ready: 'success', delivered: 'success', cancelled: 'danger' };
    return l[s] || 'info';
  }

  getPaymentLabel(s: string): string {
    const l: any = { pending: 'En attente', partial: 'Partiel', paid: 'Payé' };
    return l[s] || s;
  }

  getPaymentSeverity(s: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | undefined {
    const l: any = { pending: 'warning', partial: 'info', paid: 'success' };
    return l[s] || 'info';
  }

  getItemTypeLabel(type: string): string { return type === 'existing' ? 'Existant' : 'Production'; }

  getProductionStatusLabel(status: string): string {
    const l: any = { pending: 'En attente', in_production: 'En production', in_setting: 'En sertissage', in_polishing: 'En polissage', completed: 'Terminé' };
    return l[status] || status;
  }
}
