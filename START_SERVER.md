# ▶️ START SERVER - Simple Steps

## 🚀 Step 1: Open Terminal

Open Command Prompt or PowerShell in your project folder:
```
c:\Users\ayush\OneDrive\Desktop\krishil
```

## 🚀 Step 2: Start MongoDB

**If using Local MongoDB:**

Open a NEW terminal and run:
```bash
mongosh
```

If it shows MongoDB shell, MongoDB is running. Keep this terminal open.

**If using MongoDB Atlas (Cloud):**
- No need to start anything locally
- Just make sure `.env` has correct connection string

## 🚀 Step 3: Start the Server

In your first terminal, run:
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

## 🌐 Step 4: Open in Browser

Open your browser and go to:
```
http://localhost:5000/index.html
```

## ✅ You're Done!

The app is now running!

---

## 🐛 If You Get Error

### Error: "Cannot find module 'express'"
```bash
npm install
```

### Error: "MongoDB connection error"
- Make sure MongoDB is running
- Check `.env` MONGODB_URI is correct
- For local: Run `mongosh` in another terminal

### Error: "Port 5000 already in use"
```bash
# Change PORT in .env to 5001
# Or kill the process:
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### Error: "Cannot GET /index.html"
- Make sure you're using correct URL: `http://localhost:5000/index.html`
- Check server is running (should see "Ready to accept requests!")

---

## 📝 Quick Commands

| Command | What it does |
|---------|------------|
| `npm run dev` | Start server (auto-reload) |
| `npm start` | Start server (no auto-reload) |
| `mongosh` | Open MongoDB shell |
| `Ctrl + C` | Stop server |

---

## 🎯 Next Steps

1. ✅ Server running
2. ✅ Open `http://localhost:5000/index.html`
3. Create owner account (via API or form)
4. Add products
5. Create customers
6. Test ordering

---

**That's it! Your app is running! 🎉**
