import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from './notification.entity';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification) private notificationsRepo: Repository<Notification>,
  ) {}

  async create(userId: string, title: string, message: string) {
    const notification = this.notificationsRepo.create({ userId, title, message });
    return this.notificationsRepo.save(notification);
  }

  async getForUser(userId: string) {
    const [items, unreadCount] = await Promise.all([
      this.notificationsRepo.find({
        where: { userId },
        order: { createdAt: 'DESC' },
        take: 50,
      }),
      this.notificationsRepo.count({ where: { userId, isRead: false } }),
    ]);

    return { items, unreadCount };
  }

  async markAsRead(userId: string, notificationId: string) {
    const notification = await this.notificationsRepo.findOne({
      where: { id: notificationId, userId },
    });
    if (!notification) throw new NotFoundException('Notification not found');
    if (!notification.isRead) {
      notification.isRead = true;
      await this.notificationsRepo.save(notification);
    }
    return { success: true };
  }

  async markAllAsRead(userId: string) {
    await this.notificationsRepo.update({ userId, isRead: false }, { isRead: true });
    return { success: true };
  }
}
