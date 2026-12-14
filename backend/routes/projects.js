import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

// GET All Projects (Public - with category details)
router.get('/', async (req, res) => {
  try {
    const projects = await prisma.project.findMany({
      include: { category: true }, // Include the category name
      orderBy: { order: 'asc' }
    });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch projects' });
  }
});

// GET Single Project by Slug (Public)
router.get('/:slug', async (req, res) => {
  try {
    const project = await prisma.project.findUnique({
      where: { slug: req.params.slug },
      include: { category: true }
    });
    if (!project) return res.status(404).json({ error: 'Project not found' });
    res.json(project);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch project' });
  }
});

// POST New Project (Admin)
router.post('/', authenticateToken, async (req, res) => {
  const data = req.body;
  try {
    const newProject = await prisma.project.create({
      data: {
        title: data.title,
        slug: data.slug,
        shortDescription: data.shortDescription,
        description: data.description,
        cover: data.cover,
        gallery: data.gallery || [],
        date: data.date ? new Date(data.date) : null,
        tools: data.tools,
        type: data.type,
        liveUrl: data.liveUrl,
        projectDocument: data.projectDocument,
        featured: data.featured,
        status: data.status,
        order: data.order,
        acqEnabled: data.acquisition?.enabled || false,
        acqStatus: data.acquisition?.status || 'regular',
        priceNGN: data.acquisition?.priceNGN,
        priceUSD: data.acquisition?.priceUSD,
        acqDescription: data.acquisition?.description,
        acqCustomisable: data.acquisition?.customisable || false,
        categoryId: data.categoryId || null
      }
    });
    res.json(newProject);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create project' });
  }
});

// PUT Update Project (Admin)
router.put('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const data = req.body;
  try {
    const updated = await prisma.project.update({
      where: { id },
      data: {
        title: data.title,
        slug: data.slug,
        shortDescription: data.shortDescription,
        description: data.description,
        cover: data.cover,
        gallery: data.gallery || [],
        date: data.date ? new Date(data.date) : null,
        tools: data.tools,
        type: data.type,
        liveUrl: data.liveUrl,
        projectDocument: data.projectDocument,
        featured: data.featured,
        status: data.status,
        order: data.order,
        acqEnabled: data.acquisition?.enabled || false,
        acqStatus: data.acquisition?.status || 'regular',
        priceNGN: data.acquisition?.priceNGN,
        priceUSD: data.acquisition?.priceUSD,
        acqDescription: data.acquisition?.description,
        acqCustomisable: data.acquisition?.customisable || false,
        categoryId: data.categoryId || null
      }
    });
    res.json(updated);
  } catch (error) {
    console.error("PRISMA ERROR:", error);
    res.status(500).json({ error: 'Failed to update project' });
  }
});

// DELETE Project (Admin)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    await prisma.project.delete({ where: { id: req.params.id } });
    res.json({ message: 'Project deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete project' });
  }
});

export default router;