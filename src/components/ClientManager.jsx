import React, { useState, useEffect, useCallback } from "react";
import {
  fetchClients,
  createClient,
  updateClient,
  deleteClient,
} from "../api";
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Space,
  Typography,
  Card,
  Spin,
  message,
  Tooltip,
} from "antd";
import {
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  SearchOutlined,
} from "@ant-design/icons";

const { Title } = Typography;

const ClientManager = () => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [search, setSearch] = useState("");
  const [form] = Form.useForm();

  useEffect(() => {
    const loadClients = async () => {
      try {
        const { data } = await fetchClients();
        setClients(data);
      } catch (error) {
        message.error("Failed to fetch clients.");
      } finally {
        setLoading(false);
      }
    };
    loadClients();
  }, []);

  const showAddModal = () => {
    setEditingClient(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  const showEditModal = (client) => {
    setEditingClient(client);
    form.setFieldsValue({ name: client.name, email: client.email });
    setIsModalVisible(true);
  };

  const handleDeleteClient = useCallback(async (clientId) => {
    try {
      await deleteClient(clientId);
      setClients((prev) => prev.filter((c) => c._id !== clientId));
      message.success("Client deleted successfully");
    } catch (error) {
      message.error("Failed to delete client.");
    }
  }, []);

  const handleModalSubmit = async (values) => {
    try {
      if (editingClient) {
        const { data: updatedClient } = await updateClient(
          editingClient._id,
          values
        );
        setClients((clients) =>
          clients.map((c) =>
            c._id === editingClient._id ? updatedClient : c
          )
        );
        message.success("Client updated successfully");
      } else {
        const { data: newClient } = await createClient(values);
        setClients((clients) => [...clients, newClient]);
        message.success("Client added successfully");
      }
      setIsModalVisible(false);
    } catch (error) {
      message.error(`Failed to ${editingClient ? "update" : "add"} client.`);
    }
  };

  const filteredClients = clients.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      sorter: (a, b) => a.name.localeCompare(b.name),
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
    },
    {
      title: "Actions",
      key: "actions",
      width: 120,
      render: (_, record) => (
        <Space>
          <Tooltip title="Edit Client">
            <Button
              icon={<EditOutlined />}
              onClick={() => showEditModal(record)}
              size="small"
            />
          </Tooltip>
          <Tooltip title="Delete Client">
            <Button
              icon={<DeleteOutlined />}
              danger
              onClick={() => handleDeleteClient(record._id)}
              size="small"
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <Card style={{ margin: "2rem 0" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: "1rem",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        <Title level={3} style={{ margin: 0 }}>
          Manage Clients
        </Title>
        <Space>
          <Input
            prefix={<SearchOutlined />}
            placeholder="Search clients..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: 220 }}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={showAddModal}>
            Add Client
          </Button>
        </Space>
      </div>

      <Spin spinning={loading}>
        <Table
          columns={columns}
          dataSource={filteredClients.map((c) => ({ ...c, key: c._id }))}
          pagination={{ pageSize: 5 }}
        />
      </Spin>

      <Modal
        title={editingClient ? "Edit Client" : "Add Client"}
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleModalSubmit}
          initialValues={{ name: "", email: "" }}
        >
          <Form.Item
            name="name"
            label="Client Name"
            rules={[{ required: true, message: "Please enter the client name" }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="email"
            label="Client Email"
            rules={[
              { required: true, message: "Please enter the client email" },
              { type: "email", message: "Please enter a valid email" },
            ]}
          >
            <Input />
          </Form.Item>
          <div style={{ textAlign: "right" }}>
            <Button
              onClick={() => setIsModalVisible(false)}
              style={{ marginRight: 8 }}
            >
              Cancel
            </Button>
            <Button type="primary" htmlType="submit">
              {editingClient ? "Update" : "Add"}
            </Button>
          </div>
        </Form>
      </Modal>
    </Card>
  );
};

export default ClientManager;
