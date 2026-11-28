import { Component, ChangeDetectionStrategy, inject, signal, computed } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { LayoutService } from '../../services/layout.service';
import { getStoredUserRole, isRouteAllowedForRole } from '../../guards/role-routes';

export interface NavItem {
  link: string;
  label: string;
  icon: string;
  exact?: boolean;
}

export interface NavGroup {
  id: string;
  label: string;
  items: NavItem[];
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './sidebar.css',
  template: `
    @if (layout.isMobileOpen()) {
      <button type="button" class="sidebar-backdrop" aria-label="Đóng menu" (click)="layout.closeMobile()"></button>
    }
    <aside
      class="admin-sidebar"
      [class.is-collapsed]="rail()"
      [class.is-mobile-open]="layout.isMobileOpen()"
      aria-label="Điều hướng quản trị"
    >
      <div class="sidebar-head">
        <a routerLink="/dashboard/overview" class="mf-logo sidebar-logo" (click)="layout.closeMobile()">
          <span class="mf-logo-mark" aria-label="Logo slot"></span>
          <span class="mf-logo-text sidebar-label">
            <span class="mf-logo-name">Memofit</span>
            <span class="mf-logo-tag">Admin Console</span>
          </span>
        </a>
        <button
          type="button"
          class="sidebar-collapse-btn"
          (click)="layout.toggle()"
          [attr.aria-label]="layout.isCollapsed() ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'"
        >
          <mat-icon>{{ layout.isCollapsed() ? 'chevron_right' : 'chevron_left' }}</mat-icon>
        </button>
        <button type="button" class="sidebar-close-btn" aria-label="Đóng menu" (click)="layout.closeMobile()">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <nav class="sidebar-nav">
        @for (group of visibleGroups(); track group.id; let first = $first) {
          <div class="sidebar-group">
            @if (rail()) {
              @if (!first) {
                <div class="sidebar-group-divider"></div>
              }
            } @else {
              <button
                type="button"
                class="sidebar-group-toggle"
                (click)="layout.toggleGroup(group.id)"
                [attr.aria-expanded]="!layout.isGroupCollapsed(group.id)"
              >
                <span class="sidebar-group-label">{{ group.label }}</span>
                <mat-icon class="sidebar-group-chevron" [class.is-closed]="layout.isGroupCollapsed(group.id)">expand_more</mat-icon>
              </button>
            }
            @if (rail() || !layout.isGroupCollapsed(group.id)) {
              <div class="sidebar-items">
                @for (item of group.items; track item.link) {
                  <a
                    [routerLink]="item.link"
                    routerLinkActive="is-active"
                    [routerLinkActiveOptions]="{ exact: !!item.exact }"
                    class="sidebar-link"
                    [attr.aria-label]="rail() ? item.label : null"
                    (click)="layout.closeMobile()"
                  >
                    <mat-icon class="sidebar-link-icon">{{ item.icon }}</mat-icon>
                    <span class="sidebar-link-label">{{ item.label }}</span>
                    <span class="sidebar-tooltip">{{ item.label }}</span>
                  </a>
                }
              </div>
            }
          </div>
        }
      </nav>

      <div class="sidebar-foot">
        <span class="sidebar-foot-text">Memofit · TOEIC 4 Kỹ Năng</span>
      </div>
    </aside>
  `
})
export class Sidebar {
  layout = inject(LayoutService);
  userRole = signal<string | null>(getStoredUserRole());

  readonly navGroups: NavGroup[] = [
    {
      id: 'overview',
      label: 'TỔNG QUAN',
      items: [
        { link: '/dashboard/overview', label: 'Bảng điều khiển', icon: 'space_dashboard', exact: true },
        { link: '/dashboard/executive-analytics', label: 'Báo Cáo Điều Hành', icon: 'query_stats' }
      ]
    },
    {
      id: 'content',
      label: 'NỘI DUNG TOEIC & CEFR',
      items: [
        { link: '/dashboard/toeic-studio', label: 'TOEIC 4 Kỹ Năng', icon: 'school' },
        { link: '/dashboard/vocabulary', label: 'Kho Từ vựng', icon: 'menu_book' },
        { link: '/dashboard/question-bank', label: 'Ngân Hàng Câu Hỏi', icon: 'fact_check' },
        { link: '/dashboard/exams/list', label: 'Quản Lý Đề Thi', icon: 'assignment' },
        { link: '/dashboard/curriculum/paths', label: 'Khung CEFR (Legacy)', icon: 'map' },
        { link: '/dashboard/curriculum/stages', label: 'Ải & Bài Đọc (Legacy)', icon: 'route' },
        { link: '/dashboard/media/videos', label: 'Video Bài Giảng', icon: 'smart_display' }
      ]
    },
    {
      id: 'ai',
      label: 'AI STUDIO',
      items: [
        { link: '/dashboard/ai-studio/reading-studio', label: 'AI Reading Studio', icon: 'auto_stories' },
        { link: '/dashboard/ai-studio/question-generator', label: 'AI Question Gen', icon: 'psychology' },
        { link: '/dashboard/ai-studio/prompt-templates', label: 'Prompt Gemini', icon: 'tune' }
      ]
    },
    {
      id: 'business',
      label: 'HỌC VIÊN & DOANH THU',
      items: [
        { link: '/dashboard/crm/users', label: 'CRM Học Viên', icon: 'people' },
        { link: '/dashboard/billing/plans', label: 'Gói Cước PRO', icon: 'loyalty' },
        { link: '/dashboard/billing/subscriptions', label: 'Thuê Bao Đang Chạy', icon: 'card_membership' },
        { link: '/dashboard/billing/orders', label: 'Đối Soát PayOS', icon: 'receipt_long' }
      ]
    },
    {
      id: 'system',
      label: 'HỆ THỐNG',
      items: [
        { link: '/dashboard/roles', label: 'Vai Trò & Phân Quyền', icon: 'admin_panel_settings' },
        { link: '/dashboard/global-configs', label: 'Cấu Hình Hệ Thống', icon: 'settings_suggest' },
        { link: '/dashboard/settings', label: 'Cài đặt', icon: 'settings' }
      ]
    }
  ];

  rail = computed(() => this.layout.isCollapsed() && !this.layout.isMobileOpen());

  visibleGroups = computed(() => {
    const role = this.userRole();
    return this.navGroups
      .map((group) => ({ ...group, items: group.items.filter((item) => isRouteAllowedForRole(role, item.link)) }))
      .filter((group) => group.items.length > 0);
  });
}
