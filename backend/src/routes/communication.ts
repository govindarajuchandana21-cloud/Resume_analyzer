import { Router } from 'express';
import { PrismaClient } from '../../generated/prisma'
import { requireAuth, AuthRequest } from '../middleware/auth.js';

const router = Router();
const prisma = new PrismaClient();

router.post('/save', requireAuth, async (req: AuthRequest, res) => {
  const { mode, questionPrompt, mediaUrl, transcript, sentiment, paceWpm, vocabularyScore, feedback, durationSec } = req.body as any;
  const record = await prisma.communicationPractice.create({
    data: {
      userId: req.userId!,
      mode,
      questionPrompt: questionPrompt || null,
      mediaUrl: mediaUrl || null,
      transcript: transcript || null,
      sentiment: sentiment ?? null,
      paceWpm: paceWpm ?? null,
      vocabularyScore: vocabularyScore ?? null,
      feedback: feedback || null,
      durationSec: durationSec ?? null
    }
  });
  res.json({ id: record.id });
});

router.get('/history', requireAuth, async (req: AuthRequest, res) => {
  const list = await prisma.communicationPractice.findMany({ where: { userId: req.userId! }, orderBy: { createdAt: 'desc' }, take: 20 });
  res.json(list);
});

export default router;