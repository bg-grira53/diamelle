import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { DialogModule } from 'primeng/dialog';
import { TooltipModule } from 'primeng/tooltip';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { TextareaModule } from 'primeng/textarea';
import { ProgressBarModule } from 'primeng/progressbar';
import { SkeletonModule } from 'primeng/skeleton';
import { Select } from 'primeng/select';
import { MessageService } from 'primeng/api';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-admin-inventory',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    TableModule, ButtonModule, CardModule,
    InputTextModule, InputNumberModule,
    DialogModule, TooltipModule, TagModule,
    ToastModule, TextareaModule,
    ProgressBarModule, SkeletonModule, Select,
  ],
  providers: [MessageService],
  templateUrl: './admin-inventory.component.html',
  styleUrl: './admin-inventory.component.scss'
})
export class AdminInventoryComponent implements OnInit {
  allInventory: any[] = [];
  pendingRequests: any[] = [];
  craftsmen: any[] = [];
  allStones: any[] = [];
  adminStock: any = null;

  loading = true;

  displayDialog = false;
  rejectDialog = false;
  retrieveDialog = false;
  submitting = false;

  selectedRequest: any = null;
  rejectReason = '';

  // Assignment form
  newAssignment: any = { type: 'gold', userId: null, quantity: 0, notes: '' };
  selectedAssignStone: any = null;
  goldAvailable = 0;

  // Retrieval form
  newRetrieval: any = { type: 'gold', userId: null, stoneId: null, quantity: 0, notes: '' };
  selectedRetrieveStone: any = null;

  // Stone stock table filters
  stockStoneSearch = '';
  stockStoneTypeFilter = '';

  // Stone picker
  stonePickerVisible = false;
  stonePickerMode: 'assign' | 'retrieve' = 'assign';
  stonePickerSearch = '';
  stonePickerTypeFilter = '';

  // History filters
  historySearch = '';
  historyFilterType = '';
  historyFilterOp = '';

  palierMap: any = {
    4: '0.003–0.005', 5: '0.005–0.015', 6: '0.02–0.04', 7: '0.05–0.07',
    8: '0.08–0.12', 9: '0.13–0.17', 10: '0.18–0.2', 11: '0.2–0.24',
    12: '0.25–0.29', 13: '0.3–0.35', 14: '0.36–0.39', 15: '0.4–0.44',
    16: '0.45–0.49', 17: '0.5–0.59', 18: '0.6–0.69', 19: '0.7–0.79',
    20: '0.8–0.89', 21: '0.9–0.99', 22: '1–1.49', 23: '0.005–0.15'
  };

  constructor(
    private api: ApiService,
    private auth: AuthService,
    private cdr: ChangeDetectorRef,
    private msg: MessageService
  ) {}

  ngOnInit(): void { this.loadData(); }

  loadData(): void {
    this.loading = true;
    let done = 0;
    const check = () => { if (++done === 5) { this.loading = false; this.cdr.detectChanges(); } };

    this.api.get('inventory/all').subscribe({
      next: (d: any) => { this.allInventory = d; check(); },
      error: () => check()
    });
    this.api.get('inventory/requests/pending').subscribe({
      next: (d: any) => { this.pendingRequests = d; check(); },
      error: () => check()
    });
    this.api.get('users').subscribe({
      next: (d: any) => {
        this.craftsmen = d
          .filter((u: any) => u.role !== 'admin')
          .map((u: any) => ({ ...u, fullName: `${u.firstName} ${u.lastName} (${u.role})` }));
        check();
      },
      error: () => check()
    });
    this.api.get('stones').subscribe({
      next: (d: any) => { this.allStones = d; check(); },
      error: () => check()
    });
    this.api.get('inventory/admin-stock').subscribe({
      next: (d: any) => { this.adminStock = d; check(); },
      error: () => check()
    });
  }

  // ── Computed ──────────────────────────────────────────────────────────────

  get assignableStones(): any[] {
    return this.allStones.filter(s => this.stoneRemaining(s) > 0);
  }

  stoneRemaining(stone: any): number {
    return Math.max(0, Number(stone.availableCarats) - Number(stone.assignedQuantity || 0));
  }

  goldUsedPercent(): number {
    if (!this.adminStock?.gold?.totalMaterials) return 0;
    return Math.round((this.adminStock.gold.netAssigned / this.adminStock.gold.totalMaterials) * 100);
  }

  stoneUsedPercent(s: any): number {
    if (!s.totalCarats) return 0;
    return Math.round((s.netAssigned / s.totalCarats) * 100);
  }

  private aggregateByType(type: string) {
    const stones = (this.adminStock?.stones || []).filter((s: any) => s.stoneType === type);
    if (!stones.length) return null;
    return {
      count:       stones.length,
      totalCarats: stones.reduce((s: number, x: any) => s + (Number(x.totalCarats) || 0), 0),
      netAssigned: stones.reduce((s: number, x: any) => s + (Number(x.netAssigned) || 0), 0),
      available:   stones.reduce((s: number, x: any) => s + (Number(x.available)   || 0), 0),
    };
  }

  get pierreAggregate() { return this.aggregateByType('pierre'); }
  get lotAggregate()    { return this.aggregateByType('lot'); }

  aggPercent(agg: { totalCarats: number; netAssigned: number } | null): number {
    if (!agg || !agg.totalCarats) return 0;
    return Math.round((agg.netAssigned / agg.totalCarats) * 100);
  }

  get filteredStockStones(): any[] {
    let r = this.allStones;
    if (this.stockStoneTypeFilter) r = r.filter(s => s.stoneType === this.stockStoneTypeFilter);
    const q = this.stockStoneSearch.trim().toLowerCase();
    if (q) r = r.filter(s =>
      s.code?.toLowerCase().includes(q) ||
      s.designation?.toLowerCase().includes(q) ||
      (this.palierMap[s.palier] || '').includes(q)
    );
    return r;
  }

  get filteredHistory(): any[] {
    let r = this.allInventory;
    if (this.historySearch.trim()) {
      const q = this.historySearch.toLowerCase();
      r = r.filter(i =>
        `${i.user?.firstName} ${i.user?.lastName}`.toLowerCase().includes(q) ||
        i.stone?.code?.toLowerCase().includes(q) ||
        i.stone?.designation?.toLowerCase().includes(q)
      );
    }
    if (this.historyFilterType) r = r.filter(i => i.type === this.historyFilterType);
    if (this.historyFilterOp === 'attribution') r = r.filter(i => i.quantity >= 0);
    if (this.historyFilterOp === 'recuperation') r = r.filter(i => i.quantity < 0);
    return r;
  }

  get activeHistoryFilters(): number {
    return (this.historySearch ? 1 : 0) + (this.historyFilterType ? 1 : 0) + (this.historyFilterOp ? 1 : 0);
  }

  resetHistoryFilters(): void {
    this.historySearch = '';
    this.historyFilterType = '';
    this.historyFilterOp = '';
  }

  // ── Assignment ────────────────────────────────────────────────────────────

  openAssign(): void {
    this.newAssignment = { type: 'gold', userId: null, quantity: 0, notes: '' };
    this.selectedAssignStone = null;
    this.goldAvailable = 0;
    this.submitting = false;
    this.displayDialog = true;
    this.loadGoldAvailable();
  }

  loadGoldAvailable(): void {
    this.api.get('inventory/available?type=gold').subscribe({
      next: (d: any) => { this.goldAvailable = Number(d) || 0; this.cdr.detectChanges(); }
    });
  }

  onAssignTypeChange(): void {
    this.newAssignment.stoneId = null;
    this.newAssignment.quantity = 0;
    this.selectedAssignStone = null;
    if (this.newAssignment.type === 'gold') this.loadGoldAvailable();
  }

  onAssignStoneSelect(): void {
    const stone = this.allStones.find(s => s.id === Number(this.newAssignment.stoneId));
    this.selectedAssignStone = stone || null;
    if (!stone) { this.newAssignment.quantity = 0; return; }
    this.newAssignment.stoneType = stone.stoneType;
    this.newAssignment.palier = stone.palier || null;
    this.newAssignment.quantity = stone.stoneType === 'pierre' ? this.stoneRemaining(stone) : 0;
  }

  assign(): void {
    if (!this.newAssignment.userId) {
      this.msg.add({ severity: 'warn', summary: 'Champ requis', detail: 'Veuillez sélectionner un utilisateur' });
      return;
    }
    const payload: any = { userId: this.newAssignment.userId, notes: this.newAssignment.notes };

    if (this.newAssignment.type === 'gold') {
      if (!this.newAssignment.quantity || this.newAssignment.quantity <= 0) {
        this.msg.add({ severity: 'warn', summary: 'Quantité invalide', detail: 'Veuillez entrer une quantité valide' });
        return;
      }
      if (this.newAssignment.quantity > this.goldAvailable) {
        this.msg.add({ severity: 'error', summary: 'Stock insuffisant', detail: `Maximum disponible: ${this.goldAvailable.toFixed(2)}g` });
        return;
      }
      payload.type = 'gold';
      payload.quantity = this.newAssignment.quantity;
    } else {
      if (!this.newAssignment.stoneId) {
        this.msg.add({ severity: 'warn', summary: 'Champ requis', detail: 'Veuillez sélectionner une pierre' });
        return;
      }
      const stone = this.selectedAssignStone;
      const remaining = this.stoneRemaining(stone);
      if (this.newAssignment.quantity <= 0) {
        this.msg.add({ severity: 'warn', summary: 'Quantité invalide', detail: 'La quantité doit être supérieure à 0' });
        return;
      }
      if (this.newAssignment.quantity > remaining) {
        this.msg.add({ severity: 'error', summary: 'Stock insuffisant', detail: `Maximum disponible: ${remaining.toFixed(2)}ct` });
        return;
      }
      payload.type = 'stone';
      payload.stoneId = stone.id;
      payload.stoneType = stone.stoneType;
      payload.quantity = this.newAssignment.quantity;
      if (stone.stoneType === 'lot') payload.palier = stone.palier;
    }

    this.submitting = true;
    this.api.post('inventory/assign', payload).subscribe({
      next: () => {
        this.msg.add({ severity: 'success', summary: 'Attribution réussie', detail: 'L\'inventaire a été attribué avec succès' });
        this.loadData();
        this.displayDialog = false;
        this.submitting = false;
      },
      error: (err: any) => {
        this.msg.add({ severity: 'error', summary: 'Erreur', detail: err.error?.message || err.message });
        this.submitting = false;
      }
    });
  }

  // ── Retrieval ─────────────────────────────────────────────────────────────

  openRetrieve(): void {
    this.newRetrieval = { type: 'gold', userId: null, stoneId: null, quantity: 0, notes: '' };
    this.selectedRetrieveStone = null;
    this.submitting = false;
    this.retrieveDialog = true;
  }

  onRetrieveTypeChange(): void {
    this.newRetrieval.stoneId = null;
    this.newRetrieval.quantity = 0;
    this.selectedRetrieveStone = null;
  }

  onRetrieveStoneSelect(): void {
    const stone = this.allStones.find(s => s.id === Number(this.newRetrieval.stoneId));
    this.selectedRetrieveStone = stone || null;
    if (!stone) { this.newRetrieval.quantity = 0; return; }
    this.newRetrieval.quantity = stone.stoneType === 'pierre'
      ? (Number(stone.assignedQuantity) || Number(stone.availableCarats))
      : 0;
  }

  retrieve(): void {
    if (!this.newRetrieval.userId) {
      this.msg.add({ severity: 'warn', summary: 'Champ requis', detail: 'Veuillez sélectionner un utilisateur' });
      return;
    }
    const payload: any = { userId: this.newRetrieval.userId };

    if (this.newRetrieval.type === 'gold') {
      if (!this.newRetrieval.quantity || this.newRetrieval.quantity <= 0) {
        this.msg.add({ severity: 'warn', summary: 'Quantité invalide', detail: 'Veuillez entrer une quantité valide' });
        return;
      }
      payload.type = 'gold';
      payload.quantity = this.newRetrieval.quantity;
    } else {
      if (!this.newRetrieval.stoneId) {
        this.msg.add({ severity: 'warn', summary: 'Champ requis', detail: 'Veuillez sélectionner une pierre' });
        return;
      }
      if (!this.newRetrieval.quantity || this.newRetrieval.quantity <= 0) {
        this.msg.add({ severity: 'warn', summary: 'Quantité invalide', detail: 'Veuillez entrer une quantité valide' });
        return;
      }
      payload.type = 'stone';
      payload.stoneId = this.newRetrieval.stoneId;
      payload.quantity = this.newRetrieval.quantity;
    }

    this.submitting = true;
    this.api.post('inventory/retrieve', payload).subscribe({
      next: () => {
        this.msg.add({ severity: 'success', summary: 'Récupération réussie', detail: 'L\'inventaire a été récupéré avec succès' });
        this.loadData();
        this.retrieveDialog = false;
        this.submitting = false;
      },
      error: (err: any) => {
        this.msg.add({ severity: 'error', summary: 'Erreur', detail: err.error?.message || err.message });
        this.submitting = false;
      }
    });
  }

  // ── Requests ──────────────────────────────────────────────────────────────

  processRequest(req: any, approved: boolean): void {
    if (approved) {
      this.api.post('inventory/requests/' + req.id + '/process', { approved: true }).subscribe({
        next: () => {
          this.msg.add({ severity: 'success', summary: 'Approuvée', detail: 'La demande a été approuvée' });
          this.loadData();
        },
        error: (err: any) => this.msg.add({ severity: 'error', summary: 'Erreur', detail: err.error?.message || err.message })
      });
    } else {
      this.selectedRequest = req;
      this.rejectReason = '';
      this.rejectDialog = true;
    }
  }

  confirmReject(): void {
    this.api.post('inventory/requests/' + this.selectedRequest.id + '/process', {
      approved: false, rejectionReason: this.rejectReason
    }).subscribe({
      next: () => {
        this.msg.add({ severity: 'info', summary: 'Rejetée', detail: 'La demande a été rejetée' });
        this.loadData();
        this.rejectDialog = false;
      },
      error: (err: any) => this.msg.add({ severity: 'error', summary: 'Erreur', detail: err.error?.message || err.message })
    });
  }

  // ── Stone picker ──────────────────────────────────────────────────────────

  get pickerStones(): any[] {
    const pool = this.stonePickerMode === 'assign'
      ? this.assignableStones
      : this.allStones.filter(s => (s.assignedQuantity || 0) > 0);

    const type = this.stonePickerTypeFilter;
    const q = this.stonePickerSearch.trim().toLowerCase();

    return pool.filter(s => {
      if (type && s.stoneType !== type) return false;
      if (!q) return true;
      return (
        s.code?.toLowerCase().includes(q) ||
        s.designation?.toLowerCase().includes(q) ||
        String(s.palier || '').includes(q) ||
        (this.palierMap[s.palier] || '').includes(q)
      );
    });
  }

  openStonePicker(mode: 'assign' | 'retrieve'): void {
    this.stonePickerMode = mode;
    this.stonePickerSearch = '';
    this.stonePickerTypeFilter = '';
    this.stonePickerVisible = true;
  }

  selectStoneFromPicker(stone: any): void {
    if (this.stonePickerMode === 'assign') {
      this.newAssignment.stoneId = stone.id;
      this.onAssignStoneSelect();
    } else {
      this.newRetrieval.stoneId = stone.id;
      this.onRetrieveStoneSelect();
    }
    this.stonePickerVisible = false;
  }

  clearAssignStone(): void {
    this.newAssignment.stoneId = null;
    this.newAssignment.quantity = 0;
    this.selectedAssignStone = null;
  }

  clearRetrieveStone(): void {
    this.newRetrieval.stoneId = null;
    this.newRetrieval.quantity = 0;
    this.selectedRetrieveStone = null;
  }

  // ── Helpers ───────────────────────────────────────────────────────────────

  getPalierLabel(palier: number): string { return this.palierMap[palier] || String(palier); }
}
