import { Router } from 'express';
import { PrismaClient } from '../../generated/prisma'
import { requireAuth, requireAdmin, AuthRequest } from '../middleware/auth.js';

const router = Router();
const prisma = new PrismaClient();

router.post('/aptitude', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  const { question, options, correctOptionIndex, category } = req.body as any;
  const item = await prisma.aptitudeQuestion.create({ data: { question, options, correctOptionIndex, category, createdByUserId: req.userId! } });
  res.json(item);
});

router.post('/hr', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  const { question, tags } = req.body as any;
  const item = await prisma.hRQuestion.create({ data: { question, tags, createdByUserId: req.userId! } });
  res.json(item);
});

export default router;