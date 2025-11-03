import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Minus, Download, Share, QrCode } from 'lucide-react';
import jsPDF from 'jspdf';
import QRCode from 'qrcode';
import { templatesAPI, invoicesAPI, shopAPI } from '../utils/api';

const InvoiceGenerator = () => {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState([]);
  const [shopSettings, setShopSettings] = useState({});
  const [invoice, setInvoice] = useState({
    templateId: '',
    customerName: '',
    customerPhone: '',
    customerAddress: '',
    items: [{ name: '', quantity: 1, price: 0, discount: 0, tax: 18 }],
    subtotal: 0,
    taxAmount: 0,
    discountAmount: 0,
    grandTotal: 0
  });

  useEffect(() => {
    loadTemplates();
    loadShopSettings();
  }, []);

  useEffect(() => {
    calculateTotals();
  }, [invoice.items]);

  const loadTemplates = async () => {
    try {
      const response = await templatesAPI.getAll();
      setTemplates(response.data);
      if (response.data.length > 0) {
        setInvoice(prev => ({ ...prev, templateId: response.data[0].id }));
      }
    } catch (error) {
      console.error('Error loading templates:', error);
    }
  };

  const loadShopSettings = async () => {
    try {
      const response = await shopAPI.getSettings();
      setShopSettings(response.data);
    } catch (error) {
      console.error('Error loading shop settings:', error);
    }
  };

  const calculateTotals = () => {
    let subtotal = 0;
    let totalTax = 0;
    let totalDiscount = 0;

    invoice.items.forEach(item => {
      const itemTotal = item.quantity * item.price;
      const itemDiscount = (itemTotal * item.discount) / 100;
      const itemAfterDiscount = itemTotal - itemDiscount;
      const itemTax = (itemAfterDiscount * item.tax) / 100;

      subtotal += itemTotal;
      totalDiscount += itemDiscount;
      totalTax += itemTax;
    });

    const grandTotal = subtotal - totalDiscount + totalTax;

    setInvoice(prev => ({
      ...prev,
      subtotal,
      taxAmount: totalTax,
      discountAmount: totalDiscount,
      grandTotal
    }));
  };

  const addItem = () => {
    setInvoice(prev => ({
      ...prev,
      items: [...prev.items, { name: '', quantity: 1, price: 0, discount: 0, tax: 18 }]
    }));
  };

  const removeItem = (index) => {
    setInvoice(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  const updateItem = (index, field, value) => {
    setInvoice(prev => ({
      ...prev,
      items: prev.items.map((item, i) => 
        i === index ? { ...item, [field]: value } : item
      )
    }));
  };

  const generatePDF = async () => {
    const pdf = new jsPDF();
    
    // Get selected template
    const selectedTemplate = templates.find(t => t.id === invoice.templateId);
    
    if (selectedTemplate && selectedTemplate.design.components.length > 0) {
      // Use template layout
      selectedTemplate.design.components.forEach(component => {
        const x = (component.position.x * 0.75) + 20; // Scale and offset
        const y = (component.position.y * 0.75) + 30;
        
        switch (component.type) {
          case 'logo':
            if (shopSettings.logo) {
              try {
                const size = (shopSettings.logoSize || 80) * 0.3;
                pdf.addImage(shopSettings.logo, 'JPEG', x, y, size, size);
              } catch (error) {
                console.log('Could not add logo:', error);
              }
            }
            break;
          case 'shopName':
            if (shopSettings.shopName) {
              pdf.setFontSize(20);
              pdf.text(shopSettings.shopName, x, y + 15);
            }
            break;
        }
      });
    } else {
      // Fallback to default layout
      let currentY = 20;
      
      if (shopSettings.logo) {
        try {
          const logoSize = (shopSettings.logoSize || 80) * 0.4;
          pdf.addImage(shopSettings.logo, 'JPEG', 20, currentY, logoSize, logoSize);
          currentY += logoSize + 10;
        } catch (error) {
          console.log('Could not add logo:', error);
        }
      }
      
      if (shopSettings.shopName) {
        pdf.setFontSize(20);
        pdf.text(shopSettings.shopName, 20, currentY);
        currentY += 15;
      }
    }
    
    let currentY = 100; // Start content below header
    
    pdf.setFontSize(12);
    
    if (shopSettings.address) {
      pdf.text(shopSettings.address, 20, currentY);
      currentY += 10;
    }
    
    if (shopSettings.phone) {
      pdf.text(`Phone: ${shopSettings.phone}`, 20, currentY);
      currentY += 10;
    }
    
    if (shopSettings.gstin) {
      pdf.text(`GSTIN: ${shopSettings.gstin}`, 20, currentY);
      currentY += 10;
    }
    
    // Add customer details
    currentY += 10;
    pdf.text('Bill To:', 20, currentY);
    currentY += 10;
    
    if (invoice.customerName) {
      pdf.text(invoice.customerName, 20, currentY);
      currentY += 10;
    }
    
    if (invoice.customerPhone) {
      pdf.text(invoice.customerPhone, 20, currentY);
      currentY += 10;
    }
    
    if (invoice.customerAddress) {
      pdf.text(invoice.customerAddress, 20, currentY);
      currentY += 10;
    }
    
    // Add invoice details
    const invoiceDetailsY = Math.max(currentY - 20, 85);
    pdf.text(`Invoice #: INV-${Date.now()}`, 120, invoiceDetailsY);
    pdf.text(`Date: ${new Date().toLocaleDateString()}`, 120, invoiceDetailsY + 10);
    
    // Add items table
    currentY = Math.max(currentY + 10, 140);
    let yPos = currentY;
    pdf.text('Item', 20, yPos);
    pdf.text('Qty', 80, yPos);
    pdf.text('Price', 110, yPos);
    pdf.text('Total', 150, yPos);
    
    yPos += 10;
    pdf.line(20, yPos, 180, yPos);
    yPos += 10;
    
    invoice.items.forEach(item => {
      const itemTotal = item.quantity * item.price;
      pdf.text(item.name, 20, yPos);
      pdf.text(item.quantity.toString(), 80, yPos);
      pdf.text(`₹${item.price}`, 110, yPos);
      pdf.text(`₹${itemTotal}`, 150, yPos);
      yPos += 10;
    });
    
    // Add totals
    yPos += 10;
    pdf.text(`Subtotal: ₹${invoice.subtotal.toFixed(2)}`, 120, yPos);
    yPos += 10;
    pdf.text(`Discount: ₹${invoice.discountAmount.toFixed(2)}`, 120, yPos);
    yPos += 10;
    pdf.text(`Tax: ₹${invoice.taxAmount.toFixed(2)}`, 120, yPos);
    yPos += 10;
    pdf.setFontSize(14);
    pdf.text(`Total: ₹${invoice.grandTotal.toFixed(2)}`, 120, yPos);
    
    // Add QR code if UPI ID exists
    if (shopSettings.upiId) {
      const upiString = `upi://pay?pa=${shopSettings.upiId}&am=${invoice.grandTotal}&cu=INR`;
      const qrCodeDataURL = await QRCode.toDataURL(upiString);
      pdf.addImage(qrCodeDataURL, 'PNG', 20, yPos + 20, 30, 30);
      pdf.setFontSize(10);
      pdf.text('Scan to Pay', 20, yPos + 55);
    }
    
    pdf.save(`invoice-${Date.now()}.pdf`);
  };

  const saveInvoice = async () => {
    try {
      await invoicesAPI.create(invoice);
      navigate('/invoices');
    } catch (error) {
      console.error('Error saving invoice:', error);
    }
  };

  const shareWhatsApp = () => {
    const message = `Invoice from ${shopSettings.shopName}\nCustomer: ${invoice.customerName}\nTotal: ₹${invoice.grandTotal.toFixed(2)}`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Generate Invoice</h1>
        <div className="flex items-center space-x-3">
          <button onClick={shareWhatsApp} className="btn-secondary flex items-center space-x-2">
            <Share className="h-4 w-4" />
            <span>Share</span>
          </button>
          <button onClick={generatePDF} className="btn-secondary flex items-center space-x-2">
            <Download className="h-4 w-4" />
            <span>Download PDF</span>
          </button>
          <button onClick={saveInvoice} className="btn-primary">
            Save Invoice
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Invoice Form */}
        <div className="space-y-6">
          {/* Template Selection */}
          <div className="card p-6">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Select Template</h3>
            <select
              value={invoice.templateId}
              onChange={(e) => setInvoice(prev => ({ ...prev, templateId: e.target.value }))}
              className="input"
            >
              <option value="">Select a template</option>
              {templates.map(template => (
                <option key={template.id} value={template.id}>
                  {template.name}
                </option>
              ))}
            </select>
          </div>

          {/* Customer Details */}
          <div className="card p-6">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Customer Details</h3>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Customer Name"
                value={invoice.customerName}
                onChange={(e) => setInvoice(prev => ({ ...prev, customerName: e.target.value }))}
                className="input"
              />
              <input
                type="text"
                placeholder="Phone Number"
                value={invoice.customerPhone}
                onChange={(e) => setInvoice(prev => ({ ...prev, customerPhone: e.target.value }))}
                className="input"
              />
              <textarea
                placeholder="Address"
                value={invoice.customerAddress}
                onChange={(e) => setInvoice(prev => ({ ...prev, customerAddress: e.target.value }))}
                className="input"
                rows="3"
              />
            </div>
          </div>

          {/* Items */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900 dark:text-white">Items</h3>
              <button onClick={addItem} className="btn-primary flex items-center space-x-2">
                <Plus className="h-4 w-4" />
                <span>Add Item</span>
              </button>
            </div>
            
            <div className="space-y-4">
              {invoice.items.map((item, index) => (
                <div key={index} className="grid grid-cols-12 gap-2 items-end">
                  <div className="col-span-4">
                    <input
                      type="text"
                      placeholder="Item name"
                      value={item.name}
                      onChange={(e) => updateItem(index, 'name', e.target.value)}
                      className="input"
                    />
                  </div>
                  <div className="col-span-2">
                    <input
                      type="number"
                      placeholder="Qty"
                      value={item.quantity}
                      onChange={(e) => updateItem(index, 'quantity', parseFloat(e.target.value) || 0)}
                      className="input"
                    />
                  </div>
                  <div className="col-span-2">
                    <input
                      type="number"
                      placeholder="Price"
                      value={item.price}
                      onChange={(e) => updateItem(index, 'price', parseFloat(e.target.value) || 0)}
                      className="input"
                    />
                  </div>
                  <div className="col-span-2">
                    <input
                      type="number"
                      placeholder="Discount %"
                      value={item.discount}
                      onChange={(e) => updateItem(index, 'discount', parseFloat(e.target.value) || 0)}
                      className="input"
                    />
                  </div>
                  <div className="col-span-1">
                    <input
                      type="number"
                      placeholder="Tax %"
                      value={item.tax}
                      onChange={(e) => updateItem(index, 'tax', parseFloat(e.target.value) || 0)}
                      className="input"
                    />
                  </div>
                  <div className="col-span-1">
                    <button
                      onClick={() => removeItem(index)}
                      className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Invoice Preview */}
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Invoice Preview</h3>
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded p-6 min-h-96">
            {/* Shop Header */}
            <div className="mb-6">
              <div className={`flex items-center gap-4 mb-4 ${
                shopSettings.logoPosition === 'left' ? 'justify-start' :
                shopSettings.logoPosition === 'right' ? 'justify-end' : 'justify-center'
              }`}>
                {shopSettings.logo && (
                  <img
                    src={shopSettings.logo}
                    alt="Shop Logo"
                    className="object-contain rounded-lg shadow-sm"
                    style={{ 
                      height: `${shopSettings.logoSize || 80}px`, 
                      width: `${shopSettings.logoSize || 80}px` 
                    }}
                  />
                )}
                {shopSettings.shopName && (
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {shopSettings.shopName}
                  </h2>
                )}
              </div>
              {shopSettings.address && (
                <p className="text-gray-600 dark:text-gray-400">{shopSettings.address}</p>
              )}
              <div className="text-gray-600 dark:text-gray-400">
                {shopSettings.phone && <span>Phone: {shopSettings.phone}</span>}
                {shopSettings.phone && shopSettings.gstin && <span> | </span>}
                {shopSettings.gstin && <span>GSTIN: {shopSettings.gstin}</span>}
              </div>
            </div>

            {/* Customer & Invoice Details */}
            <div className="grid grid-cols-2 gap-6 mb-6">
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Bill To:</h4>
                {invoice.customerName && (
                  <p className="text-gray-600 dark:text-gray-400">{invoice.customerName}</p>
                )}
                {invoice.customerPhone && (
                  <p className="text-gray-600 dark:text-gray-400">{invoice.customerPhone}</p>
                )}
                {invoice.customerAddress && (
                  <p className="text-gray-600 dark:text-gray-400">{invoice.customerAddress}</p>
                )}
                {!invoice.customerName && !invoice.customerPhone && !invoice.customerAddress && (
                  <p className="text-gray-400 italic">Customer details will appear here</p>
                )}
              </div>
              <div className="text-right">
                <p className="text-gray-600 dark:text-gray-400">Invoice #: INV-{Date.now()}</p>
                <p className="text-gray-600 dark:text-gray-400">Date: {new Date().toLocaleDateString()}</p>
              </div>
            </div>

            {/* Items Table */}
            <div className="mb-6">
              <table className="w-full border border-gray-300 dark:border-gray-600">
                <thead>
                  <tr className="bg-gray-100 dark:bg-gray-700">
                    <th className="border border-gray-300 dark:border-gray-600 p-2 text-left">Item</th>
                    <th className="border border-gray-300 dark:border-gray-600 p-2">Qty</th>
                    <th className="border border-gray-300 dark:border-gray-600 p-2">Price</th>
                    <th className="border border-gray-300 dark:border-gray-600 p-2">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.items.map((item, index) => (
                    <tr key={index}>
                      <td className="border border-gray-300 dark:border-gray-600 p-2">
                        {item.name || 'Item name'}
                      </td>
                      <td className="border border-gray-300 dark:border-gray-600 p-2 text-center">
                        {item.quantity}
                      </td>
                      <td className="border border-gray-300 dark:border-gray-600 p-2 text-center">
                        ₹{item.price}
                      </td>
                      <td className="border border-gray-300 dark:border-gray-600 p-2 text-center">
                        ₹{(item.quantity * item.price).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals */}
            <div className="text-right space-y-2">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>₹{invoice.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Discount:</span>
                <span>₹{invoice.discountAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Tax:</span>
                <span>₹{invoice.taxAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-lg border-t border-gray-300 dark:border-gray-600 pt-2">
                <span>Total:</span>
                <span>₹{invoice.grandTotal.toFixed(2)}</span>
              </div>
            </div>

            {/* QR Code */}
            {shopSettings.upiId && (
              <div className="mt-6 text-center">
                <QrCode className="h-8 w-8 mx-auto mb-2 text-gray-600 dark:text-gray-400" />
                <p className="text-sm text-gray-600 dark:text-gray-400">Scan to Pay</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceGenerator;