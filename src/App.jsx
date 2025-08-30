import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

import LoginPage from './pages/LoginPage';
import SignUpPage from './pages/SignUpPage';
import InvoiceDetailPage from './components/InvoiceDetailPage';

import ClientManager from './components/ClientManager';
import InvoiceList from './components/InvoiceList';
import InvoiceForm from './components/InvoiceForm';

const DashboardPage = () => (
  <div>
    <h1>Dashboard</h1>
    <ClientManager />
  </div>
);

function App() {
  return (
    <AuthProvider>
      <Router>
        <Navbar />
        <div className="container">
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignUpPage />} />

            {/* Protected Routes */}
            <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
            <Route path="/all-invoice" element={<ProtectedRoute><InvoiceList /></ProtectedRoute>} />
            <Route path="/create-invoice" element={<ProtectedRoute><InvoiceForm /></ProtectedRoute>} />
            <Route path="/invoice/:invoiceId" element={<ProtectedRoute><InvoiceDetailPage /></ProtectedRoute>} />
            
            {/* Default Route */}
            <Route path="/" element={<LoginPage />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;