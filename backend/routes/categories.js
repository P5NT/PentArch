import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

// GET All Categories (Public)
router.get('/', async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { order: 'asc' }
    });
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// POST New Category (Admin)
router.post('/', authenticateToken, async (req, res) => {
  const { name, active, order } = req.body;
  try {
    const newCat = await prisma.category.create({
      data: { name, active, order }
    });
    res.json(newCat);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create category' });
  }
});

// PUT Update Category (Admin)
router.put('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { name, active, order } = req.body;
  try {
    const updated = await prisma.category.update({
      where: { id },
      data: { name, active, order }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update category' });
  }
});

// DELETE Category (Admin)
router.delete('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    // Check if category has projects attached
    const projectsCount = await prisma.project.count({ where: { categoryId: id } });
    if (projectsCount > 0) {
      return res.status(400).json({ error: 'Cannot delete category with existing projects.' });
    }

    await prisma.category.delete({ where: { id } });
    res.json({ message: 'Category deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete category' });
  }
});

export default router;