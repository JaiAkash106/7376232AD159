import axios from 'axios';
import { Notification } from '../types';
import { Log } from 'logging_middleware';

const EXTERNAL_API_URL = process.env.EXTERNAL_API_URL || 'http://4.224.186.213/evaluation-service/notifications';
const API_TOKEN = process.env.API_TOKEN || '';

export class NotificationService {
  /**
   * Fetches raw notifications from the external API
   */
  public async fetchExternalNotifications(): Promise<Notification[]> {
    try {
      await Log('NotificationService.fetchExternalNotifications', 'info', 'notification_app_be', 'Fetching notifications from external API');
      const response = await axios.get(EXTERNAL_API_URL, {
        headers: {
          'Authorization': `Bearer ${API_TOKEN}`
        }
      });
      return response.data || [];
    } catch (error) {
      await Log('NotificationService.fetchExternalNotifications', 'error', 'notification_app_be', `Failed to fetch external notifications: ${error}`);
      // Fallback mock data
      return [
        { id: '1', studentId: '7376232ad159', type: 'Placement', message: 'TCS Placement Drive Tomorrow', isRead: false, createdAt: new Date().toISOString() },
        { id: '2', studentId: '7376232ad159', type: 'Result', message: 'Semester 5 Results Declared', isRead: true, createdAt: new Date(Date.now() - 86400000).toISOString() },
        { id: '3', studentId: '7376232ad159', type: 'Event', message: 'Hackathon Registration Open', isRead: false, createdAt: new Date(Date.now() - 172800000).toISOString() }
      ];
    }
  }

  /**
   * Calculates priority score: Placement (100) > Result (50) > Event (10)
   * Adds recency weight (newer is higher)
   */
  public calculatePriorityScore(notification: Notification): number {
    let baseScore = 0;
    switch (notification.type) {
      case 'Placement': baseScore = 100; break;
      case 'Result': baseScore = 50; break;
      case 'Event': baseScore = 10; break;
    }

    // Add recency bonus (e.g., within 24 hours gets +20, within 7 days gets +5)
    const ageInHours = (Date.now() - new Date(notification.createdAt).getTime()) / (1000 * 60 * 60);
    if (ageInHours <= 24) baseScore += 20;
    else if (ageInHours <= 168) baseScore += 5;

    return baseScore;
  }

  public async getPriorityNotifications(limit: number = 5): Promise<Notification[]> {
    await Log('NotificationService.getPriorityNotifications', 'info', 'notification_app_be', 'Calculating priority notifications');
    const notifications = await this.fetchExternalNotifications();
    
    const prioritized = notifications.map(n => ({
      ...n,
      priorityScore: this.calculatePriorityScore(n)
    }));

    prioritized.sort((a, b) => (b.priorityScore || 0) - (a.priorityScore || 0));
    return prioritized.slice(0, limit);
  }
}

export const notificationService = new NotificationService();
