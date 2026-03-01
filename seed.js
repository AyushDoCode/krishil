require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { User, Part, Order } = require('./models');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/mechanical-parts';

const seedData = async () => {
  try {
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Part.deleteMany({});
    await Order.deleteMany({});

    console.log('Cleared existing data');

    // Create owner user
    const hashedPassword = await bcrypt.hash('owner123', 10);
    const owner = new User({
      username: 'owner',
      password: hashedPassword,
      name: 'Store Owner',
      email: 'owner@mechanicalparts.com',
      phone: '1234567890',
      type: 'owner'
    });
    await owner.save();
    console.log('Owner user created');

    // Create sample parts
    const sampleParts = [
      {
        name: 'Engine Oil Filter',
        partNumber: 'EOF-001',
        category: 'Engine Parts',
        description: 'High quality oil filter for car engines',
        price: 299,
        stock: 50,
        image: 'https://via.placeholder.com/300x200.png?text=Oil+Filter'
      },
      {
        name: 'Brake Pads',
        partNumber: 'BP-002',
        category: 'Brake System',
        description: 'Premium brake pads for better stopping power',
        price: 899,
        stock: 30,
        image: 'https://via.placeholder.com/300x200.png?text=Brake+Pads'
      },
      {
        name: 'Spark Plug',
        partNumber: 'SP-003',
        category: 'Engine Parts',
        description: 'Iridium spark plug for better performance',
        price: 199,
        stock: 100,
        image: 'https://via.placeholder.com/300x200.png?text=Spark+Plug'
      },
      {
        name: 'Air Filter',
        partNumber: 'AF-004',
        category: 'Engine Parts',
        description: 'High-efficiency air filter for clean air intake',
        price: 149,
        stock: 75,
        image: 'https://via.placeholder.com/300x200.png?text=Air+Filter'
      },
      {
        name: 'Timing Belt',
        partNumber: 'TB-005',
        category: 'Engine Parts',
        description: 'Durable timing belt for engine synchronization',
        price: 1299,
        stock: 20,
        image: 'https://via.placeholder.com/300x200.png?text=Timing+Belt'
      }
    ];

    await Part.insertMany(sampleParts);
    console.log('Sample parts created');

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedData();