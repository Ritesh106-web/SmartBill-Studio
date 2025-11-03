#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 SmartBill Studio Setup Script');
console.log('================================\n');

// Check if Node.js version is compatible
const nodeVersion = process.version;
const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);

if (majorVersion < 16) {
  console.error('❌ Node.js 16 or higher is required. Current version:', nodeVersion);
  process.exit(1);
}

console.log('✅ Node.js version check passed:', nodeVersion);

// Install dependencies
console.log('\n📦 Installing dependencies...');

try {
  console.log('Installing root dependencies...');
  execSync('npm install', { stdio: 'inherit' });
  
  console.log('Installing server dependencies...');
  execSync('cd server && npm install', { stdio: 'inherit' });
  
  console.log('Installing client dependencies...');
  execSync('cd client && npm install', { stdio: 'inherit' });
  
  console.log('✅ All dependencies installed successfully!');
} catch (error) {
  console.error('❌ Error installing dependencies:', error.message);
  process.exit(1);
}

// Create .env file if it doesn't exist
const envPath = path.join(__dirname, 'server', '.env');
const envExamplePath = path.join(__dirname, 'server', '.env.example');

if (!fs.existsSync(envPath)) {
  console.log('\n⚙️ Creating environment file...');
  try {
    fs.copyFileSync(envExamplePath, envPath);
    console.log('✅ Created server/.env file');
    console.log('⚠️  Please update server/.env with your AWS credentials');
  } catch (error) {
    console.error('❌ Error creating .env file:', error.message);
  }
}

// Create AWS setup instructions
console.log('\n🔧 AWS Setup Required:');
console.log('=====================');
console.log('1. Create DynamoDB tables:');
console.log('   aws dynamodb create-table --cli-input-json file://aws-config/dynamodb-tables.json');
console.log('\n2. Create S3 bucket:');
console.log('   aws s3 mb s3://your-bucket-name');
console.log('   aws s3api put-bucket-cors --bucket your-bucket-name --cors-configuration file://aws-config/s3-cors.json');
console.log('\n3. Update server/.env with your AWS credentials');

console.log('\n🎉 Setup completed!');
console.log('==================');
console.log('To start development:');
console.log('  npm run dev');
console.log('\nTo start individual services:');
console.log('  npm run server  (Backend API)');
console.log('  npm run client  (Frontend React app)');
console.log('\nFor more information, see README.md');