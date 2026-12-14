import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

router.get('/', async (req, res) => {
  const services = await prisma.service.findMany({ orderBy: { order: 'asc' } });
  res.json(services);
});

router.post('/', authenticateToken, async (req, res) => {
  try {
    const newSvc = await prisma.service.create({ data: req.body });
    res.json(newSvc);
  } catch (error) { res.status(500).json({ error: 'Failed' }); }
});

router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const updated = await prisma.service.update({ where: { id: req.params.id }, data: req.body });
    res.json(updated);
  } catch (error) { res.status(500).json({ error: 'Failed' }); }
});

router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    await prisma.service.delete({ where: { id: req.params.id } });
    res.json({ message: 'Deleted' });
  } catch (error) { res.status(500).json({ error: 'Failed' }); }
});

export default router;