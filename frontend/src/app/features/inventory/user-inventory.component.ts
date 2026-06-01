import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { DialogModule } from 'primeng/dialog';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-user-inventory',
  standalone: true,
  imports: [CommonModule, TableModule, ButtonModule, CardModule, InputTextModule, DialogModule, FormsModule],
  templateUrl: './user-inventory.component.html',
  styleUrl: './user-inventory.component.scss'
})
export class UserInventoryComponent implements OnInit {
  myInventory: any[] = [];
  myRequests: any[] = [];
  displayDialog = false;
  newRequest: any = { type: 'gold', stoneType: 'lot', palier: 4 };
  totalGold = 0;
  totalPierres = 0;
  totalLots = 0;
  palierMap: any = {
    4: '0.003 - 0.005', 5: '0.005 - 0.015', 6: '0.02 - 0.04', 7: '0.05 - 0.07',
    8: '0.08 - 0.12', 9: '0.13 - 0.17', 10: '0.18 - 0.2', 11: '0.2 - 0.24',
    12: '0.25 - 0.29', 13: '0.3 - 0.35', 14: '0.36 - 0.39', 15: '0.4 - 0.44',
    16: '0.45 - 0.49', 17: '0.5 - 0.59', 18: '0.6 - 0.69', 19: '0.7 - 0.79',
    20: '0.8 - 0.89', 21: '0.9 - 0.99', 22: '1 - 1.49', 23: '0.005 - 0.15'
  };

  craftsmen: any[] = [];
  selectedUserId: number | null = null;
  isAdmin = false;
  adminStock: any = null;

  totalRecords = 0;
  first = 0;
  rows = 10;

  usageByStoneId: Record<number, number> = {};
  usageByGold: number = 0;

  retrievalLogs: Record<number, number> = {};
  retrievalByGold: number = 0;

  currentUserRole: string = '';

  get isCraftsman(): boolean { return this.currentUserRole === 'craftsman'; }
  get isStoneSetter(): boolean { return this.currentUserRole === 'stone_setter'; }
  get isPolisher(): boolean { return this.currentUserRole === 'polisher'; }
  get showGold(): boolean { 
    return this.isAdmin || this.isCraftsman; 
  }
  get showStones(): boolean { 
    return this.isAdmin || this.isCraftsman || this.isStoneSetter; 
  }

  constructor(private api: ApiService, private auth: AuthService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.currentUserRole = this.auth.getCurrentUser()?.role || '';
    this.isAdmin = this.auth.getCurrentUser()?.role === 'admin';
    if (this.isAdmin && this.selectedUserId) {
      const selectedUser = this.craftsmen.find(u => u.id === this.selectedUserId);
      if (selectedUser) {
        this.currentUserRole = selectedUser.role;
      }
    }
    if (this.isAdmin) {
      this.loadCraftsmen();
    }
    this.loadUsageData();
    this.loadData({ first: 0, rows: this.rows });
  }

  loadCraftsmen(): void {
    this.api.get('users').subscribe({
      next: (data: any) => {
        this.craftsmen = data.filter((u: any) => u.role !== 'admin');
        this.cdr.detectChanges();
      }
    });
  }

  onUserChange(): void {
    this.first = 0;
    if (this.selectedUserId) {
      const selectedUser = this.craftsmen.find(u => u.id === this.selectedUserId);
      if (selectedUser) {
        this.currentUserRole = selectedUser.role;
      }
    } else {
      this.currentUserRole = this.auth.getCurrentUser()?.role || '';
    }
    this.myInventory = [];
    this.retrievalLogs = {};
    this.usageByStoneId = {};
    this.usageByGold = 0;
    this.retrievalByGold = 0;
    this.totalGold = 0;
    this.totalPierres = 0;
    this.totalLots = 0;
    this.adminStock = null;
    this.calculateTotals();
    this.loadUsageData();
    this.loadData({ first: 0, rows: this.rows });
  }

  loadUsageData(): void {
    const userId = this.isAdmin && this.selectedUserId ? this.selectedUserId : this.auth.getCurrentUser()?.id;
    
    let url = 'production-orders/history/all';
    if (userId) {
      url += '?userId=' + userId;
    }

    this.api.get(url).subscribe({
      next: (res: any) => {
        const data = Array.isArray(res) ? res : (res.data || []);
        
        this.usageByStoneId = {};
        this.usageByGold = 0;

        for (const history of data) {
          if (history.goldUsed) {
            this.usageByGold += Number(history.goldUsed) || 0;
          }
          if (history.stonesUsed) {
            const stones = Array.isArray(history.stonesUsed) ? history.stonesUsed : [];
            for (const stone of stones) {
              const stoneId = stone.stoneId || stone.stone_id;
              const carats = Number(stone.caratsUsed || stone.carats_used || 0);
              if (stoneId) {
                this.usageByStoneId[stoneId] = (this.usageByStoneId[stoneId] || 0) + carats;
              }
            }
          }
        }

        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading usage:', err);
        this.cdr.detectChanges();
      }
    });
  }

  calculateRetrievalsFromInventory(): void {
    this.retrievalByGold = 0;
    this.retrievalLogs = {};

    for (const inv of this.myInventory) {
      const qty = Number(inv.quantity) || 0;
      if (qty < 0) {
        if (inv.type === 'gold') {
          this.retrievalByGold += Math.abs(qty);
        } else if (inv.type === 'stone' && inv.stoneId) {
          const stoneId = Number(inv.stoneId);
          this.retrievalLogs[stoneId] = (this.retrievalLogs[stoneId] || 0) + Math.abs(qty);
        }
      }
    }
    this.calculateTotals();
  }

  loadData(event: any): void {
    if (event) {
      this.first = event.first || 0;
      this.rows = event.rows || 10;
    }

    // Admin with no user selected: show overall admin stock
    if (this.isAdmin && !this.selectedUserId) {
      this.api.get('inventory/admin-stock').subscribe({
        next: (data: any) => { this.adminStock = data; this.cdr.detectChanges(); }
      });
      return;
    }

    const userId = this.isAdmin && this.selectedUserId ? this.selectedUserId : this.auth.getCurrentUser()?.id;
    if (!userId) return;

    const page = Math.floor(this.first / this.rows) + 1;
    const url = `inventory/user/${userId}?page=${page}&limit=${this.rows}`;

    this.api.get(url).subscribe({
      next: (res: any) => {
        this.myInventory = res.data || [];
        this.totalRecords = res.total || 0;
        this.calculateRetrievalsFromInventory();
        this.cdr.detectChanges();
      }
    });

    this.api.get('inventory/requests/all').subscribe({
      next: (data: any) => {
        this.myRequests = data.filter((r: any) => r.userId === userId);
        this.cdr.detectChanges();
      }
    });
  }

  calculateTotals(): void {
    if (!this.myInventory || this.myInventory.length === 0) {
      this.totalGold = 0;
      this.totalPierres = 0;
      this.totalLots = 0;
      return;
    }

    this.totalGold = this.myInventory
      .filter(i => i.type === 'gold' && Number(i.quantity) > 0)
      .reduce((sum, i) => sum + Number(i.quantity), 0);
    this.totalPierres = this.myInventory
      .filter(i => i.type === 'stone' && i.stoneType === 'pierre' && Number(i.quantity) > 0)
      .reduce((sum, i) => sum + Number(i.quantity), 0);
    this.totalLots = this.myInventory
      .filter(i => i.type === 'stone' && i.stoneType === 'lot' && Number(i.quantity) > 0)
      .reduce((sum, i) => sum + Number(i.quantity), 0);
  }

  get remainingGold(): number {
    return this.totalGold - this.usageByGold - this.retrievalByGold;
  }

  get remainingPierres(): number {
    let totalPierresUsed = 0;
    for (const [stoneId, used] of Object.entries(this.usageByStoneId)) {
      const stone = this.myInventory.find(i => i.stoneId == stoneId && i.stoneType === 'pierre');
      if (stone) {
        totalPierresUsed += used;
      }
    }
    const pierreStoneIds = [...new Set(this.myInventory
      .filter(i => i.type === 'stone' && i.stoneType === 'pierre' && Number(i.quantity) > 0)
      .map(i => i.stoneId))];
    const totalPierresRetrieved = pierreStoneIds.reduce((sum, stoneId) => {
      return sum + (this.retrievalLogs[Number(stoneId)] || 0);
    }, 0);
    return this.totalPierres - totalPierresUsed - totalPierresRetrieved;
  }

  get remainingLots(): number {
    let totalLotsUsed = 0;
    for (const [stoneId, used] of Object.entries(this.usageByStoneId)) {
      const stone = this.myInventory.find(i => i.stoneId == stoneId && i.stoneType === 'lot');
      if (stone) {
        totalLotsUsed += used;
      }
    }
    const lotStoneIds = [...new Set(this.myInventory
      .filter(i => i.type === 'stone' && i.stoneType === 'lot' && Number(i.quantity) > 0)
      .map(i => i.stoneId))];
    const totalLotsRetrieved = lotStoneIds.reduce((sum, stoneId) => {
      return sum + (this.retrievalLogs[Number(stoneId)] || 0);
    }, 0);
    return this.totalLots - totalLotsUsed - totalLotsRetrieved;
  }

  getInventoryForDisplay(): any[] {
    const goldItems = this.myInventory.filter(i => i.type === 'gold');
    const stoneItems = this.myInventory.filter(i => i.type === 'stone');

    const result: any[] = [];

    if (goldItems.length > 0 && this.showGold) {
      const positiveGoldItems = goldItems.filter((i: any) => Number(i.quantity) > 0);
      result.push({
        id: 'gold-grouped',
        type: 'gold',
        stoneType: null,
        stone: null,
        quantity: positiveGoldItems.reduce((sum: number, i: any) => sum + Number(i.quantity), 0),
        assignedAt: positiveGoldItems.length > 0 ? positiveGoldItems.reduce((max: string, i: any) => i.assignedAt > max ? i.assignedAt : max, positiveGoldItems[0].assignedAt) : null,
        isGrouped: true,
        _goldItems: positiveGoldItems
      });
    }

    if (this.showStones) {
      // Group stone rows by stoneId so usage/retrieved is not double-counted
      const stoneMap = new Map<number | string, any>();
      for (const item of stoneItems.filter((i: any) => Number(i.quantity) > 0)) {
        const key = item.stoneId != null ? Number(item.stoneId) : `${item.stoneType}-${item.palier}`;
        if (stoneMap.has(key)) {
          const existing = stoneMap.get(key);
          existing.quantity = Number(existing.quantity) + Number(item.quantity);
          if (item.assignedAt > existing.assignedAt) {
            existing.assignedAt = item.assignedAt;
          }
        } else {
          stoneMap.set(key, { ...item, quantity: Number(item.quantity) });
        }
      }
      return [...result, ...Array.from(stoneMap.values())];
    }

    return result;
  }

  getUsed(inv: any): number {
    if (inv.type === 'gold') {
      return this.usageByGold;
    } else if (inv.type === 'stone') {
      const stoneId = inv.stoneId;
      if (stoneId) {
        return this.usageByStoneId[stoneId] || 0;
      }
    }
    return 0;
  }

  getLeft(inv: any): number {
    if (inv.isGrouped && inv.type === 'gold') {
      return this.totalGold - this.usageByGold - this.retrievalByGold;
    }
    
    if (inv.type === 'stone') {
      const stoneId = inv.stoneId;
      if (stoneId) {
        const qty = Number(inv.quantity) || 0;
        if (qty < 0) {
          return 0;
        }
        const used = this.getUsed(inv);
        const retrieved = this.getRetrieved(inv);
        return qty - used - retrieved;
      }
    }
    
    const qty = Number(inv.quantity) || 0;
    if (qty < 0) {
      return 0;
    }
    const used = this.getUsed(inv);
    const retrieved = this.getRetrieved(inv);
    return qty - used - retrieved;
  }

  getOriginalQuantity(inv: any): number {
    const qty = Number(inv.quantity) || 0;
    if (qty < 0) {
      return 0;
    }
    return qty;
  }

  getRetrieved(inv: any): number {
    if (inv.isGrouped && inv.type === 'gold') {
      return this.retrievalByGold;
    }
    if (inv.type === 'stone' && inv.stoneId) {
      return this.retrievalLogs[Number(inv.stoneId)] || 0;
    }
    return 0;
  }

  getRowRetrieved(inv: any): number {
    if (inv.isGrouped && inv.type === 'gold') {
      return this.retrievalByGold;
    }
    return 0;
  }

  openRequest(): void {
    this.newRequest = { type: 'gold', stoneType: 'lot', palier: 4 };
    this.displayDialog = true;
  }

  onTypeChange(): void {
    if (this.newRequest.type === 'gold') {
      this.newRequest.stoneType = null;
      this.newRequest.palier = null;
    } else {
      this.newRequest.stoneType = 'lot';
      this.newRequest.palier = 4;
    }
  }

  onStoneTypeChange(): void {
    if (this.newRequest.stoneType === 'pierre') {
      this.newRequest.palier = null;
    } else if (!this.newRequest.palier) {
      this.newRequest.palier = 4;
    }
  }

  sendRequest(): void {
    if (!this.newRequest.quantity || this.newRequest.quantity <= 0) { alert('Veuillez entrer une quantité valide'); return; }
    
    const payload: any = {
      type: this.newRequest.type,
      quantity: this.newRequest.quantity
    };

    if (this.newRequest.type === 'stone') {
      payload.stoneType = this.newRequest.stoneType;
      if (this.newRequest.stoneType === 'lot') {
        payload.palier = parseInt(this.newRequest.palier);
      }
    }

    this.api.post('inventory/request', payload).subscribe({
      next: () => { this.loadData({}); this.displayDialog = false; },
      error: (err) => alert('Erreur: ' + err.message)
    });
  }

  getPalierLabel(palier: number): string { return this.palierMap[palier] || palier; }
}
