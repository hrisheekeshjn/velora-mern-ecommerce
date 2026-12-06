import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './models/User.js';
import Category from './models/Category.js';
import Product from './models/Product.js';
import Address from './models/Address.js';
import Order from './models/Order.js';
import Cart from './models/Cart.js';
import Wishlist from './models/Wishlist.js';

const mongoUri = process.env.MONGO_URI;
if (!mongoUri) {
  console.error('MONGO_URI is missing. Add it to server/.env before running npm run seed.');
  process.exit(1);
}

await mongoose.connect(mongoUri);
try {
  console.log('Connected to MongoDB. Preparing Velora showcase data...');
  const passwordHash = await bcrypt.hash('Customer123!', 12);
  const adminHash = await bcrypt.hash('Admin123!', 12);
  const accountSpecs = [
    { name: 'Velora Admin', email: 'admin@velora.demo', role: 'admin', password: adminHash },
    { name: 'Demo Customer', email: 'customer@velora.demo', role: 'customer', password: passwordHash },
    { name: 'Aarav Mehta', email: 'aarav@velora.demo', role: 'customer', password: passwordHash },
    { name: 'Mira Kapoor', email: 'mira@velora.demo', role: 'customer', password: passwordHash },
    { name: 'Kabir Shah', email: 'kabir@velora.demo', role: 'customer', password: passwordHash }
  ];
  const users = {};
  for (const spec of accountSpecs) {
    users[spec.email] = await User.findOneAndUpdate(
      { email: spec.email },
      { $set: { name: spec.name, role: spec.role, password: spec.password } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
  }
  const customer = users['customer@velora.demo'];

  const categorySpecs = [
    ['Audio', 'audio', 'Thoughtful sound for work, travel and downtime.'],
    ['Workspace', 'workspace', 'Objects that make everyday work feel considered.'],
    ['Lifestyle', 'lifestyle', 'Small upgrades for daily rituals.'],
    ['Accessories', 'accessories', 'Useful details, beautifully made.'],
    ['Home & Living', 'home-living', 'Warm, functional pieces for your space.'],
    ['Travel', 'travel', 'Companions for the journey ahead.']
  ];
  const categories = {};
  for (const [name, slug, description] of categorySpecs) {
    categories[slug] = await Category.findOneAndUpdate(
      { slug }, { $set: { name, description } }, { new: true, upsert: true, setDefaultsOnInsert: true }
    );
  }

  // Each record is deliberately ordinary catalogue content, with stock and pricing suitable for a demo store.
  const catalogue = [
    ['Aura Wireless Headphones','Immersive sound, adaptive noise control and all-day comfort.',5999,7999,38,'audio',true,'photo-1505740420928-5e560c06d30e'],
    ['Arc Bluetooth Speaker','Room-filling sound in a compact, considered form.',3299,3999,31,'audio',true,'photo-1608043152269-423dbba4e7e1'],
    ['Studio Monitor Earbuds','Clear everyday audio with a comfortable in-ear fit.',2199,2999,46,'audio',false,'photo-1590658268037-6bf12165a8df'],
    ['QuietComfort Travel Set','A compact audio companion for focused journeys.',4499,5499,19,'audio',false,'photo-1484704849700-f032a568e944'],
    ['Studio Desk Lamp','A sculptural desk light with warm, adjustable illumination.',2499,3199,24,'workspace',true,'photo-1507473885765-e6ed057f782c'],
    ['Walnut Monitor Stand','A clean, elevated setup with room for everyday essentials.',1899,2499,27,'workspace',true,'photo-1498050108023-c5249f4df085'],
    ['Everyday Notebook Set','Three thoughtfully finished notebooks for ideas and plans.',799,999,80,'workspace',false,'photo-1531346878377-a5be20888e57'],
    ['Mechanical Keyboard','A tactile, compact keyboard for a calmer desk setup.',4299,4999,15,'workspace',false,'photo-1587829741301-dc798b83add3'],
    ['Everyday Carry Bottle','Minimal insulated bottle designed for daily rituals.',1199,1599,62,'lifestyle',true,'photo-1602143407151-7111542de6e8'],
    ['Ceramic Coffee Set','A pair of understated ceramic cups for slow mornings.',1499,1899,34,'lifestyle',false,'photo-1514228742587-6b1558fcca3d'],
    ['Linen Throw','A soft, breathable layer for relaxed evenings.',2799,3499,21,'lifestyle',false,'photo-1600210492486-724fe5c67fb0'],
    ['Daily Wellness Journal','A guided journal for reflections, notes and routines.',649,899,55,'lifestyle',false,'photo-1544947950-fa07a98d237f'],
    ['Orbit Smart Watch','A refined companion for movement, focus and everyday life.',7499,8999,17,'accessories',true,'photo-1523275335684-37898b6baf30'],
    ['Minimal Leather Wallet','A slim everyday wallet with considered storage.',1799,2299,29,'accessories',false,'photo-1627123424574-724758594e93'],
    ['Everyday Sunglasses','A versatile frame designed for daily wear.',1999,2599,23,'accessories',false,'photo-1511499767150-a48a237f0083'],
    ['Canvas Utility Tote','A durable carry-all for errands, books and more.',999,1299,41,'accessories',false,'photo-1544816155-12df9643f363'],
    ['Cloud Lounge Chair','Comfort-first seating with a timeless silhouette.',12999,14999,9,'home-living',true,'photo-1503602642458-232111445657'],
    ['Soft Glow Table Light','Ambient lighting with a warm, gentle presence.',3199,3999,14,'home-living',false,'photo-1507473885765-e6ed057f782c'],
    ['Arc Wall Clock','A quiet, minimal clock for modern interiors.',1599,1999,18,'home-living',false,'photo-1563861826100-9cb868fdbe1c'],
    ['Textured Cushion Pair','A simple way to add softness and texture at home.',1299,1699,36,'home-living',false,'photo-1584100936595-c0654b55a2e2'],
    ['Weekender Duffle','A spacious carry bag for short trips and weekends.',3899,4599,16,'travel',true,'photo-1553062407-98eeb64c6a62'],
    ['Compact Travel Organizer','Keep cables and small essentials neatly together.',899,1199,48,'travel',false,'photo-1516387938699-a93567ec168e'],
    ['Insulated Travel Mug','A reliable mug for coffee on the move.',1099,1399,32,'travel',false,'photo-1517701604599-bb29b565090c'],
    ['Passport Sleeve','A neat travel essential for documents and cards.',699,899,44,'travel',false,'photo-1554224155-6726b3ff858f']
  ];
  const products = [];
  for (const [name, description, price, compareAtPrice, stock, categorySlug, featured, photo] of catalogue) {
    const product = await Product.findOneAndUpdate(
      { name },
      { $set: {
        description, price, compareAtPrice, stock, featured, active: true,
        category: categories[categorySlug]._id,
        images: [`https://images.unsplash.com/${photo}?auto=format&fit=crop&w=1000&q=85`],
        variants: []
      } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    products.push(product);
  }

  const productByName = Object.fromEntries(products.map(product => [product.name, product]));
  const address = await Address.findOneAndUpdate(
    { user: customer._id, label: 'Home' },
    { $set: {
      fullName: customer.name, phone: '9876543210', line1: 'A-24, Green Park', line2: 'Near Main Market',
      city: 'New Delhi', state: 'Delhi', postalCode: '110016', country: 'India', isDefault: true
    } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );

  // Replace only showcase orders belonging to the four seeded demo customers.
  const demoCustomerIds = Object.values(users).filter(user => user.role === 'customer').map(user => user._id);
  await Order.deleteMany({ user: { $in: demoCustomerIds } });
  await Cart.deleteMany({ user: { $in: demoCustomerIds } });
  await Wishlist.deleteMany({ user: { $in: demoCustomerIds } });

  const orderPlans = [
    { user: customer, status: 'Placed', daysAgo: 1, lines: [['Aura Wireless Headphones',1],['Everyday Carry Bottle',1]] },
    { user: users['aarav@velora.demo'], status: 'Confirmed', daysAgo: 3, lines: [['Studio Desk Lamp',1],['Everyday Notebook Set',2]] },
    { user: users['mira@velora.demo'], status: 'Shipped', daysAgo: 6, lines: [['Cloud Lounge Chair',1]] },
    { user: users['kabir@velora.demo'], status: 'Delivered', daysAgo: 12, lines: [['Orbit Smart Watch',1],['Minimal Leather Wallet',1]] },
    { user: customer, status: 'Delivered', daysAgo: 22, lines: [['Arc Bluetooth Speaker',1],['Ceramic Coffee Set',1]] },
    { user: users['aarav@velora.demo'], status: 'Cancelled', daysAgo: 28, lines: [['Weekender Duffle',1]] }
  ];
  for (const plan of orderPlans) {
    const items = plan.lines.map(([name, quantity]) => {
      const product = productByName[name];
      return { product: product._id, name: product.name, image: product.images[0], price: product.price, quantity, variant: '' };
    });
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = subtotal >= 2500 ? 0 : 99;
    const createdAt = new Date(Date.now() - plan.daysAgo * 24 * 60 * 60 * 1000);
    const order = new Order({
      user: plan.user._id, items,
      addressSnapshot: {
        fullName: plan.user.name, phone: '9876543210', line1: 'A-24, Green Park', line2: 'Near Main Market',
        city: 'New Delhi', state: 'Delhi', postalCode: '110016', country: 'India'
      },
      subtotal, shipping, total: subtotal + shipping,
      paymentMethod: 'Mock payment', paymentStatus: plan.status === 'Cancelled' ? 'Failed' : 'Paid', status: plan.status,
      createdAt, updatedAt: createdAt
    });
    await order.save();
  }

  const cartLines = [
    { product: productByName['Studio Monitor Earbuds']._id, quantity: 1, variant: '' },
    { product: productByName['Canvas Utility Tote']._id, quantity: 2, variant: '' }
  ];
  await Cart.create({ user: customer._id, items: cartLines });
  await Wishlist.create({ user: customer._id, products: [
    productByName['Cloud Lounge Chair']._id,
    productByName['Weekender Duffle']._id,
    productByName['Ceramic Coffee Set']._id,
    productByName['Mechanical Keyboard']._id
  ] });

  console.log('\nVELORA SHOWCASE DATA READY');
  console.log(`Products: ${products.length} | Categories: ${categorySpecs.length} | Demo orders: ${orderPlans.length}`);
  console.log('Admin: admin@velora.demo / Admin123!');
  console.log('Customer: customer@velora.demo / Customer123!');
  console.log('Extra customers (password for all: Customer123!): aarav@velora.demo, mira@velora.demo, kabir@velora.demo');
  console.log('The seed updates the named demo catalogue/accounts and replaces orders/cart/wishlist for demo customers only.');
} finally {
  await mongoose.disconnect();
}
