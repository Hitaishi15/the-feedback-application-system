require('dotenv').config({ path: './.env' });
const mongoose = require('mongoose');
const DepartmentCode = require('../models/DepartmentCode');

const departmentCodes = [
  { department: 'AN', code: 'AN-STUD-26' },
  { department: 'BD', code: 'BD-STUD-26' },
  { department: 'CO', code: 'CO-STUD-26' },
  { department: 'CE', code: 'CE-STUD-26' },
  { department: 'ME', code: 'ME-STUD-26' }
];

async function createCodes() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing codes
    await DepartmentCode.deleteMany({});
    console.log('🗑️  Cleared existing codes');

    // Create new codes
    for (const codeData of departmentCodes) {
      await DepartmentCode.create({
        department: codeData.department,
        code: codeData.code,
        isActive: true
      });
      console.log(`✅ Created code for ${codeData.department}: ${codeData.code}`);
    }

    console.log('\n🎉 All department codes created successfully!');
    console.log('\n📋 Department Codes:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    departmentCodes.forEach(code => {
      console.log(`${code.department.padEnd(10)} → ${code.code}`);
    });
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

createCodes();
