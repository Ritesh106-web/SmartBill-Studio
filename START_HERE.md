# 🚀 SmartBill Studio - Quick Start Guide

## Step 1: Install Node.js
Download and install Node.js 16+ from https://nodejs.org

## Step 2: Install Dependencies
```bash
npm install
cd server && npm install
cd ../client && npm install
cd ..
```

## Step 3: Start Development
```bash
npm run dev
```

This will start:
- Backend API: http://localhost:5000
- Frontend App: http://localhost:3000

## ✅ What's Ready
- Mock database (no AWS setup needed)
- Complete UI with all features
- PDF generation
- Template designer
- Invoice generator

## 🔧 AWS Setup (Optional)
To use real AWS services, update `server/.env` with your AWS credentials.

## 📱 Features to Test
1. **Dashboard** - View stats and recent invoices
2. **Templates** - Create custom invoice layouts
3. **Generate** - Create new invoices
4. **Invoices** - View and manage all invoices
5. **Settings** - Configure shop details

## 🎯 Demo Flow
1. Go to Settings → Set up shop details
2. Go to Templates → Create a template
3. Go to Generate → Create an invoice
4. Download PDF or share via WhatsApp

## 🆘 Need Help?
- Check console for errors
- Ensure all dependencies are installed
- Verify Node.js version: `node --version`