import mongoose from 'mongoose';
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/velora')
  .then(() => console.log('MongoDB connected'))
  .catch((err) => { console.error('MongoDB connection failed:', err.message); process.exit(1); });
