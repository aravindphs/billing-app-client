import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchInvoice, sendInvoiceEmail, downloadInvoicePDF } from '../api';
import {
  Card,
  Spin,
  Result,
  Button,
  Typography,
  Descriptions,
  Tag,
  Table,
  Space,
  message,
  Row,
  Col,
  Divider
} from 'antd';
import {
  SendOutlined,
  DownloadOutlined,
  ArrowLeftOutlined,
  MailOutlined,
  FilePdfOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;

const InvoiceDetailPage = () => {
  const { invoiceId } = useParams();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    const getInvoice = async () => {
      try {
        const { data } = await fetchInvoice(invoiceId);
        setInvoice(data);
      } catch (error) {
        message.error("Failed to fetch invoice details.");
      } finally {
        setLoading(false);
      }
    };
    getInvoice();
  }, [invoiceId]);

  const handleSendEmail = async () => {
    setIsSending(true);
    try {
      const { data } = await sendInvoiceEmail(invoiceId);
      message.success(data.message);
      const { data: updatedInvoice } = await fetchInvoice(invoiceId);
      setInvoice(updatedInvoice);
    } catch (error) {
      message.error("Failed to send email.");
    } finally {
      setIsSending(false);
    }
  };

  const handleDownloadPDF = async () => {
  setIsDownloading(true);
  try {
    const { data } = await downloadInvoicePDF(invoiceId); // data is a Blob
    const url = window.URL.createObjectURL(data);
    const link = document.createElement('a');
    link.href = url;
    link.download = `invoice-${invoiceId}.pdf`; // filename
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error(error);
    message.error('Failed to download PDF.');
  } finally {
    setIsDownloading(false);
  }
};




  const getStatusColor = (status) => {
    switch (status) {
      case 'Paid': return 'success';
      case 'Sent': return 'processing';
      case 'Overdue': return 'error';
      default: return 'default';
    }
  };

  const itemColumns = [
    { title: 'Description', dataIndex: 'description', key: 'description' },
    { title: 'Quantity', dataIndex: 'quantity', key: 'quantity', align: 'center' },
    { 
      title: 'Unit Price',
      dataIndex: 'unitPrice',
      key: 'unitPrice',
      align: 'right',
      render: (text) => `$${Number(text).toFixed(2)}`
    },
    {
      title: 'Total',
      key: 'total',
      align: 'right',
      render: (_, record) => `$${(record.quantity * record.unitPrice).toFixed(2)}`
    }
  ];

  if (loading) {
    return (
      <div style={{ display:'flex', justifyContent:'center', alignItems:'center', height:'80vh' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!invoice) {
    return (
      <Result
        status="404"
        title="404"
        subTitle="Sorry, the invoice you visited does not exist."
        extra={<Link to="/dashboard"><Button type="primary">Back to Dashboard</Button></Link>}
      />
    );
  }

  return (
    <Row justify="center" style={{ margin: '24px' }}>
      <Col xs={24} md={22} lg={20} xl={16}>
        <Card
          bordered={false}
          style={{ borderRadius: 12, boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}
          title={
            <Space>
              <Link to="/all-invoice">
                <Button icon={<ArrowLeftOutlined />} type="link">Back to Invoices</Button>
              </Link>
              <Title level={4} style={{ margin: 0 }}>Invoice Details</Title>
            </Space>
          }
          extra={
            <Space>
              <Button
                icon={<MailOutlined />}
                onClick={handleSendEmail}
                loading={isSending}
              >
                Send Email
              </Button>
              <Button
                type="primary"
                icon={<FilePdfOutlined />}
                onClick={handleDownloadPDF}
                loading={isDownloading}
              >
                Download PDF
              </Button>
            </Space>
          }
        >
          <Descriptions
            bordered
            column={1}
            size="middle"
            style={{ marginBottom: 24 }}
          >
            <Descriptions.Item label="Invoice #">{invoice._id}</Descriptions.Item>
            <Descriptions.Item label="Client Name">{invoice.clientName}</Descriptions.Item>
            <Descriptions.Item label="Issue Date">{new Date(invoice.issueDate).toLocaleDateString()}</Descriptions.Item>
            <Descriptions.Item label="Due Date">{new Date(invoice.dueDate).toLocaleDateString()}</Descriptions.Item>
            <Descriptions.Item label="Status">
              <Tag color={getStatusColor(invoice.status)}>
                {invoice.status.toUpperCase()}
              </Tag>
            </Descriptions.Item>
          </Descriptions>

          <Divider orientation="left">Items</Divider>

          <Table
            columns={itemColumns}
            dataSource={invoice.items.map((item, index) => ({ ...item, key: index }))}
            pagination={false}
            bordered
            size="middle"
          />

          <Row justify="end" style={{ marginTop: 24 }}>
            <Col>
              <Title level={3} style={{ margin: 0 }}>
                Total: ${invoice.total.toFixed(2)}
              </Title>
            </Col>
          </Row>
        </Card>
      </Col>
    </Row>
  );
};

export default InvoiceDetailPage;
