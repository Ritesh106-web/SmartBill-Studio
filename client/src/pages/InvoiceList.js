import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, Eye, Download, Trash2, Plus } from 'lucide-react';
import { invoicesAPI } from '../utils/api';

const InvoiceList = () => {
  const [invoices, setInvoices] = useState([]);
  const [filteredInvoices, setFilteredInvoices] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState({ start: '', end: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadInvoices();
  }, []);

  useEffect(() => {
    filterInvoices();
  }, [invoices, searchTerm, dateFilter]);

  const loadInvoices = async () => {
    try {
      setLoading(true);
      const response = await invoicesAPI.getAll();
      setInvoices(response.data);
    } catch (error) {
      console.error('Error loading invoices:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterInvoices = () => {
    let filtered = [...invoices];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(invoice =>
        invoice.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Date filter
    if (dateFilter.start && dateFilter.end) {
      filtered = filtered.filter(invoice => {
        const invoiceDate = new Date(invoice.date);
        const startDate = new Date(dateFilter.start);
        const endDate = new Date(dateFilter.end);
        return invoiceDate >= startDate && invoiceDate <= endDate;
      });
    }

    setFilteredInvoices(filtered);
  };

  const deleteInvoice = async (id) => {
    if (window.confirm('Are you sure you want to delete this invoice?')) {
      try {
        await invoicesAPI.delete(id);
        loadInvoices();
      } catch (error) {
        console.error('Error deleting invoice:', error);
      }
    }
  };

  const downloadInvoice = (invoice) => {
    // This would integrate with the PDF generation logic
    console.log('Download invoice:', invoice.id);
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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Invoices</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage all your generated invoices
          </p>
        </div>
        <Link to="/generate" className="btn-primary flex items-center space-x-2">
          <Plus className="h-5 w-5" />
          <span>New Invoice</span>
        </Link>
      </div>

      {/* Filters */}
      <div className="card p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search invoices..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input pl-10"
            />
          </div>
          
          <div>
            <input
              type="date"
              placeholder="Start Date"
              value={dateFilter.start}
              onChange={(e) => setDateFilter(prev => ({ ...prev, start: e.target.value }))}
              className="input"
            />
          </div>
          
          <div>
            <input
              type="date"
              placeholder="End Date"
              value={dateFilter.end}
              onChange={(e) => setDateFilter(prev => ({ ...prev, end: e.target.value }))}
              className="input"
            />
          </div>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="card">
        {filteredInvoices.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-4 px-6 font-medium text-gray-600 dark:text-gray-400">
                    Invoice #
                  </th>
                  <th className="text-left py-4 px-6 font-medium text-gray-600 dark:text-gray-400">
                    Customer
                  </th>
                  <th className="text-left py-4 px-6 font-medium text-gray-600 dark:text-gray-400">
                    Date
                  </th>
                  <th className="text-left py-4 px-6 font-medium text-gray-600 dark:text-gray-400">
                    Items
                  </th>
                  <th className="text-left py-4 px-6 font-medium text-gray-600 dark:text-gray-400">
                    Amount
                  </th>
                  <th className="text-left py-4 px-6 font-medium text-gray-600 dark:text-gray-400">
                    Status
                  </th>
                  <th className="text-right py-4 px-6 font-medium text-gray-600 dark:text-gray-400">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.map((invoice) => (
                  <tr key={invoice.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="py-4 px-6">
                      <span className="font-medium text-gray-900 dark:text-white">
                        {invoice.invoiceNumber}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">
                          {invoice.customerName}
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          {invoice.customerPhone}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-gray-600 dark:text-gray-400">
                      {new Date(invoice.date).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-6 text-gray-600 dark:text-gray-400">
                      {invoice.items?.length || 0} items
                    </td>
                    <td className="py-4 px-6">
                      <span className="font-medium text-gray-900 dark:text-white">
                        ₹{invoice.grandTotal?.toLocaleString() || 0}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                        {invoice.status || 'Generated'}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => downloadInvoice(invoice)}
                          className="p-2 text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                          title="Download"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => deleteInvoice(invoice.id)}
                          className="p-2 text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="mx-auto h-12 w-12 text-gray-400 mb-4">
              <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No invoices found
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              {searchTerm || dateFilter.start || dateFilter.end
                ? 'No invoices match your search criteria.'
                : 'Get started by creating your first invoice.'}
            </p>
            <Link to="/generate" className="btn-primary inline-flex items-center space-x-2">
              <Plus className="h-4 w-4" />
              <span>Create Invoice</span>
            </Link>
          </div>
        )}
      </div>

      {/* Summary Stats */}
      {filteredInvoices.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card p-6 text-center">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {filteredInvoices.length}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Total Invoices</div>
          </div>
          
          <div className="card p-6 text-center">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              ₹{filteredInvoices.reduce((sum, inv) => sum + (inv.grandTotal || 0), 0).toLocaleString()}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Total Amount</div>
          </div>
          
          <div className="card p-6 text-center">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              ₹{filteredInvoices.length > 0 ? Math.round(filteredInvoices.reduce((sum, inv) => sum + (inv.grandTotal || 0), 0) / filteredInvoices.length).toLocaleString() : 0}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Average Amount</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InvoiceList;