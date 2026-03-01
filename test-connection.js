// Test MongoDB Connection
// Run this to verify MongoDB is working

const mongoose = require('mongoose');
require('dotenv').config();

console.log('\n🔍 Testing MongoDB Connection...\n');

const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/mechparts';
console.log('📍 Connection String:', mongoURI);
console.log('');

mongoose.connect(mongoURI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => {
  console.log('✅ MongoDB connected successfully!');
  console.log('✅ Database is working!');
  console.log('\nYou can now:');
  console.log('1. Run: node register-owner.js');
  console.log('2. Then: npm run dev');
  console.log('3. Open: http://localhost:5000/index.html');
  process.exit(0);
})
.catch(err => {
  console.error('❌ MongoDB connection failed!');
  console.error('Error:', err.message);
  console.error('\nTroubleshooting:');
  console.error('1. Make sure MongoDB is running');
  console.error('2. For local: Run "mongosh" in another terminal');
  console.error('3. For Atlas: Check connection string in .env');
  process.exit(1);
});
