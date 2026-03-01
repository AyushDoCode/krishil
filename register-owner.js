// Quick Owner Registration Script
// Run this to create owner account

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/mechparts', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('✅ MongoDB connected'))
.catch(err => {
  console.error('❌ MongoDB error:', err.message);
  process.exit(1);
});

// User Schema
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  userType: { type: String, enum: ['owner', 'customer'], required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  createdDate: { type: Date, default: Date.now }
});

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch(error) {
    next(error);
  }
});

const User = mongoose.model('User', userSchema);

// Create owner
async function createOwner() {
  try {
    // Check if owner already exists
    const existingOwner = await User.findOne({ username: 'owner' });
    if (existingOwner) {
      console.log('⚠️  Owner account already exists!');
      console.log('Username: owner');
      console.log('Password: owner123');
      process.exit(0);
    }

    // Create new owner
    const owner = new User({
      username: 'owner',
      password: 'owner123',
      userType: 'owner',
      email: 'owner@example.com',
      phone: '9876543210'
    });

    await owner.save();
    console.log('✅ Owner account created successfully!');
    console.log('Username: owner');
    console.log('Password: owner123');
    console.log('\nNow you can login in the app!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating owner:', error.message);
    process.exit(1);
  }
}

createOwner();
