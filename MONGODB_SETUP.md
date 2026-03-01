# MechParts - MongoDB Backend Setup Guide

## 📋 Overview

This guide will help you set up the MechParts application with MongoDB as the backend database and Node.js/Express as the server.

---

## 🔧 Prerequisites

Before starting, ensure you have installed:

1. **Node.js** (v14 or higher)
   - Download from: https://nodejs.org/
   - Verify installation: `node --version` and `npm --version`

2. **MongoDB** (Choose one option)
   - **Option A**: Local MongoDB installation
   - **Option B**: MongoDB Atlas (Cloud - Recommended)

3. **Git** (Optional, for version control)
   - Download from: https://git-scm.com/

---

## 📦 Installation Steps

### Step 1: Install Dependencies

Navigate to your project directory and install required packages:

```bash
cd c:\Users\ayush\OneDrive\Desktop\krishil
npm install
```

This will install:
- `express` - Web framework
- `mongoose` - MongoDB ODM
- `cors` - Cross-origin requests
- `dotenv` - Environment variables
- `bcryptjs` - Password hashing
- `jsonwebtoken` - JWT authentication
- `multer` - File uploads

---

## 🗄️ MongoDB Setup

### Option A: Local MongoDB Installation

#### Windows:

1. **Download MongoDB Community Edition**
   - Visit: https://www.mongodb.com/try/download/community
   - Select Windows and download the MSI installer

2. **Install MongoDB**
   - Run the installer
   - Choose "Install MongoDB as a Service"
   - Default installation path: `C:\Program Files\MongoDB\Server\7.0`

3. **Start MongoDB Service**
   ```bash
   # MongoDB should start automatically
   # Or manually start it:
   net start MongoDB
   ```

4. **Verify Installation**
   ```bash
   mongosh
   # You should see the MongoDB shell prompt
   ```

#### macOS:

```bash
# Using Homebrew
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

#### Linux (Ubuntu):

```bash
# Add MongoDB repository
wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

# Install MongoDB
sudo apt-get update
sudo apt-get install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
```

---

### Option B: MongoDB Atlas (Cloud - Recommended for Production)

#### Step 1: Create MongoDB Atlas Account

1. Go to: https://www.mongodb.com/cloud/atlas
2. Click "Try Free"
3. Sign up with email or Google account
4. Verify your email

#### Step 2: Create a Cluster

1. Click "Create a Deployment"
2. Choose "Free" tier
3. Select your preferred region (closest to you)
4. Click "Create Deployment"
5. Wait for cluster to be created (5-10 minutes)

#### Step 3: Create Database User

1. Go to "Database Access"
2. Click "Add New Database User"
3. Enter username and password
4. Click "Add User"

#### Step 4: Get Connection String

1. Go to "Clusters"
2. Click "Connect"
3. Choose "Drivers"
4. Copy the connection string
5. Replace `<password>` with your database user password

Example:
```
mongodb+srv://username:password@cluster.mongodb.net/mechparts?retryWrites=true&w=majority
```

#### Step 5: Whitelist IP Address

1. Go to "Network Access"
2. Click "Add IP Address"
3. Choose "Allow Access from Anywhere" (for development)
4. Click "Confirm"

---

## 🔐 Environment Configuration

### Step 1: Create .env File

Create a file named `.env` in your project root:

```bash
# Copy from .env.example
cp .env.example .env
```

### Step 2: Configure Environment Variables

Edit `.env` file with your settings:

#### For Local MongoDB:
```
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/mechparts
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
CORS_ORIGIN=http://localhost:3000
```

#### For MongoDB Atlas:
```
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/mechparts?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
CORS_ORIGIN=http://localhost:3000
```

---

## 🚀 Running the Application

### Step 1: Start the Backend Server

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

You should see:
```
Server running on port 5000
MongoDB connected successfully
```

### Step 2: Update Frontend Configuration

In `script-mongodb.js`, verify the API URL:

```javascript
const API_URL = 'http://localhost:5000/api';
```

### Step 3: Open the Application

1. Open `index-mongodb.html` in your browser
2. Or use a local server:
   ```bash
   # Python 3
   python -m http.server 8000
   
   # Then open: http://localhost:8000/index-mongodb.html
   ```

---

## 📊 Database Schema

### Users Collection

```javascript
{
  _id: ObjectId,
  username: String (unique),
  password: String (hashed),
  userType: String ("owner" or "customer"),
  email: String (unique),
  phone: String,
  createdDate: Date
}
```

### Products Collection

```javascript
{
  _id: ObjectId,
  name: String,
  price: Number,
  description: String,
  stock: Number,
  image: String (base64),
  ownerId: ObjectId (reference to User),
  createdDate: Date
}
```

### Orders Collection

```javascript
{
  _id: ObjectId,
  orderId: String (unique),
  customerId: ObjectId (reference to User),
  customerName: String,
  items: [
    {
      productId: ObjectId,
      productName: String,
      quantity: Number,
      price: Number
    }
  ],
  totalAmount: Number,
  status: String ("pending", "confirmed", "completed", "cancelled"),
  date: Date,
  notes: String
}
```

---

## 🔌 API Endpoints

### Authentication

```
POST /api/auth/register
POST /api/auth/login
```

### Products

```
GET    /api/products
GET    /api/products/:id
POST   /api/products (Owner only)
PUT    /api/products/:id (Owner only)
DELETE /api/products/:id (Owner only)
```

### Orders

```
GET    /api/orders (Owner only)
GET    /api/orders/customer/:customerId
POST   /api/orders (Customer only)
PUT    /api/orders/:id (Owner only)
```

### Users

```
GET    /api/users (Owner only)
DELETE /api/users/:id (Owner only)
```

---

## 🧪 Testing the API

### Using Postman or cURL

#### 1. Register a User

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "owner",
    "password": "owner123",
    "userType": "owner",
    "email": "owner@example.com",
    "phone": "9876543210"
  }'
```

#### 2. Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "owner",
    "password": "owner123"
  }'
```

Response:
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "username": "owner",
    "userType": "owner",
    "email": "owner@example.com",
    "phone": "9876543210"
  }
}
```

#### 3. Add a Product

```bash
curl -X POST http://localhost:5000/api/products \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Bearing 6205",
    "price": 500,
    "description": "Deep groove ball bearing",
    "stock": 50
  }'
```

---

## 🐛 Troubleshooting

### Issue: MongoDB Connection Error

**Error**: `MongooseError: Cannot connect to MongoDB`

**Solutions**:
1. Check if MongoDB is running
2. Verify connection string in `.env`
3. Check MongoDB credentials (for Atlas)
4. Ensure IP is whitelisted (for Atlas)

### Issue: Port Already in Use

**Error**: `Error: listen EADDRINUSE: address already in use :::5000`

**Solution**:
```bash
# Find process using port 5000
netstat -ano | findstr :5000

# Kill the process (Windows)
taskkill /PID <PID> /F

# Or use a different port
PORT=5001 npm run dev
```

### Issue: JWT Token Errors

**Error**: `Invalid token` or `No token provided`

**Solutions**:
1. Ensure token is sent in Authorization header
2. Check token hasn't expired
3. Verify JWT_SECRET matches in `.env`

### Issue: CORS Errors

**Error**: `Access to XMLHttpRequest blocked by CORS policy`

**Solution**:
Update `CORS_ORIGIN` in `.env` to match your frontend URL:
```
CORS_ORIGIN=http://localhost:8000
```

### Issue: Image Upload Not Working

**Error**: `Cannot find module 'multer'`

**Solution**:
```bash
npm install multer
```

---

## 📈 Performance Optimization

### 1. Database Indexing

Add indexes for frequently queried fields:

```javascript
// In server.js, after schema definition
userSchema.index({ username: 1 });
userSchema.index({ email: 1 });
productSchema.index({ ownerId: 1 });
orderSchema.index({ customerId: 1 });
orderSchema.index({ status: 1 });
```

### 2. Connection Pooling

MongoDB automatically manages connection pooling. Default pool size is 10.

### 3. Query Optimization

Use `.select()` to fetch only needed fields:

```javascript
const users = await User.find().select('-password');
```

### 4. Pagination

Implement pagination for large datasets:

```javascript
app.get('/api/products', async (req, res) => {
  const page = req.query.page || 1;
  const limit = 10;
  const skip = (page - 1) * limit;
  
  const products = await Product.find().skip(skip).limit(limit);
  res.json({ success: true, products });
});
```

---

## 🌐 Deployment Options

### Option 1: Heroku (Free Tier Ended)

Alternative: Use Railway, Render, or Fly.io

### Option 2: Railway

1. Go to: https://railway.app
2. Connect GitHub repository
3. Add MongoDB plugin
4. Deploy

### Option 3: Render

1. Go to: https://render.com
2. Create new Web Service
3. Connect GitHub
4. Add environment variables
5. Deploy

### Option 4: AWS EC2

1. Launch EC2 instance
2. Install Node.js and MongoDB
3. Clone repository
4. Install dependencies
5. Start server with PM2

```bash
npm install -g pm2
pm2 start server.js
pm2 startup
pm2 save
```

---

## 🔒 Security Best Practices

### 1. Environment Variables

Never commit `.env` file:

```bash
# Add to .gitignore
echo ".env" >> .gitignore
```

### 2. Password Hashing

Passwords are automatically hashed using bcryptjs (10 salt rounds).

### 3. JWT Tokens

- Tokens expire in 7 days
- Change `JWT_SECRET` in production
- Use HTTPS only in production

### 4. Input Validation

Add validation middleware:

```javascript
const { body, validationResult } = require('express-validator');

app.post('/api/auth/register', [
  body('username').isLength({ min: 3 }),
  body('password').isLength({ min: 6 }),
  body('email').isEmail()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  // ... rest of code
});
```

### 5. Rate Limiting

```bash
npm install express-rate-limit
```

```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

---

## 📚 Useful Resources

- [MongoDB Documentation](https://docs.mongodb.com/)
- [Mongoose Documentation](https://mongoosejs.com/)
- [Express.js Guide](https://expressjs.com/)
- [JWT Introduction](https://jwt.io/introduction)
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices)

---

## 🎯 Next Steps

1. ✅ Install Node.js and MongoDB
2. ✅ Clone/download the project
3. ✅ Install dependencies: `npm install`
4. ✅ Configure `.env` file
5. ✅ Start MongoDB
6. ✅ Start backend: `npm run dev`
7. ✅ Open `index-mongodb.html` in browser
8. ✅ Create owner account
9. ✅ Add products
10. ✅ Create customer accounts
11. ✅ Test ordering system

---

## 📞 Support

For issues:
1. Check MongoDB connection
2. Verify `.env` configuration
3. Check browser console (F12)
4. Check server logs
5. Review error messages carefully

---

**Last Updated**: January 2024
**Version**: 1.0.0 (MongoDB Edition)
