import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';

import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import TemplateDesigner from './pages/TemplateDesigner';
import InvoiceGenerator from './pages/InvoiceGenerator';
import InvoiceList from './pages/InvoiceList';
import ShopSettings from './pages/ShopSettings';

function App() {
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    if (!darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  return (
    <DndProvider backend={HTML5Backend}>
      <Router>
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
          <Navbar darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
          <main className="container mx-auto px-4 py-8">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/templates" element={<TemplateDesigner />} />
              <Route path="/templates/new" element={<TemplateDesigner />} />
              <Route path="/templates/:id" element={<TemplateDesigner />} />
              <Route path="/generate" element={<InvoiceGenerator />} />
              <Route path="/invoices" element={<InvoiceList />} />
              <Route path="/settings" element={<ShopSettings />} />
            </Routes>
          </main>
        </div>
      </Router>
    </DndProvider>
  );
}

export default App;