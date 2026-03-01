// MechParts - Express.js Backend Server
// MongoDB Integration - Clean Version

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

// Load environment variables
dotenv.config();

const app = express();

// ==================== MIDDLEWARE ====================
// CORS Configuration for mobile access
const corsOptions = {
  origin: '*', // Allow all origins for mobile access
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: false
};

app.use(cors(corsOptions));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(express.static(__dirname));

// Additional CORS headers for mobile browsers
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

// ==================== MONGODB CONNECTION ====================
const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/mechparts';

mongoose.connect(mongoURI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => {
  console.log('✅ MongoDB connected successfully');
})
.catch(err => {
  console.error('❌ MongoDB connection error:', err.message);
  process.exit(1);
});

// ==================== SCHEMAS ====================

// User Schema
const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  userType: {
    type: String,
    enum: ['owner', 'customer'],
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  phone: {
    type: String,
    required: true
  },
  address: {
    type: String,
    required: true
  },
  createdDate: {
    type: Date,
    default: Date.now
  }
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch(error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Product Schema
const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  description: {
    type: String,
    default: ''
  },
  stock: {
    type: Number,
    required: true,
    default: 0
  },
  image: {
    type: String,
    default: null
  },
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdDate: {
    type: Date,
    default: Date.now
  }
});

// Order Schema
const orderSchema = new mongoose.Schema({
  orderId: {
    type: String,
    unique: true,
    required: true
  },
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  customerName: {
    type: String,
    required: true
  },
  items: [{
    productId: mongoose.Schema.Types.ObjectId,
    productName: String,
    quantity: Number,
    price: Number
  }],
  totalAmount: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'completed', 'cancelled'],
    default: 'pending'
  },
  date: {
    type: Date,
    default: Date.now
  },
  notes: {
    type: String,
    default: ''
  }
});

// Create Models
const User = mongoose.model('User', userSchema);
const Product = mongoose.model('Product', productSchema);
const Order = mongoose.model('Order', orderSchema);

// ==================== AUTHENTICATION MIDDLEWARE ====================
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ success: false, message: 'No token provided' });
  }

  jwt.verify(token, process.env.JWT_SECRET || 'your_secret_key_change_in_production', (err, user) => {
    if (err) {
      return res.status(403).json({ success: false, message: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

// ==================== DEBUG ROUTES ====================
// Test endpoint for mobile connectivity
app.get('/api/test', (req, res) => {
  res.json({
    success: true,
    message: 'Server is accessible from mobile!',
    timestamp: new Date().toISOString(),
    clientIP: req.ip || req.connection.remoteAddress,
    headers: {
      origin: req.headers.origin,
      userAgent: req.headers['user-agent']
    }
  });
});

// ==================== AUTH ROUTES ====================

// Register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, password, userType, email, phone } = req.body;

    // Validation
    if (!username || !password || !userType || !email || !phone) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    // Check if user exists
    const existingUser = await User.findOne({ $or: [{ username }, { email }] });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Username or email already exists' });
    }

    // Create user
    const user = new User({
      username,
      password,
      userType,
      email,
      phone
    });

    await user.save();

    // Generate token
    const token = jwt.sign(
      { id: user._id, username: user.username, userType: user.userType },
      process.env.JWT_SECRET || 'your_secret_key_change_in_production',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        username: user.username,
        userType: user.userType,
        email: user.email,
        phone: user.phone
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Username and password required' });
    }

    // Find user
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Compare password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Generate token
    const token = jwt.sign(
      { id: user._id, username: user.username, userType: user.userType },
      process.env.JWT_SECRET || 'your_secret_key_change_in_production',
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        username: user.username,
        userType: user.userType,
        email: user.email,
        phone: user.phone
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ==================== PRODUCT ROUTES ====================

// Get all products
app.get('/api/products', async (req, res) => {
  try {
    const products = await Product.find().populate('ownerId', 'username');
    res.json({ success: true, products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Add product (Owner only)
app.post('/api/products', authenticateToken, async (req, res) => {
  try {
    if (req.user.userType !== 'owner') {
      return res.status(403).json({ success: false, message: 'Only owners can add products' });
    }

    const { name, price, description, stock, image, imageData } = req.body;

    if (!name || !price || (stock === undefined || stock === null)) {
      return res.status(400).json({ success: false, message: 'Name, price, and stock are required' });
    }

    let imageToStore = null;

    // If client sent imageData (base64) and image (hash), verify and save file
    if (imageData && image) {
      const prefix = 'data:image/jpeg;base64,';
      if (!imageData.startsWith(prefix)) {
        return res.status(400).json({ success: false, message: 'Only JPEG base64 data is allowed' });
      }

      // Decode base64
      const base64 = imageData.slice(prefix.length);
      const buffer = Buffer.from(base64, 'base64');

      // Compute sha256 and compare to provided hash
      const computedHash = crypto.createHash('sha256').update(buffer).digest('hex');
      if (computedHash !== image) {
        return res.status(400).json({ success: false, message: 'Image hash mismatch' });
      }

      // Ensure uploads directory
      const uploadsDir = path.join(__dirname, 'uploads');
      if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

      const filePath = path.join(uploadsDir, `${image}.jpg`);
      fs.writeFileSync(filePath, buffer);

      // store only the hash in DB (per request); images served from /images/:hash
      imageToStore = image;
    } else if (image) {
      // If image provided but no imageData, accept image as-is (backwards compatibility)
      imageToStore = image;
    }

    const product = new Product({
      name,
      price,
      description,
      stock,
      image: imageToStore,
      ownerId: req.user.id
    });

    await product.save();

    res.status(201).json({
      success: true,
      message: 'Product added successfully',
      product
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Serve image files by hash (saved as uploads/<hash>.jpg)
app.get('/images/:hash', (req, res) => {
  try {
    const hash = req.params.hash;
    // Allow hash lengths of 64-65 characters (SHA256) - some databases may add extra character
    if (!/^[a-f0-9]{64,65}$/i.test(hash)) {
      return res.status(400).send('Invalid image hash');
    }

    const filePath = path.join(__dirname, 'uploads', `${hash}.jpg`);
    if (!fs.existsSync(filePath)) {
      return res.status(404).send('Image not found');
    }

    res.setHeader('Content-Type', 'image/jpeg');
    fs.createReadStream(filePath).pipe(res);
  } catch (err) {
    res.status(500).send('Server error');
  }
});

// Update product (Owner only)
app.put('/api/products/:id', authenticateToken, async (req, res) => {
  try {
    if (req.user.userType !== 'owner') {
      return res.status(403).json({ success: false, message: 'Only owners can update products' });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    if (product.ownerId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    const { name, price, description, stock } = req.body;
    
    if (name) product.name = name;
    if (price) product.price = price;
    if (description) product.description = description;
    if (stock !== undefined) product.stock = stock;

    await product.save();

    res.json({
      success: true,
      message: 'Product updated successfully',
      product
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Delete product (Owner only)
app.delete('/api/products/:id', authenticateToken, async (req, res) => {
  try {
    if (req.user.userType !== 'owner') {
      return res.status(403).json({ success: false, message: 'Only owners can delete products' });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    if (product.ownerId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    await Product.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ==================== ORDER ROUTES ====================

// Create order (Customer only)
app.post('/api/orders', authenticateToken, async (req, res) => {
  try {
    if (req.user.userType !== 'customer') {
      return res.status(403).json({ success: false, message: 'Only customers can place orders' });
    }

    const { items, totalAmount } = req.body;
    const user = await User.findById(req.user.id);

    const orderId = 'ORD' + Date.now().toString().slice(-6);

    const order = new Order({
      orderId,
      customerId: req.user.id,
      customerName: user.username,
      items,
      totalAmount,
      status: 'pending'
    });

    await order.save();

    // Update product stock
    for (let item of items) {
      await Product.findByIdAndUpdate(
        item.productId,
        { $inc: { stock: -item.quantity } }
      );
    }

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      order
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get all orders (Owner only)
app.get('/api/orders', authenticateToken, async (req, res) => {
  try {
    if (req.user.userType !== 'owner') {
      return res.status(403).json({ success: false, message: 'Only owners can view all orders' });
    }

    const orders = await Order.find().populate('customerId', 'username email phone');
    res.json({ success: true, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get customer orders
app.get('/api/orders/customer/:customerId', authenticateToken, async (req, res) => {
  try {
    if (req.user.id !== req.params.customerId && req.user.userType !== 'owner') {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    const orders = await Order.find({ customerId: req.params.customerId });
    res.json({ success: true, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update order status (Owner only)
app.put('/api/orders/:id', authenticateToken, async (req, res) => {
  try {
    if (req.user.userType !== 'owner') {
      return res.status(403).json({ success: false, message: 'Only owners can update orders' });
    }

    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    res.json({
      success: true,
      message: 'Order status updated successfully',
      order
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Delete order (Owner only)
app.delete('/api/orders/:id', authenticateToken, async (req, res) => {
  try {
    if (req.user.userType !== 'owner') {
      return res.status(403).json({ success: false, message: 'Only owners can delete orders' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    await Order.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Order deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ==================== USER ROUTES ====================

// Get all customers (Owner only)
app.get('/api/users', authenticateToken, async (req, res) => {
  try {
    if (req.user.userType !== 'owner') {
      return res.status(403).json({ success: false, message: 'Only owners can view users' });
    }

    const users = await User.find({ userType: 'customer' }).select('-password');
    res.json({ success: true, users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Delete user (Owner only)
app.delete('/api/users/:id', authenticateToken, async (req, res) => {
  try {
    if (req.user.userType !== 'owner') {
      return res.status(403).json({ success: false, message: 'Only owners can delete users' });
    }

    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ==================== ERROR HANDLING ====================
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

// ==================== START SERVER ====================
const PORT = process.env.PORT || 5000;
const HOST = '0.0.0.0'; // Listen on all network interfaces

app.listen(PORT, HOST, () => {
  console.log(`\n🚀 Server running on port ${PORT}`);
  console.log(`📍 Local API: http://localhost:${PORT}/api`);
  console.log(`📍 Network API: http://192.168.0.135:${PORT}/api`);
  console.log(`🌐 Local Frontend: http://localhost:${PORT}/index.html`);
  console.log(`🌐 Network Frontend: http://192.168.0.135:${PORT}/index.html`);
  console.log(`\n✅ Ready to accept requests from all devices!\n`);
});

module.exports = app;
