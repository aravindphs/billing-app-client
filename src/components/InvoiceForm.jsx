import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { fetchClients, createInvoice } from '../api';
import {
  Form,
  Button,
  Select,
  DatePicker,
  Input,
  InputNumber,
  Space,
  Card,
  Typography,
  message,
  Divider,
  Row,
  Col,
} from 'antd';
import { ArrowLeftOutlined, MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;
const { Option } = Select;

const InvoiceForm = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [clients, setClients] = useState([]);
  const [loadingClients, setLoadingClients] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadClients = async () => {
      try {
        const { data } = await fetchClients();
        setClients(data);
      } catch (error) {
        message.error("Failed to fetch clients.");
      } finally {
        setLoadingClients(false);
      }
    };
    loadClients();
  }, []);

  // 🔹 Watch items for live calculation
  const items = Form.useWatch("items", form) || [];

  const totals = useMemo(() => {
    let subtotal = 0;
    items.forEach((item) => {
      const qty = Number(item?.quantity || 0);
      const price = Number(item?.unitPrice || 0);
      subtotal += qty * price;
    });
    return {
      subtotal,
      total: subtotal, // you can add tax/discount later
    };
  }, [items]);

  const onFinish = async (values) => {
    setSubmitting(true);
    const numericItems = values.items.map(item => ({
      description: item.description,
      quantity: Number(item.quantity) || 1,
      unitPrice: Number(item.unitPrice) || 0,
    }));

    const total = numericItems.reduce((acc, item) => acc + (item.quantity * item.unitPrice), 0);

    const invoiceData = {
      clientId: values.clientId,
      dueDate: values.dueDate.toDate(),
      items: numericItems,
      total,
    };

    try {
      await createInvoice(invoiceData);
      message.success('Invoice created successfully!');
      navigate('/all-invoice');
    } catch (error) {
      message.error('Failed to create invoice.');
      setSubmitting(false);
    }
  };

  return (
    <Card
      style={{ maxWidth: 900, margin: "0 auto", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}
      title={
        <Space>
          <Link to="/all-invoice">
            <Button icon={<ArrowLeftOutlined />} type="link">Back to Invoices</Button>
          </Link>
          <Title level={4} style={{ margin: 0 }}>Invoice Details</Title>
        </Space>
      }
    >
      <Title level={3} style={{ marginBottom: 24 }}>
        Create New Invoice
      </Title>

      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        initialValues={{ items: [{ description: '', quantity: 1, unitPrice: 0 }] }}
      >
        <Row gutter={24}>
          <Col xs={24} md={12}>
            <Form.Item
              name="clientId"
              label="Client"
              rules={[{ required: true, message: 'Please select a client' }]}
            >
              <Select
                showSearch
                loading={loadingClients}
                placeholder="Select a client"
                optionFilterProp="children"
              >
                {clients.map(client => (
                  <Option key={client._id} value={client._id}>
                    {client.name}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} md={12}>
            <Form.Item
              name="dueDate"
              label="Due Date"
              rules={[{ required: true, message: 'Please select a due date' }]}
            >
              <DatePicker style={{ width: '100%' }} />
            </Form.Item>
          </Col>
        </Row>

        <Divider orientation="left">Invoice Items</Divider>

        <Form.List name="items">
          {(fields, { add, remove }) => (
            <>
              {fields.map(({ key, name, ...restField }) => (
                <Row gutter={16} key={key} align="middle" style={{ marginBottom: 8 }}>
                  <Col xs={24} md={12}>
                    <Form.Item
                      {...restField}
                      name={[name, 'description']}
                      rules={[{ required: true, message: 'Missing description' }]}
                    >
                      <Input placeholder="Service Description" />
                    </Form.Item>
                  </Col>
                  <Col xs={8} md={4}>
                    <Form.Item
                      {...restField}
                      name={[name, 'quantity']}
                      rules={[{ required: true, message: 'Missing Qty' }]}
                    >
                      <InputNumber min={1} placeholder="Qty" style={{ width: '100%' }} />
                    </Form.Item>
                  </Col>
                  <Col xs={8} md={6}>
                    <Form.Item
                      {...restField}
                      name={[name, 'unitPrice']}
                      rules={[{ required: true, message: 'Missing Price' }]}
                    >
                      <InputNumber
                        min={0}
                        placeholder="Unit Price"
                        style={{ width: '100%' }}
                        formatter={value => `$ ${value}`}
                        parser={value => value.replace(/\$\s?|(,*)/g, '')}
                      />
                    </Form.Item>
                  </Col>
                  <Col xs={8} md={2}>
                    <MinusCircleOutlined
                      style={{ fontSize: 18, color: "#ff4d4f" }}
                      onClick={() => remove(name)}
                    />
                  </Col>
                </Row>
              ))}

              <Form.Item>
                <Button
                  type="dashed"
                  onClick={() => add()}
                  block
                  icon={<PlusOutlined />}
                >
                  Add Line Item
                </Button>
              </Form.Item>
            </>
          )}
        </Form.List>

        {/* 🔹 Live totals preview */}
        <Divider />
        <Row justify="end">
          <Col xs={24} md={12}>
            <Card size="small" bordered style={{ background: "#fafafa" }}>
              <Row justify="space-between" style={{ marginBottom: 8 }}>
                <Text strong>Subtotal:</Text>
                <Text>${totals.subtotal.toFixed(2)}</Text>
              </Row>
              <Divider style={{ margin: "8px 0" }} />
              <Row justify="space-between">
                <Title level={5} style={{ margin: 0 }}>Total:</Title>
                <Title level={5} style={{ margin: 0 }}>${totals.total.toFixed(2)}</Title>
              </Row>
            </Card>
          </Col>
        </Row>

        <Divider />

        <Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            loading={submitting}
            block
            style={{ height: 45, fontSize: 16 }}
          >
            Create Invoice
          </Button>
        </Form.Item>
      </Form>
    </Card>
  );
};

export default InvoiceForm;
