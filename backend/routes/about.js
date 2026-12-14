import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

// GET About (Public)
router.get('/', async (req, res) => {
  try {
    const about = await prisma.about.findUnique({ where: { id: 'main' } });
    res.json(about);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch about data' });
  }
});

// PUT About (Admin)
router.put('/', authenticateToken, async (req, res) => {
  const { heading, biography, background, philosophy, resumeUrl, published } = req.body;
  try {
    const updated = await prisma.about.update({
      where: { id: 'main' },
      data: { heading, biography, background, philosophy, resumeUrl, published }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update about data' });
  }
});

export default router;