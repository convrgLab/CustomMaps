import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import path from 'path';
import authRoutes from './routes/auth';
import mapRoutes from './routes/maps';
import pinRoutes from './routes/pins';
import uploadRoutes from './routes/uploads';
import { rateLimiter } from './middleware/rateLimit';
import { errorHandler } from './middleware/errors';

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:8080', credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use(cookieParser());
app.use(rateLimiter);

app.get('/v1/health', (_req, res) => res.json({ ok: true }));
app.use('/v1/auth', authRoutes);
app.use('/v1/maps', mapRoutes);
app.use('/v1', pinRoutes);
app.use('/v1/uploads', uploadRoutes);

// Static serving for uploaded files in local mode
app.use('/uploads', express.static(path.resolve(process.env.UPLOAD_DIR || './uploads')));

app.use(errorHandler);

export function createServer() { return app; }

if (process.env.NODE_ENV !== 'test') {
  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`API listening on http://localhost:${port}`);
  });
}


