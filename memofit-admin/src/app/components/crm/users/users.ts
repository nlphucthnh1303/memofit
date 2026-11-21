import { Component, OnInit, inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { HttpErrorResponse } from '@angular/common/http';
import { UsersService } from '../../../services/users.service';
import { UserProfileItem } from '../../../models/user-profile.model';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';

@Component({
  selector: 'app-crm-users',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatIconModule, ErrorStateComponent, PageHeaderComponent],
  templateUrl: './users.html'
})
export class UsersCrmComponent implements OnInit {
  private usersService = inject(UsersService);
  private platformId = inject(PLATFORM_ID);
  private cdr = inject(ChangeDetectorRef);

  users: UserProfileItem[] = [];
  filteredUsers: UserProfileItem[] = [];
  isLoading = false;
  errorMessage: string | null = null;
  searchKeyword = '';
  selectedRole = '';

  readonly roleTabs = [
    { value: '', label: 'Tất cả' },
    { value: 'USER', label: 'USER (Miễn phí)' },
    { value: 'PRO_USER', label: 'PRO_USER (Trả phí)' },
    { value: 'ADMIN', label: 'ADMIN' }
  ];

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadUsers();
    }
  }

  loadUsers(): void {
    this.isLoading = true;
    this.errorMessage = null;
    this.usersService.getUsers().subscribe({
      next: (res) => {
        this.users = res.data || [];
        this.applyFilter();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage = err?.error?.error?.message || err?.error?.message || 'Không thể tải danh sách học viên';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  applyFilter(): void {
    const kw = this.searchKeyword.toLowerCase().trim();
    this.filteredUsers = this.users.filter((u) => {
      const matchKw =
        !kw ||
        (u.username && u.username.toLowerCase().includes(kw)) ||
        (u.email && u.email.toLowerCase().includes(kw));

      const matchRole = !this.selectedRole || u.role === this.selectedRole;
      return matchKw && matchRole;
    });
  }

  countByRole(role: string): number {
    return role ? this.users.filter((u) => u.role === role).length : this.users.length;
  }

  onSearch(): void {
    this.applyFilter();
  }

  formatDate(dateVal?: string | Date | null): string {
    if (!dateVal) return '-';
    return new Date(dateVal).toLocaleDateString('vi-VN');
  }
}
