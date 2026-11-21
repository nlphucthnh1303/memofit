import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

const collapsedKey = 'sidebar-collapsed';
const groupsKey = 'sidebar-collapsed-groups';

@Injectable({
  providedIn: 'root'
})
export class LayoutService {
  private platformId = inject(PLATFORM_ID);

  isCollapsed = signal<boolean>(false);
  isMobileOpen = signal<boolean>(false);
  collapsedGroups = signal<string[]>([]);

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      this.isCollapsed.set(this.readItem(collapsedKey) === 'true');
      const storedGroups = this.readItem(groupsKey);
      if (storedGroups) {
        try {
          const parsed: unknown = JSON.parse(storedGroups);
          if (Array.isArray(parsed)) {
            this.collapsedGroups.set(parsed.filter((item): item is string => typeof item === 'string'));
          }
        } catch {
          this.collapsedGroups.set([]);
        }
      }
    }
  }

  get collapsed(): boolean {
    return this.isCollapsed();
  }

  toggle(): void {
    const newVal = !this.isCollapsed();
    this.isCollapsed.set(newVal);
    this.writeItem(collapsedKey, String(newVal));
  }

  openMobile(): void {
    this.isMobileOpen.set(true);
  }

  closeMobile(): void {
    this.isMobileOpen.set(false);
  }

  isGroupCollapsed(groupId: string): boolean {
    return this.collapsedGroups().includes(groupId);
  }

  toggleGroup(groupId: string): void {
    const current = this.collapsedGroups();
    const next = current.includes(groupId) ? current.filter((id) => id !== groupId) : [...current, groupId];
    this.collapsedGroups.set(next);
    this.writeItem(groupsKey, JSON.stringify(next));
  }

  private readItem(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  private writeItem(key: string, value: string): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    try {
      localStorage.setItem(key, value);
    } catch {
      return;
    }
  }
}
