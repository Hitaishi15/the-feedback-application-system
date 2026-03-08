require('dotenv').config({ path: '../../.env' });
const mongoose = require('mongoose');
const User = require('../models/User');
const logger = require('../config/logger');

// Get admin credentials from environment variables
const adminData = {
  name: process.env.ADMIN_NAME || 'System Admin',
  email: process.env.ADMIN_EMAIL,
  password: process.env.ADMIN_PASSWORD,
  role: 'admin',
  department: 'ADMIN',
  departmentVerified: true
};

async function createAdmin() {
  try {
    // Validate required environment variables
    if (!adminData.email || !adminData.password) {
      logger.error('❌ ADMIN_EMAIL and ADMIN_PASSWORD must be set in environment variables');
      console.error('❌ Error: ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env file');
      console.error('\nAdd these to your .env file:');
      console.error('ADMIN_EMAIL=your-admin@email.com');
      console.error('ADMIN_PASSWORD=your-secure-password');
      process.exit(1);
    }

    await mongoose.connect(process.env.MONGODB_URI);
    logger.info('✅ Connected to MongoDB');
    console.log('✅ Connected to MongoDB');

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: adminData.email });
    
    if (existingAdmin) {
      logger.info('Admin user already exists');
      console.log('⚠️  Admin user already exists!');
      console.log('\n📋 Admin Details:');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log(`Email: ${existingAdmin.email}`);
      console.log(`Name: ${existingAdmin.name}`);
      console.log(`Role: ${existingAdmin.role}`);
      console.log(`Department: ${existingAdmin.department}`);
      console.log(`Verified: ${existingAdmin.departmentVerified}`);
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
      
      // Update to admin if not already
      if (existingAdmin.role !== 'admin') {
        existingAdmin.role = 'admin';
        existingAdmin.department = 'ADMIN';
        existingAdmin.departmentVerified = true;
        await existingAdmin.save();
        logger.info('Updated existing user to admin role');
        console.log('✅ Updated existing user to admin role!');
      }
    } else {
      // Create new admin user
      const admin = await User.create(adminData);
      logger.info('Admin user created successfully', { email: admin.email });
      console.log('✅ Admin user created successfully!');
      console.log('\n📋 Admin Details:');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log(`Email: ${admin.email}`);
      console.log(`Name: ${admin.name}`);
      console.log(`Role: ${admin.role}`);
      console.log(`Department: ${admin.department}`);
      console.log(`Verified: ${admin.departmentVerified}`);
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    }

    console.log('🎯 Admin Access:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('✓ View all feedback');
    console.log('✓ Create department codes');
    console.log('✓ Access detailed analytics');
    console.log('✓ Manage system');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    console.log('🚀 Login at: http://localhost:3001/login\n');

    process.exit(0);
  } catch (error) {
    logger.error('Error creating admin user:', error);
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

createAdmin();
