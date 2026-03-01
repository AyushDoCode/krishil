# ▶️ RUN NOW - Exact Commands

Copy and paste these commands to get your app running immediately.

## 🚀 Step 1: Clean Install (Run in Terminal)

```bash
cd c:\Users\ayush\OneDrive\Desktop\krishil
rmdir /s /q node_modules
del package-lock.json
npm install
```

**Wait for installation to complete** (2-3 minutes)

## 🗄️ Step 2: Setup MongoDB

### Option A: Local MongoDB (Windows)

1. Download: https://www.mongodb.com/try/download/community
2. Run installer
3. MongoDB starts automatically
4. Verify in new terminal:
   ```bash
   mongosh
   ```
   Should show MongoDB shell prompt

### Option B: MongoDB Atlas (Cloud - Easier)

1. Go to: https://www.mongodb.com/cloud/atlas
2. Sign up (free)
3. Create cluster (takes 5-10 minutes)
4. Get connection string
5. Update `.env`:
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/mechparts?retryWrites=true&w=majority
   ```

## ▶️ Step 3: Start Server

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

## 🌐 Step 4: Open in Browser

```
http://localhost:8000/index.html
```

## 👤 Step 5: Create Owner Account

Open **new terminal** and run:

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"owner\",\"password\":\"owner123\",\"userType\":\"owner\",\"email\":\"owner@example.com\",\"phone\":\"9876543210\"}"
```

## 🔑 Step 6: Login

In browser:
- Username: `owner`
- Password: `owner123`
- Click "Login"

## ✅ Step 7: Test Features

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

## 🎉 Done!

Your app is now running and fully functional!

## 🐛 If Something Goes Wrong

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
# Kill process using port 5000
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Or change PORT in .env to 5001
```

### Dependencies Error
```bash
npm install
```

### CORS Error
- Update CORS_ORIGIN in `.env`
- Restart server with `npm run dev`

## 📞 Quick Reference

| Command | Purpose |
|---------|---------|
| `npm install` | Install dependencies |
| `npm run dev` | Start development server |
| `npm start` | Start production server |
| `mongosh` | Open MongoDB shell |

## 📁 Important Files

- `server.js` - Backend
- `app.js` - Frontend JavaScript
- `index.html` - Frontend HTML
- `.env` - Configuration
- `package.json` - Dependencies

## 🎯 What's Working

✅ Login/Logout
✅ Add/Edit/Delete Products
✅ Browse Products
✅ Place Orders
✅ Confirm Orders
✅ Create Customers
✅ View Orders
✅ Track Status

## 🚀 You're Ready!

Everything is set up and ready to go!

**Start now**: `npm run dev`

Then open: `http://localhost:8000/index.html`

---

**Version**: 1.0.0
**Status**: Ready ✅
