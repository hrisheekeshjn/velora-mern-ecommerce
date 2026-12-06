import { Router } from 'express';
import Address from '../models/Address.js';
import { protect } from '../middleware/authMiddleware.js';
const router = Router(); router.use(protect);
router.get('/', async (req, res) => res.json({ addresses: await Address.find({ user: req.user._id }).sort({ isDefault: -1, createdAt: -1 }) }));
router.post('/', async (req, res) => res.status(201).json({ address: await Address.create({ ...req.body, user: req.user._id }) }));
router.put('/:id', async (req, res) => res.json({ address: await Address.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, req.body, { new: true }) }));
router.delete('/:id', async (req, res) => { await Address.findOneAndDelete({ _id: req.params.id, user: req.user._id }); res.json({ message: 'Address removed' }); });
export default router;
