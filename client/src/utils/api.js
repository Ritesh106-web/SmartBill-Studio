import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || '/api';

// Load data from localStorage or use defaults
const loadData = () => {
  const saved = localStorage.getItem('smartbill-data');
  return saved ? JSON.parse(saved) : {
    templates: [],
    invoices: [],
    shopSettings: {
      id: 'default-shop-settings',
      shopName: '',
      address: '',
      phone: '',
      email: '',
      gstin: '',
      logo: '',
      logoSize: 80,
      logoPosition: 'center',
      defaultTax: 18,
      defaultDiscount: 0,
      theme: 'light',
      language: 'en',
      upiId: ''
    }
  };
};

const mockData = loadData();

// Save data to localStorage
const saveData = () => {
  localStorage.setItem('smartbill-data', JSON.stringify(mockData));
};

// Mock API for production
const mockAPI = {
  get: (url) => {
    if (url.includes('/templates')) return Promise.resolve({ data: mockData.templates });
    if (url.includes('/invoices')) return Promise.resolve({ data: mockData.invoices });
    if (url.includes('/shop')) return Promise.resolve({ data: mockData.shopSettings });
    return Promise.reject(new Error('Not found'));
  },
  post: (url, data) => {
    if (url.includes('/templates')) {
      const template = { ...data, id: Date.now().toString(), createdAt: new Date().toISOString() };
      mockData.templates.push(template);
      saveData();
      return Promise.resolve({ data: template });
    }
    if (url.includes('/invoices')) {
      const invoice = { ...data, id: Date.now().toString(), createdAt: new Date().toISOString() };
      mockData.invoices.push(invoice);
      saveData();
      return Promise.resolve({ data: invoice });
    }
    return Promise.reject(new Error('Not found'));
  },
  put: (url, data) => {
    if (url.includes('/shop')) {
      mockData.shopSettings = { ...mockData.shopSettings, ...data };
      saveData();
      return Promise.resolve({ data: mockData.shopSettings });
    }
    return Promise.reject(new Error('Not found'));
  },
  delete: (url) => {
    const id = url.split('/').pop();
    if (url.includes('/templates')) {
      mockData.templates = mockData.templates.filter(t => t.id !== id);
      saveData();
      return Promise.resolve({ data: { message: 'Deleted' } });
    }
    if (url.includes('/invoices')) {
      mockData.invoices = mockData.invoices.filter(i => i.id !== id);
      saveData();
      return Promise.resolve({ data: { message: 'Deleted' } });
    }
    return Promise.reject(new Error('Not found'));
  }
};

// Use mock API in production
const apiClient = process.env.NODE_ENV === 'production' ? mockAPI : axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

const api = apiClient;

// Templates API
export const templatesAPI = {
  getAll: () => api.get('/templates'),
  getById: (id) => api.get(`/templates/${id}`),
  create: (template) => api.post('/templates', template),
  update: (id, template) => api.put(`/templates/${id}`, template),
  delete: (id) => api.delete(`/templates/${id}`),
};

// Invoices API
export const invoicesAPI = {
  getAll: (params = {}) => api.get('/invoices', { params }),
  getById: (id) => api.get(`/invoices/${id}`),
  create: (invoice) => api.post('/invoices', invoice),
  update: (id, invoice) => api.put(`/invoices/${id}`, invoice),
  delete: (id) => api.delete(`/invoices/${id}`),
};

// Shop Settings API
export const shopAPI = {
  getSettings: () => api.get('/shop'),
  updateSettings: (settings) => api.put('/shop', settings),
};

// Upload API
export const uploadAPI = {
  uploadLogo: (file) => {
    if (process.env.NODE_ENV === 'production') {
      // Mock file upload for production - convert to base64
      return new Promise((resolve, reject) => {
        if (!file) {
          reject(new Error('No file provided'));
          return;
        }
        
        // Check file size (5MB limit)
        if (file.size > 5 * 1024 * 1024) {
          reject(new Error('File size too large. Maximum 5MB allowed.'));
          return;
        }
        
        // Check file type
        if (!file.type.startsWith('image/')) {
          reject(new Error('Invalid file type. Only images are allowed.'));
          return;
        }
        
        const reader = new FileReader();
        reader.onload = (e) => {
          const base64Url = e.target.result;
          resolve({ data: { url: base64Url } });
        };
        reader.onerror = () => {
          reject(new Error('Failed to read file'));
        };
        reader.readAsDataURL(file);
      });
    } else {
      const formData = new FormData();
      formData.append('logo', file);
      return api.post('/upload/logo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    }
  },
  deleteFile: (key) => {
    if (process.env.NODE_ENV === 'production') {
      // Mock delete for production
      return Promise.resolve({ data: { message: 'File deleted' } });
    }
    return api.delete(`/upload/${encodeURIComponent(key)}`);
  },
};

export default api;