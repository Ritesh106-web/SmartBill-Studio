const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { create, getById, getAll, update, deleteById, tables } = require('../utils/database');

const router = express.Router();

// Get all invoices
router.get('/', async (req, res) => {
  try {
    const { search, startDate, endDate } = req.query;
    let invoices = await getAll(tables.INVOICES);
    
    // Filter by search term
    if (search) {
      invoices = invoices.filter(invoice => 
        invoice.customerName.toLowerCase().includes(search.toLowerCase()) ||
        invoice.invoiceNumber.toLowerCase().includes(search.toLowerCase())
      );
    }
    
    // Filter by date range
    if (startDate && endDate) {
      invoices = invoices.filter(invoice => {
        const invoiceDate = new Date(invoice.date);
        return invoiceDate >= new Date(startDate) && invoiceDate <= new Date(endDate);
      });
    }
    
    res.json(invoices.sort((a, b) => new Date(b.date) - new Date(a.date)));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get invoice by ID
router.get('/:id', async (req, res) => {
  try {
    const invoice = await getById(tables.INVOICES, req.params.id);
    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }
    res.json(invoice);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new invoice
router.post('/', async (req, res) => {
  try {
    const { 
      templateId, 
      customerName, 
      customerPhone, 
      customerAddress, 
      items, 
      subtotal, 
      taxAmount, 
      discountAmount, 
      grandTotal 
    } = req.body;
    
    if (!templateId || !customerName || !items || items.length === 0) {
      return res.status(400).json({ error: 'Required fields missing' });
    }

    // Generate invoice number
    const invoiceNumber = `INV-${Date.now()}`;
    
    const invoice = {
      id: uuidv4(),
      invoiceNumber,
      templateId,
      customerName,
      customerPhone: customerPhone || '',
      customerAddress: customerAddress || '',
      items,
      subtotal: subtotal || 0,
      taxAmount: taxAmount || 0,
      discountAmount: discountAmount || 0,
      grandTotal: grandTotal || 0,
      date: new Date().toISOString().split('T')[0],
      status: 'generated'
    };

    await create(tables.INVOICES, invoice);
    res.status(201).json(invoice);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update invoice
router.put('/:id', async (req, res) => {
  try {
    const updates = { ...req.body };
    delete updates.id; // Don't allow ID updates
    
    const updatedInvoice = await update(tables.INVOICES, req.params.id, updates);
    res.json(updatedInvoice);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete invoice
router.delete('/:id', async (req, res) => {
  try {
    await deleteById(tables.INVOICES, req.params.id);
    res.json({ message: 'Invoice deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;