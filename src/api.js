import axios from 'axios';

// Create an Axios instance with a base URL for your server
const API = axios.create({
  baseURL:
    process.env.NODE_ENV === "development"
      ? "http://localhost:5001/api" // Local backend
      : "https://billing-app-server-ujut.onrender.com/api", // Render backend
});

/**
 * This is an interceptor. It's a powerful feature from Axios.
 * It will run on every single request made by this API instance.
 * Its job is to check if we have a token in localStorage (from login/signup)
 * and if we do, it adds it to the 'x-auth-token' header.
 * This is how your backend will securely identify the user.
 */
API.interceptors.request.use((req) => {
  if (localStorage.getItem('profile')) {
    const token = JSON.parse(localStorage.getItem('profile')).token;
    if (token) {
      req.headers['x-auth-token'] = token;
    }
  }
  return req;
});

// --- Authentication Routes ---
export const logIn = (formData) => API.post('/auth/login', formData);
export const signUp = (formData) => API.post('/auth/register', formData);

// --- Client Routes ---
export const fetchClients = () => API.get('/clients');
export const createClient = (newClient) => API.post('/clients', newClient);
export const updateClient = (id, updatedClient) => API.put(`/clients/${id}`, updatedClient);
export const deleteClient = (id) => API.delete(`/clients/${id}`);

// --- Invoice Routes ---
export const fetchInvoices = () => API.get('/invoices');
export const fetchInvoice = (id) => API.get(`/invoices/${id}`);
export const createInvoice = (newInvoice) => API.post('/invoices', newInvoice);
export const sendInvoiceEmail = (id) => API.post(`/invoices/${id}/send`);

// For the PDF, we need to handle the response as a blob of data
export const downloadInvoicePDF = (id) =>
  API.get(`/invoices/${id}/download`, { responseType: 'blob' });