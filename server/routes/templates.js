const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { create, getById, getAll, update, deleteById, tables } = require('../utils/database');

const router = express.Router();

// Get all templates
router.get('/', async (req, res) => {
  try {
    const templates = await getAll(tables.TEMPLATES);
    res.json(templates);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get template by ID
router.get('/:id', async (req, res) => {
  try {
    const template = await getById(tables.TEMPLATES, req.params.id);
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }
    res.json(template);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new template
router.post('/', async (req, res) => {
  try {
    const { name, design, isDefault = false } = req.body;
    
    if (!name || !design) {
      return res.status(400).json({ error: 'Name and design are required' });
    }

    const template = {
      id: uuidv4(),
      name,
      design,
      isDefault
    };

    await create(tables.TEMPLATES, template);
    res.status(201).json(template);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update template
router.put('/:id', async (req, res) => {
  try {
    const { name, design, isDefault } = req.body;
    const updates = {};
    
    if (name) updates.name = name;
    if (design) updates.design = design;
    if (isDefault !== undefined) updates.isDefault = isDefault;

    const updatedTemplate = await update(tables.TEMPLATES, req.params.id, updates);
    res.json(updatedTemplate);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete template
router.delete('/:id', async (req, res) => {
  try {
    await deleteById(tables.TEMPLATES, req.params.id);
    res.json({ message: 'Template deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;