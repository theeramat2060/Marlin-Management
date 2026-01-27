import 'dotenv/config';
import './types/express';
import express from 'express';
import cors from 'cors';

import authRoutes from './routes/authRoutes';
import adminRoutes from './routes/adminRoutes';
import ecRoutes from './routes/ecRoutes';
import voteRoutes from './routes/voteRoutes';
import publicRoutes from './routes/publicRoutes';
import { errorHandler } from './middlewares/errorHandler';

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.use('/auth', authRoutes);
  app.use('/admin', adminRoutes);
  app.use('/ec', ecRoutes);
  app.use('/election', voteRoutes);
  app.use('/public', publicRoutes);

  app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  app.use(errorHandler);

  return app;
}
