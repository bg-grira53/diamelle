import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { MenuItem } from 'primeng/api';
import { AuthService, User } from '../../core/services/auth.service';

interface MenuItemData {
  label: string;
  icon: string;
  route: string;
  roles?: string[];
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    CardModule,
    ButtonModule
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  currentUser: User | null = null;
  
  menuItems: MenuItemData[] = [
    { label: 'Tableau de bord', icon: 'pi pi-home', route: '/dashboard' },
    { label: 'Production', icon: 'pi pi-cog', route: '/production', roles: ['admin', 'manager', 'designer', 'craftsman', 'stone_setter', 'polisher'] },
    { label: 'Inventaire', icon: 'pi pi-box', route: '/inventory', roles: ['admin', 'manager'] },
    { label: 'Matériaux', icon: 'pi pi-spinner', route: '/materials', roles: ['admin', 'manager'] },
    { label: 'Pierres', icon: 'pi pi-star', route: '/stones', roles: ['admin', 'manager'] },
    { label: 'Fournisseurs', icon: 'pi pi-truck', route: '/suppliers', roles: ['admin', 'manager'] },
    { label: 'Ventes', icon: 'pi pi-shopping-cart', route: '/sales', roles: ['admin', 'manager', 'sales'] },
    { label: 'Clients', icon: 'pi pi-users', route: '/customers', roles: ['admin', 'manager', 'sales'] },
    { label: 'Factures', icon: 'pi pi-file', route: '/invoices', roles: ['admin', 'manager', 'accountant'] },
    { label: 'Rapports', icon: 'pi pi-chart-bar', route: '/reports', roles: ['admin', 'manager', 'accountant'] },
    { label: 'Paramètres', icon: 'pi pi-cog', route: '/settings', roles: ['admin'] }
  ];

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
  }

  get visibleMenuItems(): MenuItemData[] {
    if (!this.currentUser) return [];
    return this.menuItems.filter(item => {
      if (!item.roles) return true;
      return item.roles.includes(this.currentUser!.role);
    });
  }
}
