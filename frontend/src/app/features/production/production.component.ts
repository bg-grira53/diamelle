import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { TooltipModule } from 'primeng/tooltip';
import { ToastModule } from 'primeng/toast';
import { SkeletonModule } from 'primeng/skeleton';
import { Select } from 'primeng/select';
import { MessageService } from 'primeng/api';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { FileUploadComponent, UploadedFile } from '../../shared/components/file-upload/file-upload.component';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-production',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    TableModule, ButtonModule, CardModule, TagModule,
    DialogModule, InputTextModule, InputNumberModule,
    TooltipModule, ToastModule, SkeletonModule, Select,
    FileUploadComponent,
  ],
  providers: [MessageService],
  templateUrl: './production.component.html',
  styleUrl: './production.component.scss'
})
export class ProductionComponent implements OnInit {
  orders: any[] = [];
  products: any[] = [];
  customers: any[] = [];
  users: any[] = [];
  loading = true;
  submitting = false;

  displayDialog = false;
  displayAssign = false;
  displayStart = false;
  displayDispatch = false;
  displayView = false;
  displayHistory = false;
  displayReassign = false;
  displayReclaim = false;
  editMode = false;
  newOrder: any = {};
  selectedOrder: any = null;

  assignUserId: any = null;
  finalGoldWeight = 0;
  dispatchStones: any[] = [];
  dispatchNotes = '';
  centralStonesCount = 0;
  surroundingStonesCount = 0;
  finalProductWeight = 0;
  uploadedImages: UploadedFile[] = [];
  uploadedImageUrls: string[] = [];
  reclaimImages: UploadedFile[] = [];
  reclaimImageUrls: string[] = [];
  assignedToUserId: any = null;
  nextRoleUsers: any[] = [];
  newStoneInput: any = { stoneId: null, carats: 0 };
  myGoldBalance = 0;
  myStoneInventory: any[] = [];
  selectedStoneInventory: any = null;
  currentUser: any = null;
  phaseHistory: any[] = [];
  isCancelled = false;
  displayImage = false;
  displayImageUrl = '';
  cancellationMotif = '';

  reassignReason = '';
  reassignNewPhase = '';
  reassignNewHolderId: any = null;
  allUsers: any[] = [];

  reclaimWeight: number | null = null;
  reclaimReason = '';

  palierMap: any = {
    4: '0.003–0.005', 5: '0.005–0.015', 6: '0.02–0.04', 7: '0.05–0.07',
    8: '0.08–0.12', 9: '0.13–0.17', 10: '0.18–0.2', 11: '0.2–0.24',
    12: '0.25–0.29', 13: '0.3–0.35', 14: '0.36–0.39', 15: '0.4–0.44',
    16: '0.45–0.49', 17: '0.5–0.59', 18: '0.6–0.69', 19: '0.7–0.79',
    20: '0.8–0.89', 21: '0.9–0.99', 22: '1–1.49'
  };

  constructor(
    private api: ApiService,
    private auth: AuthService,
    private cdr: ChangeDetectorRef,
    private msg: MessageService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.auth.getCurrentUser();
    this.loadOrders();
    this.loadProducts();
    this.loadCustomers();
    this.loadUsers();
    if (!this.isAdmin) this.loadMyInventory();
  }

  // ── Role helpers ──────────────────────────────────────────────────────────

  get isAdmin(): boolean { return this.currentUser?.role === 'admin'; }
  get canCreateOrder(): boolean {
    return this.currentUser?.role === 'admin' || this.currentUser?.role === 'manager';
  }

  isCurrentHolder(order: any): boolean {
    return this.currentUser?.id === order.currentHolderId || this.isAdmin;
  }

  canStart(order: any): boolean {
    if (!order.currentHolderId) return false;
    return order.currentHolderId === this.currentUser?.id || this.isAdmin;
  }

  // ── Computed lists ────────────────────────────────────────────────────────

  get myActiveOrders(): any[] {
    return this.orders.filter(o =>
      o.currentHolderId === this.currentUser?.id &&
      o.status !== 'completed' &&
      o.status !== 'cancelled'
    );
  }

  get craftsmenUsers(): any[] {
    return this.users.filter(u => u.role === 'craftsman');
  }

  // ── Data loading ──────────────────────────────────────────────────────────

  loadOrders(): void {
    this.loading = true;
    this.api.get('production-orders').subscribe({
      next: (data: any) => { this.orders = data; this.loading = false; this.cdr.detectChanges(); },
      error: () => { this.loading = false; }
    });
  }

  loadProducts(): void {
    this.api.get('products').subscribe({ next: (d: any) => { this.products = d; this.cdr.detectChanges(); } });
  }

  loadCustomers(): void {
    this.api.get('customers').subscribe({ next: (d: any) => { this.customers = d; this.cdr.detectChanges(); } });
  }

  loadUsers(): void {
    this.api.get('users').subscribe({ next: (d: any) => { this.users = d; this.cdr.detectChanges(); } });
  }

  loadMyInventory(): void {
    this.api.get('inventory/balance/gold/' + this.currentUser?.id).subscribe({
      next: (data: any) => { this.myGoldBalance = data || 0; this.cdr.detectChanges(); }
    });
    this.api.get('inventory/user/' + this.currentUser?.id).subscribe({
      next: (res: any) => {
        const data = res.data || res || [];
        this.myStoneInventory = data.filter((i: any) => i.type === 'stone');
        this.cdr.detectChanges();
      }
    });
  }

  // ── Order CRUD ────────────────────────────────────────────────────────────

  openNew(): void {
    this.editMode = false;
    this.newOrder = { quantity: 1, priority: 'normal' };
    this.displayDialog = true;
  }

  editOrder(order: any): void {
    this.editMode = true;
    this.newOrder = { ...order };
    this.displayDialog = true;
  }

  saveOrder(): void {
    this.submitting = true;
    this.api.post('production-orders', this.newOrder).subscribe({
      next: () => {
        this.loadOrders();
        this.displayDialog = false;
        this.submitting = false;
        this.msg.add({ severity: 'success', summary: 'Commande créée', detail: 'La commande a été enregistrée' });
      },
      error: (err: any) => {
        this.submitting = false;
        this.msg.add({ severity: 'error', summary: 'Erreur', detail: err.error?.message || err.message });
      }
    });
  }

  deleteOrder(id: number): void {
    if (!confirm('Supprimer cette commande ?')) return;
    this.api.delete('production-orders/' + id).subscribe({
      next: () => { this.loadOrders(); this.msg.add({ severity: 'info', summary: 'Supprimée', detail: 'Commande supprimée' }); },
      error: (err: any) => this.msg.add({ severity: 'error', summary: 'Erreur', detail: err.error?.message || err.message })
    });
  }

  viewOrder(order: any): void {
    this.api.get('production-orders/' + order.id).subscribe({
      next: (data: any) => { this.selectedOrder = data; this.displayView = true; this.cdr.detectChanges(); }
    });
  }

  // ── Assign ────────────────────────────────────────────────────────────────

  openAssign(order: any): void {
    this.selectedOrder = order;
    this.assignUserId = null;
    this.displayAssign = true;
  }

  confirmAssign(): void {
    this.submitting = true;
    this.api.post('production-orders/' + this.selectedOrder.id + '/assign', { craftsmanId: this.assignUserId }).subscribe({
      next: () => {
        this.loadOrders();
        this.displayAssign = false;
        this.submitting = false;
        this.msg.add({ severity: 'success', summary: 'Attribuée', detail: 'Commande attribuée avec succès' });
      },
      error: (err: any) => {
        this.submitting = false;
        this.msg.add({ severity: 'error', summary: 'Erreur', detail: err.error?.message || err.message });
      }
    });
  }

  // ── Start ─────────────────────────────────────────────────────────────────

  startProduction(order: any): void {
    this.selectedOrder = order;
    this.loadMyInventory();
    this.displayStart = true;
  }

  confirmStart(): void {
    this.submitting = true;
    this.api.post('production-orders/' + this.selectedOrder.id + '/start', { userId: this.currentUser.id }).subscribe({
      next: () => {
        this.loadOrders();
        this.loadMyInventory();
        this.displayStart = false;
        this.submitting = false;
        this.msg.add({ severity: 'success', summary: 'Démarrée', detail: 'Production démarrée' });
      },
      error: (err: any) => {
        this.submitting = false;
        this.msg.add({ severity: 'error', summary: 'Erreur', detail: err.error?.message || err.message });
      }
    });
  }

  // ── Dispatch ──────────────────────────────────────────────────────────────

  openDispatch(order: any): void {
    this.api.get('production-orders/' + order.id).subscribe({
      next: (data: any) => {
        this.selectedOrder = data;
        this.finalGoldWeight = 0;
        this.dispatchStones = [];
        this.dispatchNotes = '';
        this.centralStonesCount = 0;
        this.surroundingStonesCount = 0;
        this.finalProductWeight = 0;
        this.uploadedImages = [];
        this.uploadedImageUrls = [];
        this.isCancelled = false;
        this.cancellationMotif = '';
        this.assignedToUserId = null;
        this.newStoneInput = { stoneId: null, carats: 0 };
        this.selectedStoneInventory = null;
        this.loadMyInventory();
        this.loadNextRoleUsers(order.currentPhase);
        this.displayDispatch = true;
        this.cdr.detectChanges();
      }
    });
  }

  loadNextRoleUsers(currentPhase: string): void {
    const nextRole = currentPhase === 'creation' ? 'stone_setter'
      : currentPhase === 'stone_setting' ? 'polisher' : '';
    if (nextRole) {
      this.api.get('users/role/' + nextRole).subscribe({
        next: (data: any) => { this.nextRoleUsers = data; this.cdr.detectChanges(); },
        error: () => { this.nextRoleUsers = []; }
      });
    } else {
      this.nextRoleUsers = [];
    }
  }

  canDispatch(): boolean {
    if (this.selectedOrder?.currentPhase === 'creation') {
      if (this.getGoldUsedInDispatch() > this.myGoldBalance) return false;
    }
    if (this.selectedOrder?.currentPhase !== 'polishing' && !this.assignedToUserId) return false;
    if (this.isCancelled && !this.cancellationMotif) return false;
    return true;
  }

  getGoldUsedInDispatch(): number { return this.finalGoldWeight || 0; }

  confirmDispatch(): void {
    if (this.selectedOrder?.currentPhase === 'creation' && this.finalGoldWeight > this.myGoldBalance) {
      this.msg.add({ severity: 'error', summary: 'Stock insuffisant', detail: `Or utilisé (${this.finalGoldWeight}g) > solde disponible (${this.myGoldBalance}g)` });
      return;
    }
    if (this.selectedOrder?.currentPhase === 'stone_setting') {
      for (const stone of this.dispatchStones) {
        const inv = this.myStoneInventory.find((s: any) => s.stoneId === stone.stoneId);
        if (inv && Number(stone.caratsUsed) > Number(inv.quantity)) {
          this.msg.add({ severity: 'error', summary: 'Stock insuffisant', detail: `${stone.stoneCode}: ${stone.caratsUsed}ct > ${inv.quantity}ct disponible` });
          return;
        }
      }
    }

    const payload: any = {
      userId: this.currentUser.id,
      userRole: this.currentUser.role,
      assignedToUserId: this.assignedToUserId || null,
      finalGoldWeight: this.finalGoldWeight || null,
      stonesUsed: this.dispatchStones.length ? this.dispatchStones : null,
      centralStonesCount: this.selectedOrder?.currentPhase === 'stone_setting' ? (this.centralStonesCount || null) : null,
      surroundingStonesCount: this.selectedOrder?.currentPhase === 'stone_setting' ? (this.surroundingStonesCount || null) : null,
      finalProductWeight: this.selectedOrder?.currentPhase === 'stone_setting' ? (this.finalProductWeight || null) : null,
      images: this.uploadedImageUrls.length ? this.uploadedImageUrls : null,
      notes: this.dispatchNotes || null,
      cancelled: this.isCancelled,
      cancellationMotif: this.isCancelled ? this.cancellationMotif : null
    };

    this.submitting = true;
    this.api.post('production-orders/' + this.selectedOrder.id + '/dispatch', payload).subscribe({
      next: () => {
        this.loadOrders();
        this.loadMyInventory();
        this.displayDispatch = false;
        this.submitting = false;
        this.msg.add({ severity: 'success', summary: 'Phase validée', detail: 'La phase a été transmise avec succès' });
      },
      error: (err: any) => {
        this.submitting = false;
        this.msg.add({ severity: 'error', summary: 'Erreur', detail: err.error?.message || err.message });
      }
    });
  }

  // ── Stones ────────────────────────────────────────────────────────────────

  onStoneInventorySelect(): void {
    this.selectedStoneInventory = this.newStoneInput.stoneId
      ? this.myStoneInventory.find((s: any) => s.id === this.newStoneInput.stoneId) || null
      : null;
    this.newStoneInput.carats = 0;
  }

  addStoneToDispatch(): void {
    if (!this.selectedStoneInventory) return;
    const isWhole = this.selectedStoneInventory.stoneType === 'pierre';
    const isDiamond = this.selectedStoneInventory.stone?.categorie === 'diamond';
    const carats = isDiamond ? (isWhole ? this.selectedStoneInventory.quantity : (this.newStoneInput.carats || 0)) : 0;

    this.dispatchStones.push({
      stoneId: this.selectedStoneInventory.stoneId,
      stoneCode: this.selectedStoneInventory.stone?.code || 'STONE-' + this.selectedStoneInventory.stoneId,
      stoneType: this.selectedStoneInventory.stoneType,
      stoneCategory: this.selectedStoneInventory.stone?.categorie,
      palier: this.selectedStoneInventory.palier,
      caratsUsed: carats,
      isFullStone: isWhole
    });
    this.newStoneInput = { stoneId: null, carats: 0 };
    this.selectedStoneInventory = null;
  }

  removeStoneFromDispatch(i: number): void { this.dispatchStones.splice(i, 1); }

  // ── Images ────────────────────────────────────────────────────────────────

  onFilesChange(files: UploadedFile[], type: 'dispatch' | 'reclaim'): void {
    const existing = type === 'dispatch' ? this.uploadedImages : this.reclaimImages;
    const newFiles = files.filter(f => !existing.some(e => e.id === f.id));
    for (const file of newFiles) {
      if (file.optimizedFile) this.uploadFile(file.optimizedFile, type);
    }
    if (type === 'dispatch') this.uploadedImages = files;
    else this.reclaimImages = files;
  }

  uploadFile(file: File, type: 'dispatch' | 'reclaim'): void {
    const fd = new FormData();
    fd.append('images', file);
    this.api.uploadFile<{ urls: string[] }>('upload/phase-images', fd).subscribe({
      next: (res) => {
        if (res?.urls?.[0]) {
          if (type === 'dispatch') this.uploadedImageUrls.push(res.urls[0]);
          else this.reclaimImageUrls.push(res.urls[0]);
          this.cdr.detectChanges();
        }
      },
      error: () => this.msg.add({ severity: 'error', summary: 'Upload', detail: 'Erreur lors de l\'upload de l\'image' })
    });
  }

  viewImage(url: string): void {
    this.displayImageUrl = this.getFullImageUrl(url);
    this.displayImage = true;
  }

  getFullImageUrl(url: string): string {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    if (url.startsWith('/uploads')) return environment.apiUrl + url;
    return environment.uploadUrl + '/' + url;
  }

  // ── Reassign ──────────────────────────────────────────────────────────────

  openReassign(order: any): void {
    this.selectedOrder = order;
    this.reassignReason = '';
    this.reassignNewPhase = '';
    this.reassignNewHolderId = null;
    this.allUsers = this.users;
    this.displayReassign = true;
  }

  confirmReassign(): void {
    this.submitting = true;
    this.api.post('production-orders/' + this.selectedOrder.id + '/reassign', {
      reason: this.reassignReason || null,
      returnToAdmin: this.reassignNewHolderId === null,
      newHolderId: this.reassignNewHolderId,
      newPhase: this.reassignNewPhase || null
    }).subscribe({
      next: () => {
        this.loadOrders();
        this.displayReassign = false;
        this.submitting = false;
        this.msg.add({ severity: 'success', summary: 'Réassignée', detail: 'Commande réassignée' });
      },
      error: (err: any) => {
        this.submitting = false;
        this.msg.add({ severity: 'error', summary: 'Erreur', detail: err.error?.message || err.message });
      }
    });
  }

  // ── Reclaim ───────────────────────────────────────────────────────────────

  openReclaim(order: any): void {
    this.selectedOrder = order;
    this.reclaimWeight = null;
    this.reclaimImages = [];
    this.reclaimImageUrls = [];
    this.reclaimReason = '';
    this.displayReclaim = true;
  }

  confirmReclaim(): void {
    this.submitting = true;
    this.api.post('production-orders/' + this.selectedOrder.id + '/reclaim', {
      currentWeight: this.reclaimWeight,
      images: this.reclaimImageUrls.length ? this.reclaimImageUrls : null,
      reason: this.reclaimReason
    }).subscribe({
      next: () => {
        this.loadOrders();
        this.displayReclaim = false;
        this.submitting = false;
        this.msg.add({ severity: 'info', summary: 'Refusée', detail: 'Commande refusée et retournée' });
      },
      error: (err: any) => {
        this.submitting = false;
        this.msg.add({ severity: 'error', summary: 'Erreur', detail: err.error?.message || err.message });
      }
    });
  }

  // ── History ───────────────────────────────────────────────────────────────

  viewHistory(order: any): void {
    this.api.get('production-orders/' + order.id + '/history').subscribe({
      next: (data: any) => { this.phaseHistory = data; this.displayHistory = true; this.cdr.detectChanges(); }
    });
  }

  // ── Label / severity helpers ──────────────────────────────────────────────

  getPhaseLabel(order: any): string {
    if (order.status === 'completed') return 'Terminé';
    if (order.status === 'cancelled') return 'Annulé';
    if (order.status === 'reclaimed') return 'Refusé';
    const phase = order.currentPhase || order.phaseName;
    if (!phase) return 'En attente';
    const l: any = { creation: 'Création', stone_setting: 'Sertissage', polishing: 'Polissage' };
    return l[phase] || phase;
  }

  getPhaseIcon(order: any): string {
    const phase = order.currentPhase || order.phaseName;
    const icons: any = { creation: 'pi-hammer', stone_setting: 'pi-gem', polishing: 'pi-sparkles' };
    return icons[phase] || 'pi-circle';
  }

  getPhaseSeverity(order: any): 'success' | 'info' | 'warn' | 'danger' | 'secondary' {
    if (order.status === 'completed') return 'success';
    if (order.status === 'cancelled') return 'danger';
    if (order.status === 'pending') return 'warn';
    const s: any = { creation: 'warn', stone_setting: 'info', polishing: 'success' };
    return s[order.currentPhase] || 'info';
  }

  getStatusLabel(status: string): string {
    const l: any = {
      pending: 'En attente', in_production: 'En production',
      in_setting: 'En sertissage', in_polishing: 'En polissage',
      completed: 'Terminé', cancelled: 'Annulé', reclaimed: 'Refusé'
    };
    return l[status] || status;
  }

  getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' {
    const s: any = {
      pending: 'warn', in_production: 'info', in_setting: 'info',
      in_polishing: 'info', completed: 'success', cancelled: 'danger', reclaimed: 'danger'
    };
    return s[status] || 'info';
  }

  getHistorySeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | undefined {
    const s: any = { completed: 'success', cancelled: 'danger', reclaimed: 'warn' };
    return s[status] || 'info';
  }

  getPriorityLabel(p: string): string {
    const l: any = { low: 'Basse', normal: 'Normale', high: 'Haute', urgent: 'Urgente' };
    return l[p] || p;
  }

  getPriorityClass(p: string): string {
    const c: any = { low: 'priority-low', normal: 'priority-normal', high: 'priority-high', urgent: 'priority-urgent' };
    return c[p] || '';
  }

  getPhaseClass(order: any): string {
    const phase = order.currentPhase;
    if (order.status === 'completed') return 'phase-done';
    if (order.status === 'cancelled' || order.status === 'reclaimed') return 'phase-cancelled';
    const c: any = { creation: 'phase-creation', stone_setting: 'phase-setting', polishing: 'phase-polishing' };
    return c[phase] || 'phase-pending';
  }

  getPalierLabel(palier: number): string { return this.palierMap[palier] || String(palier); }

  getCategoryLabel(cat: string): string {
    const m: any = { diamond: 'Diamant', emerald: 'Émeraude', ruby: 'Rubis', sapphire: 'Saphir', other: 'Autre' };
    return m[cat] || cat;
  }

  getRoleLabel(role: string): string {
    const m: any = {
      admin: 'Admin', manager: 'Gérant', craftsman: 'Bijoutier',
      stone_setter: 'Sertisseur', polisher: 'Polisseur',
      designer: 'Designer', sales: 'Vendeur', accountant: 'Comptable'
    };
    return m[role] || role;
  }
}
