import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Form, Input, Button, Card, Typography, message } from 'antd';
import { MailOutlined, LockOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const SignUpPage = () => {
  const { signupUser } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values) => {
    setLoading(true);
    try {
      await signupUser(values.email, values.password);
      message.success('Account created successfully!');
      navigate('/dashboard');
    } catch (error) {
      message.error('Failed to sign up. The email may already be in use.');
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
          {/* Replace src with your logo file path */}
          <Title level={2} style={{ marginBottom: 0 }}>
            Create Account
          </Title>
          <Text type="secondary">Sign up to get started with your dashboard</Text>
        </div>

        {/* Signup Form */}
        <Form
          name="signup"
          onFinish={onFinish}
          layout="vertical"
          requiredMark={false}
        >
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Please input your Email!' },
              { type: 'email', message: 'The input is not a valid Email!' },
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
            rules={[
              { required: true, message: 'Please input your Password!' },
              { min: 6, message: 'Password must be at least 6 characters!' },
            ]}
          >
            <Input.Password
              prefix={<LockOutlined style={{ color: '#aaa' }} />}
              placeholder="Enter your password"
              size="large"
            />
          </Form.Item>

          <Form.Item
            name="confirm"
            label="Confirm Password"
            dependencies={['password']}
            hasFeedback
            rules={[
              { required: true, message: 'Please confirm your password!' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('password') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(
                    new Error('The two passwords that you entered do not match!')
                  );
                },
              }),
            ]}
          >
            <Input.Password
              prefix={<LockOutlined style={{ color: '#aaa' }} />}
              placeholder="Re-enter your password"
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
              style={{
                borderRadius: 8,
                fontWeight: 500,
              }}
            >
              Sign Up
            </Button>
          </Form.Item>

          <div style={{ textAlign: 'center', marginTop: '0.5rem' }}>
            <Text type="secondary">Already have an account? </Text>
            <Link to="/login" style={{ fontWeight: 500 }}>
              Log in now
            </Link>
          </div>
        </Form>
      </Card>
    </div>
  );
};

export default SignUpPage;
