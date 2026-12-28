import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Sidebar } from '../sidebar/sidebar';
import { ActivatedRoute, NavigationEnd, Router, RouterOutlet } from "@angular/router";
import { Header } from "../header/header";
import { RbacService } from '../../services/rbac.service';
import { filter } from 'rxjs/internal/operators/filter';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-dashboard',
  imports: [Sidebar, RouterOutlet, Header],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  private router = inject(Router);
  private activatedRoute = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);
  private platformId = inject(PLATFORM_ID);
  private rbacService = inject(RbacService);

  headerTitle = '';

  ngOnInit(): void {
    this.updateHeaderTitle();
    if (isPlatformBrowser(this.platformId)) {
      this.rbacService.getMyPermissions().subscribe({
        next: (res) => {
          if (res?.data) {
            const storageType = localStorage.getItem('storage_type');
            const storage = storageType === 'session' ? sessionStorage : localStorage;
            const raw = storage.getItem('user_login') || localStorage.getItem('user_login') || sessionStorage.getItem('user_login');
            if (raw) {
              try {
                const parsed = JSON.parse(raw);
                const targetUser = parsed?.user || parsed?.data?.user || parsed;
                if (targetUser && typeof targetUser === 'object') {
                  targetUser.role = res.data.role;
                  targetUser.role_id = res.data.role_id;
                  targetUser.roleCode = res.data.roleCode;
                  targetUser.isSuperAdmin = res.data.isSuperAdmin;
                  targetUser.permissions = res.data.permissions;
                  storage.setItem('user_login', JSON.stringify(parsed));
                }
              } catch {
                return;
              }
            }
          }
        },
        error: () => undefined
      });
    }
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.updateHeaderTitle();
    });
  }

  private updateHeaderTitle(): void {
    let currentRoute = this.activatedRoute;
    while (currentRoute.firstChild) {
      currentRoute = currentRoute.firstChild;
    }
    const routeTitle = currentRoute.snapshot.title || currentRoute.snapshot.data['headerTitle'] || 'Bảng điều khiển';

    this.headerTitle = routeTitle;
    this.cdr.markForCheck();
  }
}
