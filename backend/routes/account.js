import express from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

// PUT Update Admin Credentials
router.put('/', authenticateToken, async (req, res) => {
  const { currentPassword, newUsername, newPassword } = req.body;
  const userId = req.user.id;

  if (!currentPassword) {
    return res.status(400).json({ error: 'Current password is required.' });
  }

  try {
    // 1. Find current admin
    const admin = await prisma.admin.findUnique({ where: { id: userId } });
    if (!admin) return res.status(404).json({ error: 'Admin not found.' });

    // 2. Verify current password
    const valid = await bcrypt.compare(currentPassword, admin.password);
    if (!valid) return res.status(401).json({ error: 'Current password is incorrect.' });

    // 3. Prepare update data
    const updateData = {};
    
    if (newUsername && newUsername.trim() !== '' && newUsername.trim() !== admin.username) {
      // Check if username is already taken
      const existing = await prisma.admin.findUnique({ where: { username: newUsername.trim() } });
      if (existing) return res.status(400).json({ error: 'Username already in use.' });
      updateData.username = newUsername.trim();
    }

    if (newPassword && newPassword.trim() !== '') {
      if (newPassword.length < 6) {
        return res.status(400).json({ error: 'New password must be at least 6 characters.' });
      }
      updateData.password = await bcrypt.hash(newPassword, 10);
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ error: 'No changes provided.' });
    }

    const updated = await prisma.admin.update({
      where: { id: userId },
      data: updateData
    });

    res.json({ message: 'Credentials updated successfully.', username: updated.username });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update credentials.' });
  }
});

export default router;