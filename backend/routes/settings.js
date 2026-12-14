import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

// GET Settings (Public)
router.get('/', async (req, res) => {
  try {
    const settings = await prisma.settings.findUnique({ where: { id: 'main' } });
    res.json(settings);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

// PUT Settings (Admin)
router.put('/', authenticateToken, async (req, res) => {
  const { siteTitle, description, copyright, whatsapp, defaultCurrency } = req.body;
  
  try {
    const updated = await prisma.settings.update({
      where: { id: 'main' },
      data: { 
        siteTitle: siteTitle || '', 
        description: description || '', 
        copyright: copyright || '', 
        whatsapp: whatsapp || '', 
        defaultCurrency: defaultCurrency || 'NGN' 
      }
    });
    res.json(updated);
  } catch (error) {
    console.error("SETTINGS UPDATE ERROR:", error); // <-- This prints to your backend terminal
    res.status(500).json({ error: 'Failed to update settings' });
  }
});

export default router;