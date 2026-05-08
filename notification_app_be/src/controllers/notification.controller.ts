import { Request, Response } from 'express';
import { notificationService } from '../services/notification.service';
import { Log } from 'logging_middleware';

export const getNotifications = async (req: Request, res: Response): Promise<void> => {
  try {
    await Log('notification.controller.getNotifications', 'info', 'notification_app_be', 'Handling GET /notifications request');
    const notifications = await notificationService.fetchExternalNotifications();
    res.status(200).json({ data: notifications });
  } catch (error) {
    await Log('notification.controller.getNotifications', 'error', 'notification_app_be', 'Error handling GET /notifications');
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

export const getPriorityNotifications = async (req: Request, res: Response): Promise<void> => {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 5;
    await Log('notification.controller.getPriorityNotifications', 'info', 'notification_app_be', `Handling GET /notifications/priority request with limit ${limit}`);
    const notifications = await notificationService.getPriorityNotifications(limit);
    res.status(200).json({ data: notifications });
  } catch (error) {
    await Log('notification.controller.getPriorityNotifications', 'error', 'notification_app_be', 'Error handling GET /notifications/priority');
    res.status(500).json({ error: 'Internal Server Error' });
  }
};
