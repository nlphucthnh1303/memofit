import { Component, ChangeDetectionStrategy, HostListener, OnInit, PLATFORM_ID, inject, signal, computed } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { LayoutService } from '../../services/layout.service';
import { RbacService } from '../../services/rbac.service';
import { StoredAdminSession, getStoredUserSession, isRouteAllowedForSession } from '../../guards/role-routes';
import { ButtonComponent } from '../../shared/ui/button/button.component';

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
  imports: [RouterLink, RouterLinkActive, MatIconModule, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './sidebar.css',
  template: `
    @if (layout.isMobileOpen()) {
      <div class="sidebar-backdrop" aria-hidden="true" (click)="layout.closeMobile()"></div>
    }
    <aside
      class="admin-sidebar"
      [class.is-collapsed]="rail()"
      [class.is-mobile-open]="layout.isMobileOpen()"
      aria-label="Điều hướng quản trị"
    >
      <div class="sidebar-head">
        <a routerLink="/dashboard/overview" class="mf-logo sidebar-logo" (click)="layout.closeMobile()">
          <span class="mf-logo-mark"><img src="/logo-mark.png" alt="MemoFit" class="mf-logo-mark-img" /></span>
          <span class="mf-logo-text sidebar-label">
            <span class="mf-logo-name">MemoFit</span>
            <span class="mf-logo-tag">Quản trị</span>
          </span>
        </a>
        <app-button
          class="sidebar-collapse-btn"
          variant="outline"
          [iconOnly]="true"
          [icon]="layout.isCollapsed() ? 'chevron_right' : 'chevron_left'"
          [title]="layout.isCollapsed() ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'"
          (click)="layout.toggle()"
        />
        <app-button
          class="sidebar-close-btn"
          variant="outline"
          [iconOnly]="true"
          icon="close"
          title="Đóng menu"
          (click)="layout.closeMobile()"
        />
      </div>

      <nav class="sidebar-nav">
        @for (group of visibleGroups(); track group.id; let first = $first) {
          <div class="sidebar-group">
            @if (rail()) {
              @if (!first) {
                <div class="sidebar-group-divider"></div>
              }
            } @else {
              <app-button
                class="sidebar-group-toggle"
                variant="ghost"
                size="sm"
                [block]="true"
                iconEnd="expand_more"
                [expanded]="!layout.isGroupCollapsed(group.id)"
                (click)="layout.toggleGroup(group.id)"
              >{{ group.label }}</app-button>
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
                    [attr.title]="rail() ? item.label : null"
                    (click)="layout.closeMobile()"
                  >
                    <mat-icon class="sidebar-link-icon">{{ item.icon }}</mat-icon>
                    <span class="sidebar-link-label">{{ item.label }}</span>
                  </a>
                }
              </div>
            }
          </div>
        }
      </nav>
    </aside>
  `
})
export class Sidebar implements OnInit {
  layout = inject(LayoutService);
  private rbacService = inject(RbacService);
  private platformId = inject(PLATFORM_ID);
  private readonly storedSession = signal<StoredAdminSession>(getStoredUserSession());

  readonly navGroups: NavGroup[] = [
    {
      id: 'overview',
      label: 'Tổng quan',
      items: [
        { link: '/dashboard/overview', label: 'Bảng điều khiển', icon: 'space_dashboard', exact: true },
        { link: '/dashboard/executive-analytics', label: 'Báo cáo điều hành', icon: 'query_stats' }
      ]
    },
    {
      id: 'path-setup',
      label: 'Thiết lập lộ trình',
      items: [
        { link: '/dashboard/path-setup/foundation', label: 'Thiết lập nền tảng', icon: 'foundation' },
        { link: '/dashboard/path-setup/skills', label: 'Thiết lập 4 kỹ năng', icon: 'school' }
      ]
    },
    {
      id: 'content',
      label: 'Nội dung TOEIC & CEFR',
      items: [
        { link: '/dashboard/vocabulary', label: 'Kho từ vựng', icon: 'menu_book' },
        { link: '/dashboard/question-bank', label: 'Ngân hàng câu hỏi', icon: 'fact_check' },
        { link: '/dashboard/exams/list', label: 'Đề thi', icon: 'assignment' }
      ]
    },
    {
      id: 'ai',
      label: 'Công cụ AI',
      items: [
        { link: '/dashboard/ai-studio/reading-studio', label: 'Soạn bài đọc AI', icon: 'auto_stories' },
        { link: '/dashboard/ai-studio/question-generator', label: 'Sinh câu hỏi AI', icon: 'psychology' },
        { link: '/dashboard/ai-studio/prompt-templates', label: 'Mẫu prompt Gemini', icon: 'tune' }
      ]
    },
    {
      id: 'business',
      label: 'Học viên & doanh thu',
      items: [
        { link: '/dashboard/crm/users', label: 'Học viên', icon: 'people' },
        { link: '/dashboard/billing/plans', label: 'Gói cước PRO', icon: 'loyalty' },
        { link: '/dashboard/billing/subscriptions', label: 'Thuê bao', icon: 'card_membership' },
        { link: '/dashboard/billing/orders', label: 'Đơn hàng Stripe', icon: 'receipt_long' }
      ]
    },
    {
      id: 'system',
      label: 'Hệ thống',
      items: [
        { link: '/dashboard/roles', label: 'Phân quyền', icon: 'admin_panel_settings' },
        { link: '/dashboard/settings', label: 'Cài đặt', icon: 'settings' }
      ]
    }
  ];

  rail = computed(() => this.layout.isCollapsed() && !this.layout.isMobileOpen());

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.storedSession.set(getStoredUserSession());
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.layout.isMobileOpen()) this.layout.closeMobile();
  }

  visibleGroups = computed(() => {
    const live = this.rbacService.currentPermissions();
    const session = live
      ? {
          role: live.role,
          roleId: live.role_id,
          isSuperAdmin: live.isSuperAdmin,
          permissions: live.permissions
        }
      : this.storedSession();
    return this.navGroups
      .map((group) => ({ ...group, items: group.items.filter((item) => isRouteAllowedForSession(session, item.link)) }))
      .filter((group) => group.items.length > 0);
  });
}
