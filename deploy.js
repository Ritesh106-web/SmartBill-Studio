#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');

console.log('🚀 SmartBill Studio - Quick Deploy');
console.log('==================================\n');

// Check if vercel is installed
try {
  execSync('vercel --version', { stdio: 'ignore' });
  console.log('✅ Vercel CLI found');
} catch {
  console.log('📦 Installing Vercel CLI...');
  execSync('npm i -g vercel', { stdio: 'inherit' });
}

// Deploy to Vercel
console.log('\n🚀 Deploying to Vercel...');
try {
  execSync('vercel --prod', { stdio: 'inherit' });
  console.log('\n🎉 Deployment successful!');
  console.log('Your app is now live on Vercel');
} catch (error) {
  console.error('❌ Deployment failed:', error.message);
}