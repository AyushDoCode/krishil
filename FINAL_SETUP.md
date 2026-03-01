# ✅ FINAL SETUP - Complete Guide

Your MechParts application is ready! Follow these steps to get it running.

## 📋 Prerequisites

- ✅ Node.js installed (https://nodejs.org/)
- ✅ MongoDB (local or Atlas)
- ✅ npm (comes with Node.js)

## 🚀 Complete Setup (10 minutes)

### Step 1: Install Dependencies (2 minutes)

Open Command Prompt/PowerShell and run:

```bash
cd c:\Users\ayush\OneDrive\Desktop\krishil
npm install
```

Wait for installation to complete.

### Step 2: Setup MongoDB (3 minutes)

**Option A: Local MongoDB (Windows)**

1. Download: https://www.mongodb.com/try/download/community
2. Run installer
3. MongoDB starts automatically
4. Verify in new terminal:
   ```bash
   mongosh
   ```
   Should show MongoDB shell prompt

**Option B: MongoDB Atlas (Cloud - Easier)**

1. Go to: https://www.mongodb.com/cloud/atlas
2. Sign up (free)
3. Create cluster
4. Get connection string
5. Update `.env`:
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/mechparts?retryWrites=true&w=majority
   ```

### Step 3: Verify .env File (1 minute)

Check `.env` has:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/mechparts
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
CORS_ORIGIN=http://localhost:5000
```

### Step 4: Start Server (1 minute)

```bash
npm run dev
```

You should see:
```
✅ MongoDB connected successfully
🚀 Server running on port 5000
📍 API URL: http://localhost:5000/api
🌐 Frontend: http://localhost:5000/index.html
✅ Ready to accept requests!
```

### Step 5: Open in Browser (1 minute)

```
http://localhost:5000/index.html
```

### Step 6: Create Owner Account (1 minute)

Open new terminal and run:

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"owner\",\"password\":\"owner123\",\"userType\":\"owner\",\"email\":\"owner@example.com\",\"phone\":\"9876543210\"}"
```

### Step 7: Login

In browser:
- Username: `owner`
- Password: `owner123`
- Click "Login"

## ✨ Test Features

### Add Product
1. Click "Products" tab
2. Click "+ Add New Product"
3. Fill in:
   - Name: "Bearing 6205"
   - Price: 500
   - Description: "Deep groove ball bearing"
   - Stock: 50
4. Click "Add Product"

### Create Customer
1. Click "Manage Customers" tab
2. Click "+ Add New Customer"
3. Fill in:
   - Username: `customer`
   - Password: `customer123`
   - Email: `customer@example.com`
   - Phone: `9876543210`
4. Click "Add Customer"

### Test Order
1. Logout (click "Logout")
2. Login as customer:
   - Username: `customer`
   - Password: `customer123`
3. Click "Browse Parts"
4. Click "View & Order"
5. Select quantity and click "Place Order"

### Confirm Order
1. Logout and login as owner
2. Click "Orders" tab
3. Click "Confirm" on pending order
4. Logout and login as customer
5. Go to "My Orders" to see confirmation

## 📁 Project Files

| File | Purpose |
|------|---------|
| `server.js` | Backend (Express + MongoDB) |
| `app.js` | Frontend JavaScript |
| `index.html` | Frontend HTML |
| `styles.css` | Styling |
| `package.json` | Dependencies |
| `.env` | Configuration |

## 🎯 What's Working

✅ Owner Dashboard
✅ Customer Dashboard
✅ Add/Edit/Delete Products
✅ Browse Products
✅ Place Orders
✅ Confirm Orders
✅ Create Customers
✅ Track Order Status
✅ Responsive Design
✅ Secure Authentication

## 🐛 Troubleshooting

### MongoDB Connection Failed
```bash
# Check if MongoDB is running
mongosh

# If error, start MongoDB:
# Windows: net start MongoDB
# macOS: brew services start mongodb-community
# Linux: sudo systemctl start mongod
```

### Port Already in Use
```bash
# Change PORT in .env to 5001
# Or kill process:
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### Dependencies Error
```bash
npm install
```

### CORS Error
- Update CORS_ORIGIN in `.env`
- Restart server

### Cannot Access http://localhost:5000/index.html
- Make sure server is running
- Check browser console (F12)
- Verify API_URL in app.js

## 📊 Technology Stack

| Component | Technology |
|-----------|-----------|
| Frontend | HTML5, CSS3, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| Authentication | JWT |
| Password Security | bcryptjs |

## 🎉 You're All Set!

Your MechParts application is ready to use!

**Start now**: `npm run dev`

Then open: `http://localhost:5000/index.html`

---

## 📞 Quick Reference

### Start Server
```bash
npm run dev
```

### Stop Server
```
Ctrl + C
```

### Check Node Version
```bash
node --version
```

### Check npm Version
```bash
npm --version
```

### Open MongoDB Shell
```bash
mongosh
```

---

## 🚀 Next Steps

1. ✅ Complete setup above
2. ✅ Create owner account
3. ✅ Add products
4. ✅ Create customers
5. ✅ Test ordering
6. ✅ Deploy to cloud (see DEPLOYMENT_GUIDE.md)

---

**Version**: 1.0.0
**Status**: Ready to Use ✅
**Last Updated**: January 2024

**Happy Coding! 🎉**
