import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

router.get('/', async (req, res) => {
  const items = await prisma.testimonial.findMany({ orderBy: { order: 'asc' } });
  res.json(items);
});

router.post('/', authenticateToken, async (req, res) => {
  try {
    const newItem = await prisma.testimonial.create({ data: req.body });
    res.json(newItem);
  } catch (error) { res.status(500).json({ error: 'Failed' }); }
});

router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const updated = await prisma.testimonial.update({ where: { id: req.params.id }, data: req.body });
    res.json(updated);
  } catch (error) { res.status(500).json({ error: 'Failed' }); }
});

router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    await prisma.testimonial.delete({ where: { id: req.params.id } });
    res.json({ message: 'Deleted' });
  } catch (error) { res.status(500).json({ error: 'Failed' }); }
});

export default router;