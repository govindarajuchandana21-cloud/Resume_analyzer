import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import compression from 'compression';
import path from 'path';
import fs from 'fs';
import { PrismaClient } from '../generated/prisma'

import authRouter from './routes/auth';
import resumeRouter from './routes/resume';
import aptitudeRouter from './routes/aptitude';
import technicalRouter from './routes/technical';
import communicationRouter from './routes/communication';
import hrRouter from './routes/hr';
import adminRouter from './routes/admin';

const prisma = new PrismaClient();
const app = express();

const PORT = process.env.PORT || 4000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:3000';
const UPLOAD_DIR = process.env.UPLOAD_DIR || 'uploads';

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

app.use(cors({ origin: CORS_ORIGIN, credentials: true }));
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(compression());
app.use('/uploads', express.static(path.resolve(UPLOAD_DIR)));

app.get('/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'DB error' });
  }
});

app.use('/api/auth', authRouter);
app.use('/api/resume', resumeRouter);
app.use('/api/aptitude', aptitudeRouter);
app.use('/api/technical', technicalRouter);
app.use('/api/communication', communicationRouter);
app.use('/api/hr', hrRouter);
app.use('/api/admin', adminRouter);

app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: 'Internal Server Error' });
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});