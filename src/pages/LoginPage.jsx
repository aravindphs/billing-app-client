import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Form, Input, Button, Card, Typography, message } from 'antd';
import { MailOutlined, LockOutlined } from '@ant-design/icons';
import Logo from "../assets/logo.png"

const { Title, Text } = Typography;

const LoginPage = () => {
  const { loginUser } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values) => {
    setLoading(true);
    try {
      await loginUser(values.email, values.password);
      message.success('Login successful!');
      navigate('/dashboard');
    } catch (error) {
      message.error('Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #f9f9f9 0%, #fafafa 100%)',
        padding: '1rem',
      }}
    >
      <Card
        style={{
          width: 420,
          borderRadius: 16,
          boxShadow: '0 8px 20px rgba(0,0,0,0.06)',
          padding: '2rem 1.5rem',
        }}
      >
        {/* Logo + Title */}
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <Title level={2} style={{ marginBottom: 0 }}>
            Welcome Back
          </Title>
          <Text type="secondary">Log in to continue to your dashboard</Text>
        </div>

        {/* Login Form */}
        <Form
          name="login"
          onFinish={onFinish}
          layout="vertical"
          requiredMark={false}
        >
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Please enter your Email!' },
              { type: 'email', message: 'Enter a valid Email!' },
            ]}
          >
            <Input
              prefix={<MailOutlined style={{ color: '#aaa' }} />}
              placeholder="Enter your email"
              size="large"
            />
          </Form.Item>

          <Form.Item
            name="password"
            label="Password"
            rules={[{ required: true, message: 'Please enter your Password!' }]}
          >
            <Input.Password
              prefix={<LockOutlined style={{ color: '#aaa' }} />}
              placeholder="Enter your password"
              size="large"
            />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              block
              size="large"
              style={{ borderRadius: 8, fontWeight: 500 }}
            >
              Log In
            </Button>
          </Form.Item>

          <div style={{ textAlign: 'center', marginTop: '0.5rem' }}>
            <Text type="secondary">Don’t have an account? </Text>
            <Link to="/signup" style={{ fontWeight: 500 }}>
              Sign up now
            </Link>
          </div>
        </Form>
      </Card>
    </div>
  );
};

export default LoginPage;
