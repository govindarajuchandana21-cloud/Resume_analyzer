import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';
import { PrismaClient } from '../../generated/prisma'
import { requireAuth, AuthRequest } from '../middleware/auth.js';

const router = Router();
const prisma = new PrismaClient();

const uploadDir = process.env.UPLOAD_DIR || 'uploads';
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  }
});
const upload = multer({ storage });

async function extractTextFromFile(filePath: string): Promise<string> {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.pdf') {
    const data = await pdfParse(fs.readFileSync(filePath));
    return data.text || '';
  }
  if (ext === '.docx' || ext === '.doc') {
    const result = await mammoth.extractRawText({ path: filePath });
    return result.value || '';
  }
  return '';
}

function computeAtsScore(text: string, jobDescription?: string) {
  const lower = text.toLowerCase();
  const jd = (jobDescription || '').toLowerCase();
  const keywords = Array.from(new Set(jd.split(/[^a-zA-Z]+/).filter(Boolean)));
  const present = keywords.filter(k => lower.includes(k));
  const keywordScore = keywords.length ? Math.round((present.length / keywords.length) * 60) : 30;
  const lengthScore = Math.max(0, Math.min(20, Math.round((text.length / 4000) * 20)));
  const structureScore = 20; // placeholder
  const score = Math.min(100, keywordScore + lengthScore + structureScore);
  const suggestions: string[] = [];
  if (keywords.length && present.length < Math.ceil(keywords.length * 0.7)) suggestions.push('Add missing role-specific keywords from the job description.');
  if (text.length < 1500) suggestions.push('Expand your resume with more quantifiable achievements.');
  if (!/education|experience|skills/i.test(text)) suggestions.push('Ensure sections for Education, Experience, and Skills are clearly labeled.');
  return { score, suggestions, keywordsMatched: present };
}

router.post('/analyze', requireAuth, upload.single('file'), async (req: AuthRequest, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'File required' });
    const { jobTitle, jobDescription } = req.body as { jobTitle?: string; jobDescription?: string };
    const text = await extractTextFromFile(req.file.path);
    const { score, suggestions, keywordsMatched } = computeAtsScore(text, jobDescription);
    const record = await prisma.resumeAnalysis.create({
      data: {
        userId: req.userId!,
        originalFileName: req.file.originalname,
        storagePath: req.file.path,
        textContent: text.slice(0, 100000),
        jobTitle: jobTitle || null,
        jobDescription: jobDescription || null,
        atsScore: score,
        suggestions: suggestions as unknown as any,
        keywordsMatched: keywordsMatched as unknown as any
      }
    });
    res.json({ id: record.id, score, suggestions, keywordsMatched });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to analyze resume' });
  }
});

router.get('/history', requireAuth, async (req: AuthRequest, res) => {
  const list = await prisma.resumeAnalysis.findMany({ where: { userId: req.userId! }, orderBy: { createdAt: 'desc' }, take: 20 });
  res.json(list.map(r => ({ id: r.id, createdAt: r.createdAt, atsScore: r.atsScore, jobTitle: r.jobTitle })));
});

export default router;