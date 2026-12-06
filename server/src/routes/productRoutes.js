import { Router } from 'express';
import Product from '../models/Product.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';
const router = Router();
router.get('/', async (req, res) => {
  const { search, category, sort, featured } = req.query;
  const filter = { active: true };
  if (search) filter.$or = [{ name: { $regex: search, $options: 'i' } }, { description: { $regex: search, $options: 'i' } }];
  if (category) filter.category = category;
  if (featured === 'true') filter.featured = true;
  const sortMap = { price_asc: { price: 1 }, price_desc: { price: -1 }, newest: { createdAt: -1 } };
  const products = await Product.find(filter).populate('category').sort(sortMap[sort] || { featured: -1, createdAt: -1 });
  res.json({ products });
});
router.get('/:id', async (req, res) => {
  const product = await Product.findById(req.params.id).populate('category');
  if (!product || !product.active) return res.status(404).json({ message: 'Product not found' });
  res.json({ product });
});
router.post('/', protect, adminOnly, async (req, res) => res.status(201).json({ product: await Product.create(req.body) }));
router.patch('/:id', protect, adminOnly, async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate('category');
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json({ product });
});
router.delete('/:id', protect, adminOnly, async (req, res) => {
  await Product.findByIdAndUpdate(req.params.id, { active: false });
  res.json({ message: 'Product archived' });
});
export default router;
