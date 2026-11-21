import { Injectable, computed, signal } from '@angular/core';
import { Notification, NotificationType } from '../models/notification.model';

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  private readonly _notifications = signal<Notification[]>([]);

  readonly notifications = this._notifications.asReadonly();

  readonly unreadCount = computed(() =>
    this._notifications().filter((n) => !n.isRead).length
  );

  addNotification(
    title: string,
    message: string,
    type: NotificationType = NotificationType.SYSTEM,
    actionUrl?: string,
    vocabularyId?: number,
  ): void {
    const newNotification: Notification = {
      id: crypto.randomUUID(),
      title,
      message,
      type,
      isRead: false,
      createdAt: new Date(),
      actionUrl,
      vocabularyId,
    };
    this._notifications.update((list) => [newNotification, ...list]);
  }

  markAsRead(notificationId: string): void {
    this._notifications.update((list) =>
      list.map((n) =>
        n.id === notificationId ? { ...n, isRead: true } : n
      )
    );
  }

  markAllAsRead(): void {
    this._notifications.update((list) =>
      list.map((n) => ({ ...n, isRead: true }))
    );
  }

  removeNotification(notificationId: string): void {
    this._notifications.update((list) =>
      list.filter((n) => n.id !== notificationId)
    );
  }

  clearAll(): void {
    this._notifications.set([]);
  }
}
