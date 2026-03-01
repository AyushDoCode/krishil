# 🚀 MechParts - Deployment Guide

Deploy your MechParts application to the cloud for free!

---

## 🌐 Deployment Options

| Platform | Cost | Setup Time | Difficulty |
|----------|------|-----------|-----------|
| **Railway** | Free tier available | 5 min | Easy |
| **Render** | Free tier available | 5 min | Easy |
| **Fly.io** | Free tier available | 10 min | Medium |
| **AWS EC2** | Free tier (1 year) | 20 min | Hard |
| **DigitalOcean** | $5/month | 15 min | Medium |

---

## 🚂 Option 1: Railway (Recommended)

### Step 1: Prepare Your Code

```bash
# Initialize git repository
git init
git add .
git commit -m "Initial commit"

# Create GitHub repository and push
git remote add origin https://github.com/yourusername/mechparts.git
git branch -M main
git push -u origin main
```

### Step 2: Create Railway Account

1. Go to: https://railway.app
2. Sign up with GitHub
3. Authorize Railway

### Step 3: Create New Project

1. Click "New Project"
2. Select "Deploy from GitHub"
3. Select your `mechparts` repository
4. Click "Deploy"

### Step 4: Add MongoDB

1. In Railway dashboard, click "Add"
2. Select "MongoDB"
3. Click "Add"

### Step 5: Configure Environment Variables

1. Go to "Variables" tab
2. Add:
   ```
   NODE_ENV=production
   JWT_SECRET=your_production_secret_key_here
   CORS_ORIGIN=https://your-railway-url.railway.app
   ```

3. MongoDB connection string is auto-generated

### Step 6: Deploy

1. Railway auto-deploys on push
2. Check deployment status in dashboard
3. Get your URL from "Deployments" tab

### Step 7: Update Frontend

Update `API_URL` in `script-mongodb.js`:

```javascript
const API_URL = 'https://your-railway-url.railway.app/api';
```

---

## 🎨 Option 2: Render

### Step 1: Prepare Code

Same as Railway - push to GitHub

### Step 2: Create Render Account

1. Go to: https://render.com
2. Sign up with GitHub
3. Authorize Render

### Step 3: Create Web Service

1. Click "New +"
2. Select "Web Service"
3. Connect GitHub repository
4. Select `mechparts` repo

### Step 4: Configure Service

1. **Name**: mechparts
2. **Environment**: Node
3. **Build Command**: `npm install`
4. **Start Command**: `npm start`
5. **Plan**: Free

### Step 5: Add Environment Variables

1. Go to "Environment"
2. Add:
   ```
   NODE_ENV=production
   JWT_SECRET=your_production_secret_key
   CORS_ORIGIN=https://your-render-url.onrender.com
   MONGODB_URI=your_mongodb_atlas_uri
   ```

### Step 6: Deploy

1. Click "Create Web Service"
2. Render auto-deploys
3. Get URL from dashboard

---

## 🪰 Option 3: Fly.io

### Step 1: Install Fly CLI

```bash
# Windows (using Chocolatey)
choco install flyctl

# macOS
brew install flyctl

# Linux
curl -L https://fly.io/install.sh | sh
```

### Step 2: Login to Fly

```bash
flyctl auth login
```

### Step 3: Create App

```bash
flyctl launch
```

Follow prompts:
- App name: `mechparts`
- Region: Choose closest to you
- Postgres: No
- Redis: No

### Step 4: Add MongoDB

Use MongoDB Atlas (external service)

### Step 5: Set Secrets

```bash
flyctl secrets set NODE_ENV=production
flyctl secrets set JWT_SECRET=your_secret_key
flyctl secrets set MONGODB_URI=your_mongodb_uri
flyctl secrets set CORS_ORIGIN=https://mechparts.fly.dev
```

### Step 6: Deploy

```bash
flyctl deploy
```

---

## ☁️ Option 4: AWS EC2

### Step 1: Launch EC2 Instance

1. Go to AWS Console
2. Click "Launch Instance"
3. Select "Ubuntu Server 22.04 LTS"
4. Instance type: `t2.micro` (free tier)
5. Create security group allowing ports 22, 80, 443, 5000
6. Launch and download key pair

### Step 2: Connect to Instance

```bash
# Windows (using PuTTY or WSL)
ssh -i your-key.pem ubuntu@your-instance-ip

# macOS/Linux
chmod 400 your-key.pem
ssh -i your-key.pem ubuntu@your-instance-ip
```

### Step 3: Install Dependencies

```bash
# Update system
sudo apt update
sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install MongoDB
wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
sudo apt update
sudo apt install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod

# Install Git
sudo apt install -y git
```

### Step 4: Clone and Setup Project

```bash
# Clone repository
git clone https://github.com/yourusername/mechparts.git
cd mechparts

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with production settings
nano .env
```

### Step 5: Install PM2 (Process Manager)

```bash
sudo npm install -g pm2

# Start application
pm2 start server.js --name "mechparts"

# Make it start on reboot
pm2 startup
pm2 save
```

### Step 6: Setup Nginx (Reverse Proxy)

```bash
# Install Nginx
sudo apt install -y nginx

# Create config
sudo nano /etc/nginx/sites-available/mechparts
```

Add:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/mechparts /etc/nginx/sites-enabled/

# Test config
sudo nginx -t

# Start Nginx
sudo systemctl start nginx
sudo systemctl enable nginx
```

### Step 7: Setup SSL (HTTPS)

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d your-domain.com

# Auto-renewal
sudo systemctl enable certbot.timer
```

---

## 🔐 Production Checklist

- [ ] Change `JWT_SECRET` to strong random string
- [ ] Set `NODE_ENV=production`
- [ ] Enable HTTPS/SSL
- [ ] Configure CORS properly
- [ ] Setup database backups
- [ ] Enable MongoDB authentication
- [ ] Setup monitoring and logging
- [ ] Configure rate limiting
- [ ] Setup error tracking (Sentry)
- [ ] Enable security headers

---

## 📊 Environment Variables for Production

```env
# Server
PORT=5000
NODE_ENV=production

# MongoDB (use MongoDB Atlas)
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/mechparts?retryWrites=true&w=majority

# JWT
JWT_SECRET=generate_a_strong_random_string_here

# CORS
CORS_ORIGIN=https://your-production-domain.com

# File Upload
MAX_FILE_SIZE=5242880
UPLOAD_DIR=./uploads
```

---

## 🔄 Continuous Deployment

### GitHub Actions (Auto-deploy on push)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Railway

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to Railway
        run: |
          npm install -g @railway/cli
          railway up
        env:
          RAILWAY_TOKEN: ${{ secrets.RAILWAY_TOKEN }}
```

---

## 📈 Monitoring & Logging

### Setup Error Tracking (Sentry)

```bash
npm install @sentry/node
```

In `server.js`:
```javascript
const Sentry = require("@sentry/node");

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV
});

app.use(Sentry.Handlers.errorHandler());
```

### Setup Logging

```bash
npm install winston
```

---

## 🚀 Post-Deployment

### 1. Test Application

- [ ] Login works
- [ ] Add product works
- [ ] Upload image works
- [ ] Create order works
- [ ] Confirm order works
- [ ] Mobile responsive

### 2. Setup Domain

1. Buy domain (Namecheap, GoDaddy, etc.)
2. Point DNS to your server
3. Setup SSL certificate
4. Update CORS_ORIGIN

### 3. Backup Strategy

```bash
# MongoDB backup
mongodump --uri "mongodb+srv://user:pass@cluster.mongodb.net/mechparts" --out ./backup

# Restore
mongorestore ./backup
```

### 4. Monitor Performance

- Check server logs
- Monitor database performance
- Track API response times
- Monitor error rates

---

## 💰 Cost Comparison

| Service | Free Tier | Paid Tier |
|---------|-----------|-----------|
| Railway | $5/month | $5+ per service |
| Render | Limited | $7+/month |
| Fly.io | 3 shared-cpu-1x 256MB VMs | $1.94/month per VM |
| AWS EC2 | 1 year free | $0.0116/hour |
| DigitalOcean | None | $5/month |

---

## 🆘 Troubleshooting Deployment

### Application won't start
```bash
# Check logs
pm2 logs mechparts

# Restart
pm2 restart mechparts
```

### MongoDB connection fails
- Verify connection string
- Check IP whitelist (MongoDB Atlas)
- Ensure credentials are correct

### CORS errors
- Update CORS_ORIGIN in .env
- Restart server

### Images not uploading
- Check file permissions
- Ensure uploads/ directory exists
- Check file size limits

---

## 📚 Useful Resources

- [Railway Documentation](https://docs.railway.app/)
- [Render Documentation](https://render.com/docs)
- [Fly.io Documentation](https://fly.io/docs/)
- [AWS EC2 Guide](https://docs.aws.amazon.com/ec2/)
- [MongoDB Atlas Guide](https://docs.atlas.mongodb.com/)

---

## 🎯 Recommended Setup

For **beginners**: Use **Railway** or **Render**
- Easiest setup
- Free tier available
- Auto-scaling
- Built-in monitoring

For **advanced users**: Use **AWS EC2** or **DigitalOcean**
- More control
- Better performance
- Lower cost at scale
- More configuration needed

---

## 🔄 Update & Maintenance

### Update Application

```bash
# Pull latest changes
git pull origin main

# Install new dependencies
npm install

# Restart server
pm2 restart mechparts
```

### Update Dependencies

```bash
# Check for updates
npm outdated

# Update all
npm update

# Update specific package
npm install package-name@latest
```

---

**Last Updated**: January 2024
**Version**: 1.0.0

**Ready to deploy? Choose your platform and follow the steps above! 🚀**
