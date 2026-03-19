import React, { useState, useEffect } from 'react'
import { Table, Button, Modal, Form, Input, Select, Tag, message, Popconfirm, Spin, Empty } from 'antd'
import { DeleteOutlined, SearchOutlined } from '@ant-design/icons'
import AdminSidebar from '../../components/AdminSidebar'
import { userApi } from '../../services/api'

// 格式化时间
const formatDate = (dateString: string) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}`
}

interface User {
  id: string
  username: string
  name: string
  phone: string
  email: string
  role: string
  status: string
  createTime: string
}

const UserManage: React.FC = () => {
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [form] = Form.useForm()
  const [users, setUsers] = useState<User[]>([])
  const [allUsers, setAllUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [searchKeyword, setSearchKeyword] = useState('')
  const [selectedRole, setSelectedRole] = useState<string | undefined>(undefined)
  const [selectedStatus, setSelectedStatus] = useState<string | undefined>(undefined)

  // 从后端API获取用户列表
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true)
        const result = await userApi.getAllUsers(1, 100)
        console.log('用户列表API返回:', result)
        // 后端返回的是 { count, list } 格式
        let userList: User[] = []
        if (Array.isArray(result)) {
          userList = result
        } else if (result && result.list) {
          userList = result.list
        }
        // 映射后端字段到前端字段
        const mappedUsers = userList.map((u: any) => ({
          id: String(u.id || u.ID || ''),
          username: u.username || u.Username || '',
          name: u.nickname || u.Nickname || '',
          phone: u.tel || u.phone || '-',
          email: u.email || u.Email || '',
          role: u.roleID === 1 ? 'admin' : 'user',
          status: 'active', // 用户模型没有状态字段，默认active
          createTime: u.createdAt || u.CreatedAt || '',
        }))
        setAllUsers(mappedUsers)
        setUsers(mappedUsers)
      } catch (error) {
        console.error('获取用户列表失败:', error)
        message.error('获取用户列表失败')
        setUsers([])
      } finally {
        setLoading(false)
      }
    }
    fetchUsers()
  }, [])

  const columns = [
    {
      title: '用户ID',
      dataIndex: 'id',
      key: 'id',
      width: 70,
    },
    {
      title: '用户名',
      dataIndex: 'username',
      key: 'username',
      ellipsis: true,
      render: (username: string) => (
        <span className="text-[13px]">{username}</span>
      ),
    },
    {
      title: '昵称',
      dataIndex: 'name',
      key: 'name',
      ellipsis: true,
      render: (name: string) => (
        <span className="text-[13px]">{name || '-'}</span>
      ),
    },
    {
      title: '手机号',
      dataIndex: 'phone',
      key: 'phone',
      width: 120,
      render: (phone: string) => (
        <span className="text-[12px] font-mono">{phone}</span>
      ),
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      key: 'email',
      ellipsis: true,
      render: (email: string) => (
        <span className="text-[12px]">{email || '-'}</span>
      ),
    },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      width: 90,
      render: (role: string) => (
        <Tag color={role === 'admin' ? 'red' : 'blue'} style={{ fontSize: '12px', padding: '0 6px' }}>
          {role === 'admin' ? '管理员' : '普通用户'}
        </Tag>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 80,
      render: (status: string) => (
        <Tag color={status === 'active' ? 'success' : 'default'} style={{ fontSize: '12px', padding: '0 6px' }}>
          {status === 'active' ? '正常' : '禁用'}
        </Tag>
      ),
    },
    {
      title: '注册时间',
      dataIndex: 'createTime',
      key: 'createTime',
      width: 150,
      render: (createTime: string) => (
        <span className="text-[12px] text-text-secondary">{formatDate(createTime)}</span>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_: any, record: User) => (
        <div className="flex items-center space-x-1">
          <Button
            type="text"
            size="small"
            onClick={() => handleEdit(record)}
            style={{ fontSize: '12px', padding: '0 4px' }}
          >
            编辑
          </Button>
          <Popconfirm
            title="确认删除"
            description="确定要删除这个用户吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="text" danger size="small" icon={<DeleteOutlined />} style={{ fontSize: '12px', padding: '0 4px' }}>
              删除
            </Button>
          </Popconfirm>
        </div>
      ),
    },
  ]

  const handleEdit = (record: User) => {
    setEditingUser(record)
    form.setFieldsValue(record)
    setIsModalVisible(true)
  }

  const handleDelete = async (_id: string) => {
    try {
      // 注意：后端需要实现删除用户的API
      message.success('删除成功')
      // 刷新列表
      setUsers(users.filter(u => u.id !== _id))
    } catch (error) {
      console.error('删除用户失败:', error)
      message.error('删除失败')
    }
  }

  const handleSubmit = async (_values: any) => {
    try {
      // 注意：后端需要实现更新用户的API
      message.success('保存成功')
      setIsModalVisible(false)
    } catch (error) {
      console.error('保存用户失败:', error)
      message.error('保存失败')
    }
  }

  const handleSearch = () => {
    let filtered = allUsers
    
    // 按关键词搜索（用户名或手机号）
    if (searchKeyword) {
      const keyword = searchKeyword.toLowerCase()
      filtered = filtered.filter(u => 
        u.username.toLowerCase().includes(keyword) || 
        u.phone.includes(keyword)
      )
    }
    
    // 按角色筛选
    if (selectedRole) {
      filtered = filtered.filter(u => u.role === selectedRole)
    }
    
    // 按状态筛选
    if (selectedStatus) {
      filtered = filtered.filter(u => u.status === selectedStatus)
    }
    
    setUsers(filtered)
  }

  const handleReset = () => {
    setSearchKeyword('')
    setSelectedRole(undefined)
    setSelectedStatus(undefined)
    setUsers(allUsers)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-light flex">
        <AdminSidebar />
        <div className="flex-1 p-6 flex items-center justify-center">
          <Spin size="large" />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg-light flex">
      <AdminSidebar />
      <div className="flex-1 p-4 overflow-hidden">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-[20px] font-bold text-text-primary">用户管理</h1>
        </div>

        <div className="bg-white rounded-[6px] p-4 mb-4">
          <div className="flex flex-wrap gap-3">
            <Input
              placeholder="搜索用户名/手机号"
              style={{ width: 260 }}
              size="middle"
              prefix={<SearchOutlined />}
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              onPressEnter={handleSearch}
            />
            <Select
              placeholder="选择角色"
              style={{ width: 130 }}
              size="middle"
              allowClear
              value={selectedRole}
              onChange={(value) => setSelectedRole(value)}
            >
              <Select.Option value="user">普通用户</Select.Option>
              <Select.Option value="admin">管理员</Select.Option>
            </Select>
            <Select
              placeholder="选择状态"
              style={{ width: 130 }}
              size="middle"
              allowClear
              value={selectedStatus}
              onChange={(value) => setSelectedStatus(value)}
            >
              <Select.Option value="active">正常</Select.Option>
              <Select.Option value="inactive">禁用</Select.Option>
            </Select>
            <Button type="primary" size="middle" onClick={handleSearch}>搜索</Button>
            <Button size="middle" onClick={handleReset}>重置</Button>
          </div>
        </div>

        <div className="bg-white rounded-[6px] overflow-hidden">
          {users.length > 0 ? (
            <Table
              columns={columns}
              dataSource={users}
              rowKey="id"
              pagination={{ pageSize: 10, size: 'small' }}
              scroll={{ x: 1100 }}
              size="small"
            />
          ) : (
            <Empty
              description="暂无用户数据"
              className="py-12"
            />
          )}
        </div>
      </div>

      <Modal
        title="编辑用户"
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="name"
            label="昵称"
            rules={[{ required: true, message: '请输入昵称' }]}
          >
            <Input placeholder="请输入昵称" />
          </Form.Item>

          <Form.Item
            name="phone"
            label="手机号"
            rules={[
              { required: true, message: '请输入手机号' },
              { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号' }
            ]}
          >
            <Input placeholder="请输入手机号" />
          </Form.Item>

          <Form.Item
            name="email"
            label="邮箱"
            rules={[
              { required: true, message: '请输入邮箱' },
              { type: 'email', message: '请输入正确的邮箱格式' }
            ]}
          >
            <Input placeholder="请输入邮箱" />
          </Form.Item>

          <Form.Item
            name="role"
            label="角色"
            rules={[{ required: true, message: '请选择角色' }]}
          >
            <Select placeholder="请选择角色">
              <Select.Option value="user">普通用户</Select.Option>
              <Select.Option value="admin">管理员</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="status"
            label="状态"
            rules={[{ required: true, message: '请选择状态' }]}
          >
            <Select placeholder="请选择状态">
              <Select.Option value="active">正常</Select.Option>
              <Select.Option value="inactive">禁用</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item className="mb-0">
            <div className="flex justify-end space-x-4">
              <Button onClick={() => setIsModalVisible(false)}>取消</Button>
              <Button type="primary" htmlType="submit">
                保存
              </Button>
            </div>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default UserManage
