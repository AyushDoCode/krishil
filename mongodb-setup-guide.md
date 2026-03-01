# MongoDB Backend Setup Guide

This guide will help you set up the MongoDB backend for your mechanical parts ordering system.

## Prerequisites

1. **Node.js** (v14 or higher)
2. **MongoDB** (Local installation or MongoDB Atlas account)
3. **npm** (comes with Node.js)

## Installation Steps

### 1. Install Dependencies

```bash
npm install
```

### 2. Set up MongoDB

#### Option A: Local MongoDB
1. Download and install MongoDB from [mongodb.com](https://www.mongodb.com/try/download/community)
2. Start MongoDB service:
   ```bash
   # Windows
   net start MongoDB
   
   # macOS/Linux
   mongod --dbpath /path/to/data
   ```

#### Option B: MongoDB Atlas (Cloud - Recommended)
1. Create a free account at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create a new cluster
3. Click "Connect" → "Connect your application"
4. Copy the connection string (it looks like: `mongodb+srv://username:password@cluster.mongodb.net/mechanical-parts`)

### 3. Configure Environment

1. Copy `.env` file and update with your MongoDB connection:
   ```
   MONGODB_URI=mongodb://localhost:27017/mechanical-parts
   # OR for Atlas:
   # MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/mechanical-parts
   
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   PORT=3000
   ```

### 4. Seed the Database

Run the seed script to create initial data:

```bash
npm run seed
```

This will create:
- Owner user (username: `owner`, password: `owner123`)
- Sample mechanical parts

### 5. Start the Server

```bash
# Development mode (auto-restart on changes)
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login

### Parts (Owner only)
- `GET /api/parts` - Get all parts
- `POST /api/parts` - Add new part
- `PUT /api/parts/:id` - Update part
- `DELETE /api/parts/:id` - Delete part

### Customers (Owner only)
- `GET /api/customers` - Get all customers
- `POST /api/customers` - Add new customer
- `DELETE /api/customers/:id` - Delete customer

### Orders
- `GET /api/orders` - Get all orders (Owner only)
- `GET /api/orders/user/:username` - Get user orders
- `POST /api/orders` - Place new order
- `PUT /api/orders/:id/confirm` - Confirm order (Owner only)
- `PUT /api/orders/:id/cancel` - Cancel order (Owner only)

## Testing the Application

1. **Start the backend server:**
   ```bash
   npm run dev
   ```

2. **Test the API:**
   - Login as owner: POST to `http://localhost:3000/api/auth/login`
     ```json
     {
       "username": "owner",
       "password": "owner123"
     }
     ```

3. **Open frontend:**
   - Open `index.html` in your browser
   - Login with owner credentials
   - Add parts, customers, and test the ordering system

## Production Deployment

### Using MongoDB Atlas (Free Tier)
1. Sign up for MongoDB Atlas free tier
2. Create a cluster and get connection string
3. Update `MONGODB_URI` in `.env` file
4. Deploy to a platform like:
   - **Render** (free tier available)
   - **Railway** (free tier available)
   - **Heroku** (with MongoDB Atlas)
   - **Vercel** (serverless functions)

### Environment Variables for Production
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/mechanical-parts
JWT_SECRET=your-very-secure-secret-key
PORT=3000
NODE_ENV=production
```

## Security Considerations

1. **Change JWT Secret:** Always use a strong, unique secret in production
2. **HTTPS:** Use HTTPS in production
3. **Input Validation:** Backend validates all inputs
4. **Authentication:** JWT-based authentication
5. **Authorization:** Role-based access (owner/customer)

## Troubleshooting

### Common Issues

1. **MongoDB Connection Failed:**
   - Check if MongoDB is running
   - Verify connection string in `.env`
   - Check firewall/network settings

2. **Port Already in Use:**
   - Change PORT in `.env` file
   - Kill existing process: `netstat -ano | findstr :3000`

3. **Authentication Errors:**
   - Check JWT secret is set
   - Verify user credentials
   - Check token expiration

4. **Database Errors:**
   - Run seed script again: `npm run seed`
   - Check MongoDB connection
   - Verify database permissions

## Next Steps

1. Add image upload functionality
2. Implement email notifications
3. Add more advanced search/filtering
4. Implement order history analytics
5. Add payment integration

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review MongoDB and Node.js documentation
3. Check server logs for error messages