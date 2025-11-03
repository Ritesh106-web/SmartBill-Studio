const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Mock data for demo
let mockData = {
  templates: [],
  invoices: [],
  shopSettings: {
    id: 'default-shop-settings',
    shopName: 'Demo Shop',
    address: '123 Main Street',
    phone: '9876543210',
    email: 'demo@shop.com',
    gstin: '22AAAAA0000A1Z5',
    logo: '',
    defaultTax: 18,
    defaultDiscount: 0,
    theme: 'light',
    language: 'en',
    upiId: 'demo@upi'
  }
};

app.use(cors());
app.use(express.json());

// Templates
app.get('/api/templates', (req, res) => res.json(mockData.templates));
app.post('/api/templates', (req, res) => {
  const template = { ...req.body, id: Date.now().toString(), createdAt: new Date().toISOString() };
  mockData.templates.push(template);
  res.json(template);
});

// Invoices
app.get('/api/invoices', (req, res) => res.json(mockData.invoices));
app.post('/api/invoices', (req, res) => {
  const invoice = { ...req.body, id: Date.now().toString(), createdAt: new Date().toISOString() };
  mockData.invoices.push(invoice);
  res.json(invoice);
});

// Shop settings
app.get('/api/shop', (req, res) => res.json(mockData.shopSettings));
app.put('/api/shop', (req, res) => {
  mockData.shopSettings = { ...mockData.shopSettings, ...req.body };
  res.json(mockData.shopSettings);
});

module.exports = app;