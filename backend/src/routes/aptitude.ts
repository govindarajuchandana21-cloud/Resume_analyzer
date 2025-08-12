import { Router } from 'express';
import { PrismaClient } from '../../generated/prisma'
import { requireAuth, AuthRequest } from '../middleware/auth.js';
import fetch from 'node-fetch';

const router = Router();
const prisma = new PrismaClient();

router.get('/questions', requireAuth, async (_req, res) => {
  // Placeholder: return stored questions; scraping IndiaBix is outside scope here
  const questions = await prisma.aptitudeQuestion.findMany({ take: 20, orderBy: { createdAt: 'desc' } });
  res.json(questions);
});

router.post('/submit', requireAuth, async (req: AuthRequest, res) => {
  const { questionId, selectedIndex, timeTakenSec } = req.body as { questionId: string; selectedIndex: number; timeTakenSec: number };
  const q = await prisma.aptitudeQuestion.findUnique({ where: { id: questionId } });
  if (!q) return res.status(404).json({ error: 'Question not found' });
  const isCorrect = selectedIndex === q.correctOptionIndex;
  const attempt = await prisma.aptitudeAttempt.create({ data: { userId: req.userId!, questionId, selectedIndex, isCorrect, timeTakenSec } });
  res.json({ id: attempt.id, isCorrect });
});

export default router;