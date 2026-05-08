import { Request, Response, NextFunction } from 'express';
import { Log } from 'logging_middleware';

export const authMiddleware = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    await Log('authMiddleware', 'warn', 'notification_app_be', 'Unauthorized access attempt');
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  
  const token = authHeader.split(' ')[1];
  
  // We accept the token provided in the environment or simple validation
  if (token !== process.env.API_TOKEN && process.env.API_TOKEN) {
      await Log('authMiddleware', 'warn', 'notification_app_be', 'Invalid token used');
      res.status(401).json({ error: 'Invalid token' });
      return;
  }

  next();
};
