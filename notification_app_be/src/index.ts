import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import notificationRoutes from './routes/notifications';
import { Log } from 'logging_middleware';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;

app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/api/health', async (req: Request, res: Response) => {
  await Log('app.get(/api/health)', 'info', 'notification_app_be', 'Health check requested');
  res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Notification routes
app.use('/api/notifications', notificationRoutes);

app.listen(PORT, async () => {
  await Log('app.listen', 'info', 'notification_app_be', `Server started on port ${PORT}`);
  console.log(`Server running on port ${PORT}`);
});
