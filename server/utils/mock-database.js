// Mock database for local development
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

const mockDB = {
  create: async (tableName, item) => {
    const collection = getCollection(tableName);
    collection.push({ ...item, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
    return Promise.resolve();
  },
  
  getById: async (tableName, id) => {
    const collection = getCollection(tableName);
    return Promise.resolve(collection.find(item => item.id === id));
  },
  
  getAll: async (tableName) => {
    const collection = getCollection(tableName);
    return Promise.resolve([...collection]);
  },
  
  update: async (tableName, id, updates) => {
    const collection = getCollection(tableName);
    const index = collection.findIndex(item => item.id === id);
    if (index !== -1) {
      collection[index] = { ...collection[index], ...updates, updatedAt: new Date().toISOString() };
      return Promise.resolve(collection[index]);
    }
    return Promise.resolve(null);
  },
  
  deleteById: async (tableName, id) => {
    const collection = getCollection(tableName);
    const index = collection.findIndex(item => item.id === id);
    if (index !== -1) {
      collection.splice(index, 1);
    }
    return Promise.resolve();
  }
};

function getCollection(tableName) {
  if (tableName.includes('templates')) return mockData.templates;
  if (tableName.includes('invoices')) return mockData.invoices;
  if (tableName.includes('shop-settings')) return [mockData.shopSettings];
  return [];
}

module.exports = mockDB;