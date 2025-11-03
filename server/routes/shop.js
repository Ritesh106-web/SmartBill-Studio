const express = require('express');
const { getById, update, create, tables } = require('../utils/database');

const router = express.Router();

const SHOP_SETTINGS_ID = 'default-shop-settings';

// Get shop settings
router.get('/', async (req, res) => {
  try {
    let settings = await getById(tables.SHOP_SETTINGS, SHOP_SETTINGS_ID);
    
    if (!settings) {
      // Create default settings if none exist
      settings = {
        id: SHOP_SETTINGS_ID,
        shopName: 'My Shop',
        address: '',
        phone: '',
        email: '',
        gstin: '',
        logo: '',
        defaultTax: 18,
        defaultDiscount: 0,
        theme: 'light',
        language: 'en',
        upiId: ''
      };
      await create(tables.SHOP_SETTINGS, settings);
    }
    
    res.json(settings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update shop settings
router.put('/', async (req, res) => {
  try {
    const updates = { ...req.body };
    delete updates.id; // Don't allow ID updates
    
    const updatedSettings = await update(tables.SHOP_SETTINGS, SHOP_SETTINGS_ID, updates);
    res.json(updatedSettings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;