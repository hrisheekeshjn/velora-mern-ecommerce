import { Router } from 'express';
import Category from '../models/Category.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';
const router = Router();
router.get('/', async (_req, res) => res.json({ categories: await Category.find().sort('name') }));
router.post('/', protect, adminOnly, async (req, res) => {
  const slug = req.body.slug || req.body.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');
  res.status(201).json({ category: await Category.create({ ...req.body, slug }) });
});
router.patch('/:id', protect, adminOnly, async (req, res) => res.json({ category: await Category.findByIdAndUpdate(req.params.id, req.body, { new: true }) }));
router.delete('/:id', protect, adminOnly, async (req, res) => { await Category.findByIdAndDelete(req.params.id); res.json({ message: 'Category deleted' }); });
export default router;
