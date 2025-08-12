import { Router } from 'express';
import { PrismaClient } from '../../generated/prisma'
import { requireAuth, AuthRequest } from '../middleware/auth.js';

const router = Router();
const prisma = new PrismaClient();

router.get('/challenges', requireAuth, async (_req, res) => {
  const list = await prisma.technicalQuestion.findMany({ orderBy: { createdAt: 'desc' }, take: 20 });
  res.json(list);
});

function runLocalTests(code: string, language: string, testCases: any[]): { verdict: string; score: number; results: any[] } {
  // Placeholder: not executing untrusted code on server. Score 100 if code contains "return" and test count > 0
  const plausible = /return|print|console\.log/.test(code);
  const passed = plausible && testCases.length > 0;
  const verdict = passed ? 'ACCEPTED' : 'WRONG_ANSWER';
  const score = passed ? 100 : 0;
  const results = testCases.map((t, idx) => ({ index: idx, passed }));
  return { verdict, score, results };
}

router.post('/submit', requireAuth, async (req: AuthRequest, res) => {
  const { questionId, language, code } = req.body as { questionId: string; language: string; code: string };
  const q = await prisma.technicalQuestion.findUnique({ where: { id: questionId } });
  if (!q) return res.status(404).json({ error: 'Question not found' });
  const testCases = (q.testCases as any) || [];
  const { verdict, score, results } = runLocalTests(code, language, testCases);
  const sub = await prisma.technicalSubmission.create({ data: { userId: req.userId!, questionId, language, code, verdict: verdict as any, score, testResults: results as any } });
  res.json({ id: sub.id, verdict, score, results });
});

export default router;