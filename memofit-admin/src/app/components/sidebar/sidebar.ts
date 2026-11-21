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

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <aside
      class="bg-slate-50 border-r border-slate-200 hidden overflow-hidden md:flex flex-col justify-between items-end sticky top-0 h-[100dvh] overflow-y-auto shrink-0 z-20 relative group"
      style="contain: layout; will-change: width;"
      [class.w-64]="!layout.collapsed"
      [class.w-[76px]]="layout.collapsed"
      [class.items-end]="!layout.collapsed"
      [class.items-center]="layout.collapsed"
      [class.p-4]="true"
    >
      <div class="w-full flex items-center justify-between mb-4">
        <div
          [class.block]="!layout.collapsed"
          [class.hidden]="layout.collapsed"
          [class.pointer-events-none]="layout.collapsed"
        >
          <div class="flex items-center w-full h-12 shrink-0">
            <span class="font-bold text-xl text-blue-800 whitespace-nowrap ml-3">
              Memofit
            </span>
          </div>
        </div>

        <div class="px-2">
          <button
            class="bg-white border border-slate-200 text-slate-500 hover:text-blue-600 rounded-full w-7 h-7 flex items-center justify-center shadow-md z-30 hidden md:flex cursor-pointer"
            (click)="layout.toggle()"
            [class.rotate-180]="layout.collapsed"
          >
            <mat-icon class="text-sm scale-75">chevron_left</mat-icon>
          </button>
        </div>
      </div>

      <div class="w-full h-full flex flex-col justify-between relative">
        <div class="w-full flex flex-col items-center">
          <nav class="space-y-1.5 font-medium text-[14px] w-full flex flex-col">
            @for (item of visibleNavItems(); track item.link) {
              <a
                [routerLink]="item.link"
                routerLinkActive="text-blue-700 bg-blue-50/80 !border-blue-700 font-semibold"
                [routerLinkActiveOptions]="{ exact: !!item.exact }"
                class="flex items-center hover:bg-slate-200/50 hover:text-slate-900 rounded-xl relative group/nav cursor-pointer text-slate-600 h-10 px-2.5 w-full transition-colors"
                [class.justify-center]="layout.collapsed"
              >
                <div class="flex items-center justify-center shrink-0 w-7 h-7">
                  <mat-icon class="text-[19px] w-5 h-5 flex items-center justify-center">
                    {{ item.icon }}
                  </mat-icon>
                </div>
                <span
                  class="whitespace-nowrap overflow-hidden transition-all duration-200"
                  [class.max-w-0]="layout.collapsed"
                  [class.opacity-0]="layout.collapsed"
                  [class.max-w-[180px]]="!layout.collapsed"
                  [class.opacity-100]="!layout.collapsed"
                  [class.ml-2.5]="!layout.collapsed"
                >
                  {{ item.label }}
                </span>
                @if (layout.collapsed) {
                  <div
                    class="absolute left-16 bg-slate-800 text-white text-xs py-1.5 px-3 rounded-lg font-sans whitespace-nowrap opacity-0 pointer-events-none group-hover/nav:opacity-100 shadow-lg z-50"
                  >
                    {{ item.label }}
                  </div>
                }
              </a>
            }
          </nav>
        </div>
      </div>
    </aside>

    <nav
      class="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 z-50 flex justify-around items-center h-[72px] pb-[env(safe-area-inset-bottom)] px-2 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]"
    >
      @for (item of visibleMobileItems(); track item.link) {
        <a
          [routerLink]="item.link"
          routerLinkActive="text-blue-700"
          [routerLinkActiveOptions]="{ exact: !!item.exact }"
          class="flex flex-col items-center justify-center flex-1 h-full text-slate-500 hover:text-blue-600 transition-colors"
        >
          <mat-icon class="text-[20px] mb-0.5">{{ item.icon }}</mat-icon>
          <span class="text-[9px] font-medium truncate w-full text-center">{{ item.label }}</span>
        </a>
      }
    </nav>
  `
})
export class Sidebar {
  layout = inject(LayoutService);
  userRole = signal<string | null>(getStoredUserRole());

  readonly navItems: NavItem[] = [
    { link: '/dashboard/overview', label: 'Bảng điều khiển', icon: 'dashboard', exact: true },
    { link: '/dashboard/vocabulary', label: 'Kho Từ vựng', icon: 'menu_book' },
    { link: '/dashboard/curriculum/paths', label: 'Lộ trình CEFR', icon: 'map' },
    { link: '/dashboard/curriculum/stages', label: 'Ải học & Bài đọc', icon: 'route' },
    { link: '/dashboard/ai-studio/reading-studio', label: 'AI Reading Studio', icon: 'auto_stories' },
    { link: '/dashboard/ai-studio/question-generator', label: 'AI Question Gen', icon: 'psychology' },
    { link: '/dashboard/ai-studio/prompt-templates', label: 'Prompt Gemini', icon: 'tune' },
    { link: '/dashboard/question-bank', label: 'Ngân Hàng Câu Hỏi', icon: 'fact_check' },
    { link: '/dashboard/media/videos', label: 'Video Bài Giảng', icon: 'smart_display' },
    { link: '/dashboard/exams/list', label: 'Quản Lý Đề Thi', icon: 'assignment' },
    { link: '/dashboard/crm/users', label: 'CRM Học Viên', icon: 'people' },
    { link: '/dashboard/billing/plans', label: 'Gói Cước PRO', icon: 'loyalty' },
    { link: '/dashboard/billing/subscriptions', label: 'Thuê Bao Đang Chạy', icon: 'card_membership' },
    { link: '/dashboard/billing/orders', label: 'Đối Soát PayOS', icon: 'receipt_long' },
    { link: '/dashboard/executive-analytics', label: 'Báo Cáo Điều Hành', icon: 'query_stats' },
    { link: '/dashboard/roles', label: 'Vai Trò & Phân Quyền', icon: 'admin_panel_settings' },
    { link: '/dashboard/global-configs', label: 'Cấu Hình Hệ Thống', icon: 'settings_suggest' },
    { link: '/dashboard/settings', label: 'Cài đặt', icon: 'settings' }
  ];

  visibleNavItems = computed(() => {
    const role = this.userRole();
    return this.navItems.filter(item => isRouteAllowedForRole(role, item.link));
  });

  visibleMobileItems = computed(() => {
    return this.visibleNavItems().slice(0, 5);
  });
}
