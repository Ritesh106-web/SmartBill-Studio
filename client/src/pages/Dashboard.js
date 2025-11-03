import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, FileText, Receipt, TrendingUp, Users } from 'lucide-react';
import { templatesAPI, invoicesAPI } from '../utils/api';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalTemplates: 0,
    totalInvoices: 0,
    thisMonthInvoices: 0,
    totalRevenue: 0
  });
  const [recentInvoices, setRecentInvoices] = useState([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [templatesRes, invoicesRes] = await Promise.all([
        templatesAPI.getAll(),
        invoicesAPI.getAll()
      ]);

      const templates = templatesRes.data;
      const invoices = invoicesRes.data;

      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();
      
      const thisMonthInvoices = invoices.filter(invoice => {
        const invoiceDate = new Date(invoice.date);
        return invoiceDate.getMonth() === currentMonth && invoiceDate.getFullYear() === currentYear;
      });

      const totalRevenue = invoices.reduce((sum, invoice) => sum + (invoice.grandTotal || 0), 0);

      setStats({
        totalTemplates: templates.length,
        totalInvoices: invoices.length,
        thisMonthInvoices: thisMonthInvoices.length,
        totalRevenue
      });

      setRecentInvoices(invoices.slice(0, 5));
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
  };

  const statCards = [
    {
      title: 'Total Templates',
      value: stats.totalTemplates,
      icon: FileText,
      color: 'bg-blue-500',
      link: '/templates'
    },
    {
      title: 'Total Invoices',
      value: stats.totalInvoices,
      icon: Receipt,
      color: 'bg-green-500',
      link: '/invoices'
    },
    {
      title: 'This Month',
      value: stats.thisMonthInvoices,
      icon: TrendingUp,
      color: 'bg-purple-500'
    },
    {
      title: 'Total Revenue',
      value: `₹${stats.totalRevenue.toLocaleString()}`,
      icon: Users,
      color: 'bg-orange-500'
    }
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Welcome to SmartBill Studio - Create, Customize, and Generate Invoices
          </p>
        </div>
        <Link to="/generate" className="btn-primary flex items-center space-x-2">
          <Plus className="h-5 w-5" />
          <span>New Invoice</span>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <div key={index} className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  {stat.title}
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                  {stat.value}
                </p>
              </div>
              <div className={`p-3 rounded-lg ${stat.color}`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
            </div>
            {stat.link && (
              <Link
                to={stat.link}
                className="text-primary-600 hover:text-primary-700 text-sm font-medium mt-4 inline-block"
              >
                View all →
              </Link>
            )}
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link to="/templates" className="card p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <FileText className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Design Templates</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Create custom invoice layouts
              </p>
            </div>
          </div>
        </Link>

        <Link to="/generate" className="card p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
              <Receipt className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Generate Invoice</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Create new invoices quickly
              </p>
            </div>
          </div>
        </Link>

        <Link to="/settings" className="card p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-lg">
              <Users className="h-6 w-6 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Shop Settings</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Configure your shop details
              </p>
            </div>
          </div>
        </Link>
      </div>

      {/* Recent Invoices */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Recent Invoices</h2>
          <Link to="/invoices" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
            View all →
          </Link>
        </div>
        
        {recentInvoices.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400">
                    Invoice #
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400">
                    Customer
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400">
                    Date
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody>
                {recentInvoices.map((invoice) => (
                  <tr key={invoice.id} className="border-b border-gray-100 dark:border-gray-800">
                    <td className="py-3 px-4 font-medium text-gray-900 dark:text-white">
                      {invoice.invoiceNumber}
                    </td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-400">
                      {invoice.customerName}
                    </td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-400">
                      {new Date(invoice.date).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4 font-medium text-gray-900 dark:text-white">
                      ₹{invoice.grandTotal?.toLocaleString() || 0}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8">
            <Receipt className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400">No invoices yet</p>
            <Link to="/generate" className="btn-primary mt-4 inline-flex items-center space-x-2">
              <Plus className="h-4 w-4" />
              <span>Create First Invoice</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;