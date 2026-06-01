import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { SplitButtonModule } from 'primeng/splitbutton';
import { MenuItem } from 'primeng/api';
import { AuthService, User } from '../../core/services/auth.service';

interface NavItem {
  label: string;
  icon: string;
  route: string;
  roles?: string[];
}

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterModule, SplitButtonModule],
  template: `
    <div class="layout-wrapper">
      <aside class="sidebar">
        <div class="logo">
          <i class="pi pi-shopping-bag"></i>
          <span>Diamelle</span>
        </div>
        
        <nav class="nav-menu">
          <a *ngFor="let item of visibleNavItems" 
             [routerLink]="item.route"
             class="nav-item"
             [class.active]="isActive(item.route)">
            <i [class]="item.icon"></i>
            <span>{{ item.label }}</span>
          </a>
        </nav>
      </aside>

      <div class="layout-main">
        <div class="topbar">
          <span class="page-title"></span>
          <div class="user-section">
            <p-splitButton 
              label="{{currentUser?.firstName}} {{currentUser?.lastName}}" 
              icon="pi pi-user" 
              [model]="userMenuItems"
              styleClass="p-button-text"
              appendTo="body">
            </p-splitButton>
          </div>
        </div>

        <div class="content">
          <router-outlet></router-outlet>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .layout-wrapper { display: flex; min-height: 100vh; }
    .sidebar { width: 240px; background: #1e1e1e; color: white; display: flex; flex-direction: column; }
    .logo { display: flex; align-items: center; gap: 10px; padding: 1.5rem; font-size: 20px; font-weight: 600; border-bottom: 1px solid #333; }
    .logo i { font-size: 24px; color: #667eea; }
    .nav-menu { padding: 1rem 0; flex: 1; }
    .nav-item { display: flex; align-items: center; gap: 12px; padding: 12px 1.5rem; color: #aaa; text-decoration: none; transition: all 0.2s; }
    .nav-item:hover { background: #333; color: white; }
    .nav-item.active { background: #667eea; color: white; }
    .nav-item i { font-size: 18px; }
    .layout-main { flex: 1; display: flex; flex-direction: column; }
    .topbar { display: flex; align-items: center; padding: 0.5rem 1rem; background: white; box-shadow: 0 2px 4px rgba(0,0,0,0.1); gap: 1rem; }
    .page-title { flex: 1; }
    .user-section { display: flex; align-items: center; position: relative; z-index: 1000; }
    .user-button { color: #333; }
    .content { flex: 1; padding: 1.5rem; background: #f5f5f5; overflow-y: auto; }
  `]
})
export class MainLayoutComponent implements OnInit {
  currentUser: User | null = null;
  
  navItems: NavItem[] = [
    { label: 'Tableau de bord', icon: 'pi pi-home', route: '/dashboard' },
    { label: 'Articles', icon: 'pi pi-box', route: '/products', roles: ['admin', 'manager'] },
    { label: 'Utilisateurs', icon: 'pi pi-user', route: '/users', roles: ['admin'] },
    { label: 'Inventaire', icon: 'pi pi-warehouse', route: '/admin-inventory', roles: ['admin'] },
    { label: 'Mon Inventaire', icon: 'pi pi-box', route: '/inventory', roles: ['admin', 'manager', 'craftsman', 'stone_setter', 'polisher'] },
    { label: 'Production', icon: 'pi pi-cog', route: '/production', roles: ['admin', 'manager', 'craftsman', 'stone_setter', 'polisher'] },
    { label: 'Matériaux', icon: 'pi pi-spinner', route: '/materials', roles: ['admin', 'manager'] },
    { label: 'Pierres', icon: 'pi pi-star', route: '/stones', roles: ['admin', 'manager'] },
    { label: 'Fournisseurs', icon: 'pi pi-truck', route: '/suppliers', roles: ['admin', 'manager'] },
    { label: 'Ventes', icon: 'pi pi-shopping-cart', route: '/sales', roles: ['admin', 'manager', 'sales'] },
    { label: 'Clients', icon: 'pi pi-users', route: '/customers', roles: ['admin', 'manager', 'sales'] },
    { label: 'Factures', icon: 'pi pi-file', route: '/invoices', roles: ['admin', 'manager', 'accountant'] },
    { label: 'Rapports', icon: 'pi pi-chart-bar', route: '/reports', roles: ['admin', 'manager', 'accountant'] },
    { label: 'Paramètres', icon: 'pi pi-cog', route: '/settings', roles: ['admin'] }
  ];

  userMenuItems: MenuItem[] = [
    { label: 'Déconnexion', icon: 'pi pi-sign-out', command: () => this.logout() }
  ];

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe((user: User | null) => {
      this.currentUser = user;
    });
  }

  get visibleNavItems(): NavItem[] {
    if (!this.currentUser) return [];
    return this.navItems.filter(item => {
      if (!item.roles) return true;
      return item.roles.includes(this.currentUser!.role);
    });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }

  isActive(route: string): boolean {
    return this.router.url === route;
  }
}
