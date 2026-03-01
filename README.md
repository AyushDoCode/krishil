# 🔧 MechParts - Mechanical Parts Ordering System

A complete web application for ordering mechanical parts with MongoDB backend.

## ✨ Features

### Owner
- Add/Edit/Delete products
- Manage inventory
- View and confirm orders
- Create customer accounts
- Manage customers

### Customer
- Browse products
- Place orders
- Track order status
- View order history

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup MongoDB

**Option A: Local MongoDB**
- Download: https://www.mongodb.com/try/download/community
- Install and start MongoDB
- Connection string: `mongodb://localhost:27017/mechparts`

**Option B: MongoDB Atlas (Cloud)**
- Go to: https://www.mongodb.com/cloud/atlas
- Create free account and cluster
- Get connection string
- Update `.env` with your connection string

### 3. Configure .env
```bash
# Already created, just verify:
PORT=5000
MONGODB_URI=mongodb://localhost:27017/mechparts
JWT_SECRET=your_secret_key
```

### 4. Start Server
```bash
npm run dev
```

### 5. Open in Browser
```
http://localhost:8000/index.html
```

## 📝 Default Credentials

First, create an owner account:
1. Open the app
2. Click "Register" (or create via API)
3. Set userType to "owner"
4. Login with your credentials

Then create customers from owner dashboard.

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user

### Products
- `GET /api/products` - Get all products
- `POST /api/products` - Add product (Owner)
- `PUT /api/products/:id` - Update product (Owner)
- `DELETE /api/products/:id` - Delete product (Owner)

### Orders
- `GET /api/orders` - Get all orders (Owner)
- `GET /api/orders/customer/:id` - Get customer orders
- `POST /api/orders` - Create order (Customer)
- `PUT /api/orders/:id` - Update order status (Owner)

### Users
- `GET /api/users` - Get all customers (Owner)
- `DELETE /api/users/:id` - Delete customer (Owner)

## 📁 Project Structure

```
krishil/
├── server.js          # Express backend
├── app.js             # Frontend JavaScript
├── index.html         # Frontend HTML
├── styles.css         # Styling
├── package.json       # Dependencies
├── .env               # Configuration
└── README.md          # This file
```

## 🛠️ Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript
- **Backend**: Node.js, Express.js
- **Database**: MongoDB
- **Authentication**: JWT
- **Password Security**: bcryptjs

## 🐛 Troubleshooting

### MongoDB Connection Failed
- Check if MongoDB is running
- Verify connection string in `.env`
- For Atlas: Check IP whitelist

### Port Already in Use
- Change PORT in `.env`
- Or kill process using port 5000

### CORS Error
- Update CORS_ORIGIN in `.env`
- Restart server

### Dependencies Not Installed
- Run `npm install`

## 📚 Documentation

- `QUICK_START_MONGODB.md` - 5-minute setup
- `MONGODB_SETUP.md` - Detailed setup
- `DEPLOYMENT_GUIDE.md` - Deploy to cloud

## 🌐 Deployment

### Railway (Recommended)
1. Push to GitHub
2. Go to railway.app
3. Connect repository
4. Add MongoDB plugin
5. Deploy

### Render
1. Go to render.com
2. Create Web Service
3. Connect GitHub
4. Deploy

## 📞 Support

Check documentation files for detailed help.

## 📄 License

MIT License

---

**Version**: 1.0.0
**Status**: Production Ready ✅
