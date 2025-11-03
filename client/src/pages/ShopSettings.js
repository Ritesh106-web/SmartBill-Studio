import React, { useState, useEffect } from 'react';
import { Save, Upload, Trash2, Globe, Palette } from 'lucide-react';
import { shopAPI, uploadAPI } from '../utils/api';

const ShopSettings = () => {
  const [settings, setSettings] = useState({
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
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [logoUploading, setLogoUploading] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const response = await shopAPI.getSettings();
      setSettings(response.data);
    } catch (error) {
      console.error('Error loading settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setSettings(prev => ({ ...prev, [field]: value }));
  };

  const handleLogoUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setLogoUploading(true);
    try {
      const response = await uploadAPI.uploadLogo(file);
      setSettings(prev => ({ ...prev, logo: response.data.url }));
    } catch (error) {
      console.error('Error uploading logo:', error);
      alert(error.message || 'Error uploading logo. Please try again.');
    } finally {
      setLogoUploading(false);
    }
  };

  const removeLogo = async () => {
    if (settings.logo) {
      try {
        // Extract key from URL for deletion
        const key = settings.logo.split('/').pop();
        await uploadAPI.deleteFile(key);
        setSettings(prev => ({ ...prev, logo: '' }));
      } catch (error) {
        console.error('Error removing logo:', error);
      }
    }
  };

  const saveSettings = async () => {
    try {
      setSaving(true);
      await shopAPI.updateSettings(settings);
      alert('Settings saved successfully!');
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('Error saving settings. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Shop Settings</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Configure your shop details and preferences
          </p>
        </div>
        <button
          onClick={saveSettings}
          disabled={saving}
          className="btn-primary flex items-center space-x-2"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? 'Saving...' : 'Save Settings'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Shop Information */}
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center space-x-2">
            <Globe className="h-5 w-5" />
            <span>Shop Information</span>
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Shop Name
              </label>
              <input
                type="text"
                value={settings.shopName}
                onChange={(e) => handleInputChange('shopName', e.target.value)}
                className="input"
                placeholder="Enter your shop name"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Address
              </label>
              <textarea
                value={settings.address}
                onChange={(e) => handleInputChange('address', e.target.value)}
                className="input"
                rows="3"
                placeholder="Enter your shop address"
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={settings.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  className="input"
                  placeholder="Phone number"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={settings.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className="input"
                  placeholder="Email address"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                GSTIN
              </label>
              <input
                type="text"
                value={settings.gstin}
                onChange={(e) => handleInputChange('gstin', e.target.value)}
                className="input"
                placeholder="GST Identification Number"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                UPI ID (for QR payments)
              </label>
              <input
                type="text"
                value={settings.upiId}
                onChange={(e) => handleInputChange('upiId', e.target.value)}
                className="input"
                placeholder="your-upi@bank"
              />
            </div>
          </div>
        </div>

        {/* Logo & Branding */}
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center space-x-2">
            <Palette className="h-5 w-5" />
            <span>Logo & Branding</span>
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Shop Logo
              </label>
              
              {settings.logo ? (
                <div className="flex items-center space-x-4">
                  <img
                    src={settings.logo}
                    alt="Shop Logo"
                    className="w-20 h-20 object-cover rounded border border-gray-300 dark:border-gray-600"
                  />
                  <div className="flex flex-col space-y-2">
                    <label className={`btn-secondary cursor-pointer ${logoUploading ? 'opacity-50 cursor-not-allowed' : ''}`}>
                      <Upload className="h-4 w-4 mr-2" />
                      {logoUploading ? 'Uploading...' : 'Change Logo'}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        disabled={logoUploading}
                        className="hidden"
                      />
                    </label>
                    <button
                      onClick={removeLogo}
                      className="btn-secondary text-red-600 hover:text-red-700 flex items-center space-x-2"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              ) : (
                <label className={`flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 dark:border-gray-600 border-dashed rounded-lg cursor-pointer bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 ${logoUploading ? 'opacity-50 cursor-not-allowed' : ''}`}>
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <Upload className="w-8 h-8 mb-4 text-gray-500 dark:text-gray-400" />
                    <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">
                      <span className="font-semibold">{logoUploading ? 'Uploading...' : 'Click to upload'}</span> your logo
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">PNG, JPG or JPEG (MAX. 5MB)</p>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    disabled={logoUploading}
                    className="hidden"
                  />
                </label>
              )}
            </div>
            
            {settings.logo && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Logo Size: {settings.logoSize}px
                  </label>
                  <input
                    type="range"
                    min="40"
                    max="150"
                    value={settings.logoSize}
                    onChange={(e) => handleInputChange('logoSize', parseInt(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Logo Position
                  </label>
                  <select
                    value={settings.logoPosition}
                    onChange={(e) => handleInputChange('logoPosition', e.target.value)}
                    className="input"
                  >
                    <option value="left">Left</option>
                    <option value="center">Center</option>
                    <option value="right">Right</option>
                  </select>
                </div>
              </>
            )}
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Language
              </label>
              <select
                value={settings.language}
                onChange={(e) => handleInputChange('language', e.target.value)}
                className="input"
              >
                <option value="en">English</option>
                <option value="hi">Hindi</option>
                <option value="kn">Kannada</option>
              </select>
            </div>
          </div>
        </div>

        {/* Default Values */}
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Default Values</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Default Tax Rate (%)
              </label>
              <input
                type="number"
                value={settings.defaultTax}
                onChange={(e) => handleInputChange('defaultTax', parseFloat(e.target.value) || 0)}
                className="input"
                placeholder="18"
                min="0"
                max="100"
                step="0.01"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Default Discount (%)
              </label>
              <input
                type="number"
                value={settings.defaultDiscount}
                onChange={(e) => handleInputChange('defaultDiscount', parseFloat(e.target.value) || 0)}
                className="input"
                placeholder="0"
                min="0"
                max="100"
                step="0.01"
              />
            </div>
          </div>
        </div>

        {/* App Preferences */}
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">App Preferences</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Theme
              </label>
              <select
                value={settings.theme}
                onChange={(e) => handleInputChange('theme', e.target.value)}
                className="input"
              >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
                <option value="auto">Auto (System)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Save Button (Mobile) */}
      <div className="lg:hidden">
        <button
          onClick={saveSettings}
          disabled={saving}
          className="w-full btn-primary flex items-center justify-center space-x-2"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? 'Saving...' : 'Save Settings'}</span>
        </button>
      </div>
    </div>
  );
};

export default ShopSettings;