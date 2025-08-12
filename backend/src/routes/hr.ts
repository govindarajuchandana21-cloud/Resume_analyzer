import { Router } from 'express';
import { PrismaClient } from '../../generated/prisma'
import { requireAuth, AuthRequest } from '../middleware/auth.js';

const router = Router();
const prisma = new PrismaClient();

router.get('/questions', requireAuth, async (_req, res) => {
  const list = await prisma.hRQuestion.findMany({ orderBy: { createdAt: 'desc' }, take: 50 });
  res.json(list);
});

router.post('/answer', requireAuth, async (req: AuthRequest, res) => {
  const { questionId, answerText } = req.body as { questionId: string; answerText?: string };
  const q = await prisma.hRQuestion.findUnique({ where: { id: questionId } });
  if (!q) return res.status(404).json({ error: 'Question not found' });
  const ans = await prisma.hrAnswer.create({ data: { userId: req.userId!, questionId, answerText: answerText || null } });
  res.json({ id: ans.id });
});

export default router;