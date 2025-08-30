import React, { useState, useEffect } from 'react';
import { fetchInvoices } from '../api';
import { Link } from 'react-router-dom';

const InvoiceList = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadInvoices = async () => {
      try {
        const { data } = await fetchInvoices();
        setInvoices(data);
      } finally {
        setLoading(false);
      }
    };
    loadInvoices();
  }, []);
  
  if (loading) return <p>Loading invoices...</p>;

  return (
    <div className="invoice-list">
      <h3>All Invoices</h3>
      <table>
        {/* ... table headers ... */}
        <tbody>
          {invoices.map(invoice => (
            <tr key={invoice._id}>
              <td>{invoice.clientName}</td>
              <td>{new Date(invoice.issueDate).toLocaleDateString()}</td>
              <td>{new Date(invoice.dueDate).toLocaleDateString()}</td>
              <td>${invoice.total.toFixed(2)}</td>
              <td>{invoice.status}</td>
              <td><Link to={`/invoice/${invoice._id}`}>View</Link></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
export default InvoiceList;