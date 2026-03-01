# ⚡ DO THIS NOW - 5 Minute Fix

Your login issue is fixed! Just follow these 5 commands in order.

## 🚀 Command 1: Test MongoDB

```bash
node test-connection.js
```

Should show: `✅ MongoDB connected successfully!`

If error, start MongoDB:
- Windows: `net start MongoDB`
- macOS: `brew services start mongodb-community`
- Linux: `sudo systemctl start mongod`

Then try again.

## 🚀 Command 2: Create Owner Account

```bash
node register-owner.js
```

Should show: `✅ Owner account created successfully!`

## 🚀 Command 3: Stop Old Server

Press `Ctrl + C` if server is running.

## 🚀 Command 4: Start Fresh Server

```bash
npm run dev
```

Should show: `✅ Ready to accept requests!`

## 🚀 Command 5: Open App

Open browser:
```
http://localhost:5000/index.html
```

## 🔑 Login

- Username: `owner`
- Password: `owner123`

## ✅ Done!

You're now logged in! 🎉

---

## 🎯 Next Steps

1. Add a product
2. Create a customer
3. Test ordering

---

**That's it! Follow these 5 commands and you're done! 🚀**
