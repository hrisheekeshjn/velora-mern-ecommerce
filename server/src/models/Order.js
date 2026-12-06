import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{ product: mongoose.Schema.Types.ObjectId, name: String, image: String, price: Number, quantity: Number, variant: String }],
  addressSnapshot: { type: Object, required: true }, subtotal: Number, shipping: Number, total: Number,
  paymentMethod: { type: String, default: 'Mock payment' }, paymentStatus: { type: String, enum: ['Pending', 'Paid', 'Failed'], default: 'Paid' },
  status: { type: String, enum: ['Placed', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'], default: 'Placed' }
}, { timestamps: true });
export default mongoose.model('Order', schema);
