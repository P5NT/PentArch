import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

// GET Profile (Public - anyone can view)
router.get('/', async (req, res) => {
  try {
    const profile = await prisma.profile.findUnique({ where: { id: 'main' } });
    res.json(profile);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// PUT Profile (Admin Only - requires token)
router.put('/', authenticateToken, async (req, res) => {
  const { name, identity, title, tagline, description, photo, specialisations } = req.body;
  
  try {
    const updatedProfile = await prisma.profile.update({
      where: { id: 'main' },
      data: {
        name, identity, title, tagline, description, photo, specialisations
      }
    });
    res.json(updatedProfile);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

export default router;