import { Router } from 'express';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import { protect } from '../middleware/authMiddleware.js';
const router = Router(); router.use(protect);
router.get('/', async (req, res) => {
  let cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });
  res.json({ cart });
});
router.post('/items', async (req, res) => {
  const { productId, quantity = 1, variant = '' } = req.body;
  const product = await Product.findById(productId);
  if (!product || product.stock < quantity) return res.status(400).json({ message: 'Product unavailable or insufficient stock' });
  const cart = await Cart.findOneAndUpdate({ user: req.user._id }, {}, { upsert: true, new: true });
  const item = cart.items.find(i => i.product.toString() === productId && i.variant === variant);
  if (item) item.quantity = Math.min(item.quantity + Number(quantity), product.stock);
  else cart.items.push({ product: productId, quantity: Number(quantity), variant });
  await cart.save(); await cart.populate('items.product'); res.json({ cart });
});
router.patch('/items/:productId', async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  const item = cart?.items.find(i => i.product.toString() === req.params.productId);
  const product = await Product.findById(req.params.productId);
  if (!item || !product) return res.status(404).json({ message: 'Cart item not found' });
  item.quantity = Math.max(1, Math.min(Number(req.body.quantity), product.stock));
  await cart.save(); await cart.populate('items.product'); res.json({ cart });
});
router.delete('/items/:productId', async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (cart) { cart.items = cart.items.filter(i => i.product.toString() !== req.params.productId); await cart.save(); }
  await cart?.populate('items.product'); res.json({ cart });
});
export default router;
