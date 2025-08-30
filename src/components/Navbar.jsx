import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Layout, Menu, Button } from 'antd';

const { Header } = Layout;

const Navbar = () => {
  const { currentUser, logoutUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation(); // Hook to get the current URL path

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  // Define menu items for a logged-in user
  const loggedInItems = [
    { key: '/dashboard', label: <Link to="/dashboard">Dashboard</Link> },
    { key: '/create-invoice', label: <Link to="/all-invoice">Manage Invoice</Link> }
  ];

  return (
    <Header style={{ display: 'flex', alignItems: 'center', padding: '0 20px', backgroundColor: '#fff' }}>
      {/* App Title */}
      <div className="logo" style={{ color: '#1890ff', fontWeight: 'bold', fontSize: '1.2rem', marginRight: 'auto' }}>
        <Link to="/dashboard">Billing App</Link>
      </div>

      {currentUser ? (
        // --- VIEW WHEN LOGGED IN ---
        <>
          <Menu
            theme="light"
            mode="horizontal"
            selectedKeys={[location.pathname]} // Automatically highlights the current page
            items={loggedInItems}
            style={{ borderBottom: 'none', minWidth: '250px' }}
          />
          <Button type="primary" onClick={handleLogout} style={{ marginLeft: '16px' }}>
            Log Out
          </Button>
        </>
      ) : (
        // --- VIEW WHEN LOGGED OUT ---
        <div>
          <Button type="default" style={{ marginRight: '10px' }}>
            <Link to="/login">Log In</Link>
          </Button>
          <Button type="primary">
            <Link to="/signup">Sign Up</Link>
          </Button>
        </div>
      )}
    </Header>
  );
};

export default Navbar;