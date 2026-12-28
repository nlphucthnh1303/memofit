import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  OnInit,
  PLATFORM_ID,
  computed,
  inject,
  Input,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { LayoutService } from '../../services/layout.service';
import { RbacService } from '../../services/rbac.service';
import { getStoredUserRole } from '../../guards/role-routes';
import { NotificationService } from '../../services/notification.service';
import { ThemeService } from '../../shared/theme.service';
import { LabelPipe } from '../../shared/pipes/label.pipe';
import { ButtonComponent } from '../../shared/ui/button/button.component';
import {
  Notification,
  NotificationType,
} from '../../models/notification.model';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-header',
  imports: [RouterLink, MatIconModule, LabelPipe, ButtonComponent],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header implements OnInit {
  @Input() title!: string;

  protected readonly notificationService = inject(NotificationService);
  protected readonly themeService = inject(ThemeService);
  private readonly rbacService = inject(RbacService);
  private readonly router = inject(Router);
  private readonly elementRef = inject(ElementRef);
  private readonly platformId = inject(PLATFORM_ID);
  protected readonly layout = inject(LayoutService);
  readonly userName = signal<string>(this.readStoredUserName());
  private readonly storedRole = signal<string>(getStoredUserRole() || '');
  readonly userRole = computed(() => this.rbacService.currentPermissions()?.role || this.storedRole());
  readonly userInitial = computed(() => (this.userName().charAt(0) || 'A').toUpperCase());

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.userName.set(this.readStoredUserName());
      this.storedRole.set(getStoredUserRole() || '');
    }
  }
  readonly isDropdownOpen = signal(false);
  readonly notifications = this.notificationService.notifications;
  readonly unreadCount = this.notificationService.unreadCount;

  protected readonly NotificationType = NotificationType;

  toggleDropdown(event: Event): void {
    event.stopPropagation();
    this.isDropdownOpen.update((open) => !open);
  }

  onNotificationClick(notification: Notification): void {
    if (!notification.isRead) {
      this.notificationService.markAsRead(notification.id);
    }

    if (notification.actionUrl) {
      this.router.navigate([notification.actionUrl]);
    }

    this.isDropdownOpen.set(false);
  }

  markAllAsRead(event: Event): void {
    event.stopPropagation();
    this.notificationService.markAllAsRead();
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: Event): void {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.isDropdownOpen.set(false);
    }
  }

  getNotificationIcon(type: NotificationType): string {
    switch (type) {
      case NotificationType.REVIEW_DUE:
        return 'menu_book';
      case NotificationType.STREAK:
        return 'local_fire_department';
      case NotificationType.SYSTEM:
        return 'info';
      default:
        return 'notifications';
    }
  }

  getRelativeTime(date: Date): string {
    const now = new Date();
    const diffMs = now.getTime() - new Date(date).getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMinutes < 1) return 'Vừa xong';
    if (diffMinutes < 60) return `${diffMinutes} phút trước`;
    if (diffHours < 24) return `${diffHours} giờ trước`;
    if (diffDays < 7) return `${diffDays} ngày trước`;
    return new Date(date).toLocaleDateString('vi-VN');
  }

  private readStoredUserName(): string {
    if (!isPlatformBrowser(this.platformId)) {
      return '';
    }
    try {
      const storageType = localStorage.getItem('storage_type');
      const storage = storageType === 'session' ? sessionStorage : localStorage;
      const raw = storage.getItem('user_login') || localStorage.getItem('user_login') || sessionStorage.getItem('user_login');
      if (!raw) {
        return '';
      }
      const parsed: { user?: { username?: string; email?: string } } = JSON.parse(raw);
      return parsed?.user?.username || parsed?.user?.email || '';
    } catch {
      return '';
    }
  }
}
