# 🚀 MechParts MongoDB - Quick Start Guide

Get your MechParts application running in 5 minutes!

---

## ⚡ 5-Minute Setup

### Step 1: Install Node.js (2 minutes)

1. Download from: https://nodejs.org/
2. Run installer and follow prompts
3. Verify installation:
   ```bash
   node --version
   npm --version
   ```

### Step 2: Install Dependencies (1 minute)

```bash
cd c:\Users\ayush\OneDrive\Desktop\krishil
npm install
```

### Step 3: Setup MongoDB (1 minute)

**Choose ONE option:**

#### Option A: MongoDB Atlas (Cloud - Easiest)
1. Go to: https://www.mongodb.com/cloud/atlas
2. Sign up (free)
3. Create cluster (takes 5-10 minutes)
4. Get connection string
5. Update `.env` file

#### Option B: Local MongoDB (Windows)
1. Download: https://www.mongodb.com/try/download/community
2. Run installer
3. MongoDB starts automatically
4. Connection string: `mongodb://localhost:27017/mechparts`

### Step 4: Configure .env (1 minute)

```bash
# Copy template
cp .env.example .env

# Edit .env with your MongoDB connection string
```

### Step 5: Start Server (1 minute)

```bash
npm run dev
```

You should see:
```
Server running on port 5000
MongoDB connected successfully
```

---

## 🎯 First Time Usage

### 1. Open Application
```
http://localhost:8000/index-mongodb.html
```

### 2. Create Owner Account

Click "Register" or use the form:
- Username: `owner`
- Password: `owner123`
- Email: `owner@example.com`
- Phone: `9876543210`
- User Type: `owner`

### 3. Login
- Username: `owner`
- Password: `owner123`

### 4. Add Your First Product

1. Go to "Products" tab
2. Click "+ Add New Product"
3. Fill in:
   - Name: "Bearing 6205"
   - Price: 500
   - Description: "Deep groove ball bearing"
   - Stock: 50
4. Click "Add Product"

### 5. Create Customer Account

1. Go to "Manage Customers" tab
2. Click "+ Add New Customer"
3. Fill in:
   - Username: `customer`
   - Password: `customer123`
   - Email: `customer@example.com`
   - Phone: `9876543210`
4. Click "Add Customer"

### 6. Test as Customer

1. Logout (click "Logout" button)
2. Login with customer credentials
3. Go to "Browse Parts"
4. Click "View & Order" on a product
5. Select quantity and click "Place Order"

### 7. Confirm Order as Owner

1. Logout and login as owner
2. Go to "Orders" tab
3. Click "Confirm Order"
4. Logout and login as customer
5. Go to "My Orders" to see confirmation

---

## 📁 File Structure

```
krishil/
├── server.js                  # Backend server
├── package.json               # Dependencies
├── .env                       # Configuration (create from .env.example)
├── index-mongodb.html         # Frontend
├── script-mongodb.js          # Frontend logic
├── styles.css                 # Styling
└── uploads/                   # Product images
```

---

## 🔧 Common Commands

```bash
# Start development server (auto-reload)
npm run dev

# Start production server
npm start

# Install new package
npm install package-name

# Update all packages
npm update

# Check for security issues
npm audit
```

---

## 🐛 Quick Troubleshooting

| Problem | Solution |
|---------|----------|
| `Cannot find module 'express'` | Run `npm install` |
| `MongoDB connection failed` | Check `.env` MONGODB_URI |
| `Port 5000 already in use` | Change PORT in `.env` |
| `CORS error` | Update CORS_ORIGIN in `.env` |
| `Image upload fails` | Create `uploads/` folder |

---

## 📊 MongoDB Connection Strings

### Local MongoDB
```
mongodb://localhost:27017/mechparts
```

### MongoDB Atlas
```
mongodb+srv://username:password@cluster.mongodb.net/mechparts?retryWrites=true&w=majority
```

Replace `username` and `password` with your credentials.

---

## 🌐 Access Points

| Component | URL |
|-----------|-----|
| Frontend | http://localhost:8000/index-mongodb.html |
| Backend API | http://localhost:5000/api |
| MongoDB (Local) | mongodb://localhost:27017 |

---

## ✅ Checklist

- [ ] Node.js installed
- [ ] MongoDB setup (local or Atlas)
- [ ] Dependencies installed (`npm install`)
- [ ] `.env` file created and configured
- [ ] Server running (`npm run dev`)
- [ ] Frontend accessible in browser
- [ ] Owner account created
- [ ] First product added
- [ ] Customer account created
- [ ] Test order placed and confirmed

---

## 🎓 Next Steps

1. **Customize**: Edit `styles.css` to match your brand
2. **Add Features**: Modify `server.js` to add new endpoints
3. **Deploy**: Follow deployment guide in README_MONGODB.md
4. **Scale**: Add more products and customers
5. **Integrate**: Connect payment gateway

---

## 📞 Need Help?

1. Check [MONGODB_SETUP.md](MONGODB_SETUP.md) for detailed setup
2. Review [README_MONGODB.md](README_MONGODB.md) for full documentation
3. Check browser console (F12) for errors
4. Check server logs in terminal

---

## 🚀 You're Ready!

Your MechParts application is now running. Start adding products and managing orders!

**Happy Coding! 🎉**
