# 🔧 FIX LOGIN ISSUE - Step by Step

You're getting "Invalid credentials" because the owner account wasn't created. Let me fix this.

## ✅ Step 1: Stop the Server

If server is running, press `Ctrl + C` to stop it.

## ✅ Step 2: Fix .env File

The CORS_ORIGIN was wrong. I've already fixed it to:
```env
CORS_ORIGIN=http://localhost:5000
```

## ✅ Step 3: Create Owner Account

Run this command in terminal:

```bash
node register-owner.js
```

You should see:
```
✅ MongoDB connected
✅ Owner account created successfully!
Username: owner
Password: owner123

Now you can login in the app!
```

**If you get error "MongoDB connection error":**
- Make sure MongoDB is running
- Open another terminal and run: `mongosh`
- If it works, MongoDB is running

## ✅ Step 4: Restart Server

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

## ✅ Step 5: Open App

Open browser:
```
http://localhost:5000/index.html
```

## ✅ Step 6: Login

Use these credentials:
- **Username**: `owner`
- **Password**: `owner123`

Click "Login"

## ✅ Done!

You should now be logged in as owner!

---

## 🐛 If Still Getting Error

### Check 1: Is MongoDB Running?

Open new terminal and run:
```bash
mongosh
```

If you see MongoDB shell prompt, it's running.

If error, start MongoDB:
- **Windows**: `net start MongoDB`
- **macOS**: `brew services start mongodb-community`
- **Linux**: `sudo systemctl start mongod`

### Check 2: Is Server Running?

Check terminal where you ran `npm run dev`. Should show:
```
✅ MongoDB connected successfully
🚀 Server running on port 5000
```

If not, restart with: `npm run dev`

### Check 3: Check Browser Console

Press `F12` in browser and check Console tab for errors.

### Check 4: Clear Browser Cache

- Press `Ctrl + Shift + Delete`
- Clear cache
- Refresh page

### Check 5: Try Different Browser

Try Chrome, Firefox, or Edge to rule out browser issues.

---

## 📝 Complete Workflow

1. Stop server: `Ctrl + C`
2. Create owner: `node register-owner.js`
3. Start server: `npm run dev`
4. Open app: `http://localhost:5000/index.html`
5. Login: `owner` / `owner123`

---

## ✨ After Login

Once logged in as owner, you can:
1. Add products
2. Create customers
3. Manage orders
4. View customers

---

**Try these steps and let me know if it works! 🚀**
