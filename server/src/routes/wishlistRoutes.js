import { Router } from 'express';
import Wishlist from '../models/Wishlist.js';
import { protect } from '../middleware/authMiddleware.js';
const router = Router(); router.use(protect);
router.get('/', async (req, res) => res.json({ wishlist: await Wishlist.findOne({ user: req.user._id }).populate('products') }));
router.post('/', async (req, res) => {
  const wishlist = await Wishlist.findOneAndUpdate({ user: req.user._id }, {}, { upsert: true, new: true });
  if (!wishlist.products.some(p => p.toString() === req.body.productId)) wishlist.products.push(req.body.productId);
  await wishlist.save(); await wishlist.populate('products'); res.json({ wishlist });
});
router.delete('/:productId', async (req, res) => {
  const wishlist = await Wishlist.findOne({ user: req.user._id });
  if (wishlist) { wishlist.products = wishlist.products.filter(p => p.toString() !== req.params.productId); await wishlist.save(); await wishlist.populate('products'); }
  res.json({ wishlist });
});
export default router;
