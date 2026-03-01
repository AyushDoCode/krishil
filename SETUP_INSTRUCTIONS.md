# 🚀 MechParts - Setup Instructions

Complete clean setup for your MongoDB-based mechanical parts ordering system.

## ✅ What's New

All old conflicting files have been removed. You now have a clean, working application with:
- ✅ Fresh `server.js` (Express backend)
- ✅ Fresh `app.js` (Frontend JavaScript)
- ✅ Fresh `index.html` (Frontend HTML)
- ✅ Fresh `styles.css` (Styling)
- ✅ Fresh `package.json` (Dependencies)
- ✅ Fresh `.env` (Configuration)

## 🎯 Step-by-Step Setup

### Step 1: Clean Install (5 minutes)

```bash
# Navigate to project
cd c:\Users\ayush\OneDrive\Desktop\krishil

# Remove old node_modules
rmdir /s /q node_modules

# Remove old package-lock.json
del package-lock.json

# Install fresh dependencies
npm install
```

### Step 2: Setup MongoDB (5 minutes)

**Choose ONE option:**

#### Option A: Local MongoDB (Windows)
```bash
# 1. Download from: https://www.mongodb.com/try/download/community
# 2. Run installer
# 3. MongoDB starts automatically
# 4. Verify: mongosh
# 5. Connection string: mongodb://localhost:27017/mechparts
```

#### Option B: MongoDB Atlas (Cloud - Easier)
```bash
# 1. Go to: https://www.mongodb.com/cloud/atlas
# 2. Sign up (free)
# 3. Create cluster
# 4. Get connection string
# 5. Update .env with connection string
```

### Step 3: Verify .env File

Check that `.env` has correct values:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/mechparts
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
CORS_ORIGIN=http://localhost:8000
```

### Step 4: Start Server

```bash
npm run dev
```

You should see:
```
✅ MongoDB connected successfully
🚀 Server running on port 5000
📍 API URL: http://localhost:5000/api
🌐 Frontend: http://localhost:8000/index.html
✅ Ready to accept requests!
```

### Step 5: Open in Browser

```
http://localhost:8000/index.html
```

## 🎯 First Time Usage

### Create Owner Account

1. Open the app
2. You'll see login page
3. Click on the form and enter:
   - Username: `owner`
   - Password: `owner123`
   - Email: `owner@example.com`
   - Phone: `9876543210`

4. But first, you need to register. Let me provide a quick way:

### Quick Registration via API

Open a new terminal and run:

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

Then login with:
- Username: `owner`
- Password: `owner123`

### Add Your First Product

1. Login as owner
2. Go to "Products" tab
3. Click "+ Add New Product"
4. Fill in:
   - Name: "Bearing 6205"
   - Price: 500
   - Description: "Deep groove ball bearing"
   - Stock: 50
5. Click "Add Product"

### Create a Customer

1. Go to "Manage Customers" tab
2. Click "+ Add New Customer"
3. Fill in:
   - Username: `customer`
   - Password: `customer123`
   - Email: `customer@example.com`
   - Phone: `9876543210`
4. Click "Add Customer"

### Test as Customer

1. Logout (click "Logout")
2. Login with:
   - Username: `customer`
   - Password: `customer123`
3. Go to "Browse Parts"
4. Click "View & Order" on a product
5. Select quantity and click "Place Order"

### Confirm Order as Owner

1. Logout and login as owner
2. Go to "Orders" tab
3. Click "Confirm" on the pending order
4. Logout and login as customer
5. Go to "My Orders" to see confirmation

## 🔧 Common Commands

```bash
# Start development server (auto-reload)
npm run dev

# Start production server
npm start

# Install new package
npm install package-name

# Check Node version
node --version

# Check npm version
npm --version
```

## 🐛 Troubleshooting

### Error: Cannot find module 'express'
```bash
npm install
```

### Error: MongoDB connection failed
- Check if MongoDB is running
- Verify MONGODB_URI in .env
- For local: `mongosh` should work
- For Atlas: Check IP whitelist

### Error: Port 5000 already in use
```bash
# Change PORT in .env to 5001
# Or kill process:
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### Error: CORS error in browser
- Update CORS_ORIGIN in .env
- Restart server

### Frontend not loading
- Make sure server is running
- Check browser console (F12)
- Verify API_URL in app.js matches server

## 📊 File Checklist

- ✅ `server.js` - Backend (400+ lines)
- ✅ `app.js` - Frontend (800+ lines)
- ✅ `index.html` - HTML (300+ lines)
- ✅ `styles.css` - CSS (600+ lines)
- ✅ `package.json` - Dependencies
- ✅ `.env` - Configuration
- ✅ `README.md` - Documentation

## 🎯 Next Steps

1. ✅ Complete setup above
2. ✅ Create owner account
3. ✅ Add products
4. ✅ Create customers
5. ✅ Test ordering
6. ✅ Deploy to cloud (see DEPLOYMENT_GUIDE.md)

## 📞 Need Help?

1. Check README.md
2. Check browser console (F12)
3. Check server logs
4. Verify .env configuration
5. Verify MongoDB is running

## 🚀 You're Ready!

Your clean, working MechParts application is ready to use!

**Start with**: `npm run dev`

Then open: `http://localhost:8000/index.html`

---

**Version**: 1.0.0 (Clean Edition)
**Status**: Ready to Use ✅
