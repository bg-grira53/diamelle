import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, TableModule, ButtonModule, CardModule, TagModule, DialogModule, InputTextModule, FormsModule],
  templateUrl: './users.component.html',
  styleUrl: './users.component.scss'
})
export class UsersComponent implements OnInit {
  users: any[] = [];
  displayDialog = false;
  editMode = false;
  newUser: any = {};
  currentUserId = 1;

  constructor(private api: ApiService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void { this.loadUsers(); }

  loadUsers(): void {
    this.api.get('users').subscribe({
      next: (data: any) => { this.users = data; this.cdr.detectChanges(); },
      error: (err) => console.error('Error:', err)
    });
  }

  openNew(): void {
    this.editMode = false;
    this.newUser = { role: 'sales', isActive: true };
    this.displayDialog = true;
  }

  editUser(user: any): void {
    this.editMode = true;
    this.newUser = { ...user, password: '' };
    this.displayDialog = true;
  }

  saveUser(): void {
    const userData = { ...this.newUser };
    if (this.editMode) {
      if (!userData.password) delete userData.password;
      this.api.put('users/' + userData.id, userData).subscribe({
        next: () => { this.loadUsers(); this.displayDialog = false; },
        error: (err) => console.error('Error:', err)
      });
    } else {
      this.api.post('users', userData).subscribe({
        next: () => { this.loadUsers(); this.displayDialog = false; },
        error: (err) => console.error('Error:', err)
      });
    }
  }

  deleteUser(id: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur?')) {
      this.api.delete('users/' + id).subscribe({
        next: () => this.loadUsers(),
        error: (err) => console.error('Error:', err)
      });
    }
  }

  getRoleLabel(role: string): string {
    const roles: any = { admin: 'Admin', manager: 'Manager', designer: 'Designer', craftsman: 'Bijoutier', stone_setter: 'Sertisseur', polisher: 'Polisseur', sales: 'Vendeur', accountant: 'Comptable' };
    return roles[role] || role;
  }

  getRoleSeverity(role: string): "success" | "info" | "warn" | "danger" | "secondary" | "contrast" | undefined {
    const severities: any = { admin: 'danger', manager: 'warn', designer: 'info', craftsman: 'info', stone_setter: 'info', polisher: 'info', sales: 'success', accountant: 'success' };
    return severities[role] || 'info';
  }
}
