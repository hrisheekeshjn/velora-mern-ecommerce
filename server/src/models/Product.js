import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true }, description: { type: String, required: true },
  price: { type: Number, required: true, min: 0 }, compareAtPrice: { type: Number, default: 0 },
  images: [{ type: String }], category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  stock: { type: Number, default: 0, min: 0 }, variants: [{ name: String, options: [String] }],
  featured: { type: Boolean, default: false }, active: { type: Boolean, default: true }
}, { timestamps: true });
export default mongoose.model('Product', schema);
