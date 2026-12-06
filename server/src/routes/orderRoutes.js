import { Router } from 'express';
import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Address from '../models/Address.js';
import Product from '../models/Product.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';
const router = Router(); router.use(protect);
router.post('/', async (req, res) => {
  const address = await Address.findOne({ _id: req.body.addressId, user: req.user._id });
  if (!address) return res.status(400).json({ message: 'Choose a valid delivery address' });
  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  if (!cart?.items.length) return res.status(400).json({ message: 'Your cart is empty' });
  for (const item of cart.items) if (!item.product || item.product.stock < item.quantity) return res.status(400).json({ message: `Insufficient stock for ${item.product?.name || 'an item'}` });
  const items = cart.items.map(i => ({ product: i.product._id, name: i.product.name, image: i.product.images[0] || '', price: i.product.price, quantity: i.quantity, variant: i.variant }));
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0), shipping = subtotal >= 2500 ? 0 : 99;
  const order = await Order.create({ user: req.user._id, items, addressSnapshot: address.toObject(), subtotal, shipping, total: subtotal + shipping, paymentStatus: 'Paid', paymentMethod: 'Mock payment' });
  for (const item of cart.items) await Product.findByIdAndUpdate(item.product._id, { $inc: { stock: -item.quantity } });
  cart.items = []; await cart.save();
  res.status(201).json({ order });
});
router.get('/my', async (req, res) => res.json({ orders: await Order.find({ user: req.user._id }).sort({ createdAt: -1 }) }));
router.get('/admin/all', adminOnly, async (_req, res) => res.json({ orders: await Order.find().populate('user', 'name email').sort({ createdAt: -1 }) }));
router.get('/:id', async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) return res.status(404).json({ message: 'Order not found' });
  if (req.user.role !== 'admin' && order.user._id.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Not allowed' });
  res.json({ order });
});
router.patch('/:id/status', adminOnly, async (req, res) => {
  const allowed = ['Placed', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
  if (!allowed.includes(req.body.status)) return res.status(400).json({ message: 'Invalid status' });
  const order = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
  if (!order) return res.status(404).json({ message: 'Order not found' });
  res.json({ order });
});
export default router;
