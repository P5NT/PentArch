import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

router.get('/', async (req, res) => {
  const contacts = await prisma.contact.findMany({ orderBy: { order: 'asc' } });
  res.json(contacts);
});

router.post('/', authenticateToken, async (req, res) => {
  try {
    const newContact = await prisma.contact.create({ data: req.body });
    res.json(newContact);
  } catch (error) { res.status(500).json({ error: 'Failed' }); }
});

router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const updated = await prisma.contact.update({ where: { id: req.params.id }, data: req.body });
    res.json(updated);
  } catch (error) { res.status(500).json({ error: 'Failed' }); }
});

router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    await prisma.contact.delete({ where: { id: req.params.id } });
    res.json({ message: 'Deleted' });
  } catch (error) { res.status(500).json({ error: 'Failed' }); }
});

export default router;