import { Component, OnInit, inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { HttpErrorResponse } from '@angular/common/http';
import { UsersService } from '../../../services/users.service';
import { UserProfileDetail } from '../../../models/user-profile.model';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';

@Component({
  selector: 'app-crm-user-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule, ErrorStateComponent, PageHeaderComponent],
  templateUrl: './user-detail.html'
})
export class UserProfile360Component implements OnInit {
  private route = inject(ActivatedRoute);
  private usersService = inject(UsersService);
  private platformId = inject(PLATFORM_ID);
  private cdr = inject(ChangeDetectorRef);

  userId = 0;
  user: UserProfileDetail | null = null;
  isLoading = false;
  errorMessage: string | null = null;

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.userId = Number(idParam);
      if (isPlatformBrowser(this.platformId)) {
        this.loadUser360();
      }
    }
  }

  loadUser360(): void {
    this.isLoading = true;
    this.errorMessage = null;
    this.usersService.getUser(this.userId).subscribe({
      next: (res) => {
        this.user = res.data;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage = err?.error?.error?.message || err?.error?.message || 'Không thể tải chi tiết học viên';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  formatDate(dateVal?: string | Date | null): string {
    if (!dateVal) return '-';
    return new Date(dateVal).toLocaleDateString('vi-VN');
  }

  formatPrice(amount: number): string {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  }
}
