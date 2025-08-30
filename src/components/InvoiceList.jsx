import React, { useState, useEffect, useMemo } from 'react';
import { fetchInvoices } from '../api';
import { useNavigate } from 'react-router-dom';
import {
  Table,
  Button,
  Typography,
  Card,
  Spin,
  Tag,
  message,
  Input,
  DatePicker,
  Space,
} from 'antd';
import { PlusOutlined, EyeOutlined, SearchOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

const InvoiceList = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [dateRange, setDateRange] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const loadInvoices = async () => {
      try {
        const { data } = await fetchInvoices();
        setInvoices(data);
      } catch (error) {
        message.error("Failed to fetch invoices.");
      } finally {
        setLoading(false);
      }
    };
    loadInvoices();
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Paid':
        return 'success';
      case 'Sent':
        return 'processing';
      case 'Draft':
        return 'default';
      case 'Overdue':
        return 'error';
      default:
        return 'default';
    }
  };

  const currencyFormatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  });

  // ✅ Filtered invoices based on search + date range
  const filteredInvoices = useMemo(() => {
    return invoices.filter((invoice) => {
      const matchSearch = invoice.clientName
        ?.toLowerCase()
        .includes(searchText.toLowerCase());

      const matchDate =
        dateRange.length === 0 ||
        (dayjs(invoice.issueDate).isAfter(dateRange[0].startOf('day')) &&
          dayjs(invoice.issueDate).isBefore(dateRange[1].endOf('day')));

      return matchSearch && matchDate;
    });
  }, [invoices, searchText, dateRange]);

  const columns = [
    {
      title: 'Client',
      dataIndex: 'clientName',
      key: 'clientName',
      sorter: (a, b) => a.clientName.localeCompare(b.clientName),
      ellipsis: true,
    },
    {
      title: 'Issue Date',
      dataIndex: 'issueDate',
      key: 'issueDate',
      render: (date) => dayjs(date).format('DD MMM YYYY'),
      sorter: (a, b) => new Date(a.issueDate) - new Date(b.issueDate),
    },
    {
      title: 'Due Date',
      dataIndex: 'dueDate',
      key: 'dueDate',
      render: (date) => dayjs(date).format('DD MMM YYYY'),
      sorter: (a, b) => new Date(a.dueDate) - new Date(b.dueDate),
    },
    {
      title: 'Total',
      dataIndex: 'total',
      key: 'total',
      render: (total) => <Text strong>{currencyFormatter.format(total)}</Text>,
      sorter: (a, b) => a.total - b.total,
      align: 'right',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={getStatusColor(status)} style={{ fontWeight: 500 }}>
          {status.toUpperCase()}
        </Tag>
      ),
      filters: [
        { text: 'Paid', value: 'Paid' },
        { text: 'Sent', value: 'Sent' },
        { text: 'Draft', value: 'Draft' },
        { text: 'Overdue', value: 'Overdue' },
      ],
      onFilter: (value, record) => record.status === value,
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Button
          type="link"
          icon={<EyeOutlined />}
          onClick={() => navigate(`/invoice/${record._id}`)}
        >
          View
        </Button>
      ),
      align: 'center',
    },
  ];

  return (
    <Card
      style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.08)", borderRadius: 12 }}
      bodyStyle={{ padding: "1.5rem" }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1rem',
          gap: '0.5rem',
        }}
      >
        <div>
          <Title level={3} style={{ margin: 0 }}>
            All Invoices
          </Title>
          <Text type="secondary">
            Manage and track your client invoices
          </Text>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate('/create-invoice')}
          size="large"
        >
          New Invoice
        </Button>
      </div>

      {/* Filters */}
      <Space style={{ marginBottom: 16, flexWrap: 'wrap' }}>
        <Input
          placeholder="Search by client name"
          prefix={<SearchOutlined />}
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          allowClear
          style={{ width: 250 }}
        />
        <RangePicker
          onChange={(values) => setDateRange(values || [])}
          style={{ minWidth: 250 }}
        />
      </Space>

      {/* Table */}
      <Spin spinning={loading}>
        <Table
          columns={columns}
          dataSource={filteredInvoices.map((invoice) => ({
            ...invoice,
            key: invoice._id,
          }))}
          pagination={{ pageSize: 10, showSizeChanger: true }}
          bordered
          sticky
          rowClassName={(_, index) =>
            index % 2 === 0 ? 'table-row-light' : 'table-row-dark'
          }
        />
      </Spin>
    </Card>
  );
};

export default InvoiceList;
