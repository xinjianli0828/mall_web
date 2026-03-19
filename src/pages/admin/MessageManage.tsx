import React, { useState, useEffect } from 'react'
import { Table, Button, Modal, Form, Input, Select, Tag, message, Popconfirm, Badge } from 'antd'
import { PlusOutlined, DeleteOutlined, EyeOutlined, SendOutlined, SearchOutlined, ReloadOutlined, MailOutlined } from '@ant-design/icons'
import AdminSidebar from '../../components/AdminSidebar'
import { noticeApi } from '../../services/api'

const { Option } = Select
const { TextArea } = Input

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

interface Notice {
  id: string
  title: string
  content: string
  type: number
  isPublished: boolean
  readCount: number
  unreadCount: number
  totalUsers: number
  createdAt: string
}

const MessageManage: React.FC = () => {
  const [notices, setNotices] = useState<Notice[]>([])
  const [allNotices, setAllNotices] = useState<Notice[]>([])
  const [loading, setLoading] = useState(false)
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [isDetailModalVisible, setIsDetailModalVisible] = useState(false)
  const [isOrderModalVisible, setIsOrderModalVisible] = useState(false)
  const [currentNotice, setCurrentNotice] = useState<Notice | null>(null)
  const [form] = Form.useForm()
  const [orderForm] = Form.useForm()
  const [searchKeyword, setSearchKeyword] = useState('')
  const [selectedType, setSelectedType] = useState<number | undefined>(undefined)

  const noticeTypes = [
    { value: 1, label: '系统公告', color: 'blue' },
    { value: 2, label: '订单通知', color: 'green' },
    { value: 3, label: '活动通知', color: 'orange' },
  ]

  const fetchNotices = async () => {
    try {
      setLoading(true)
      const result = await noticeApi.getAdminList()
      const list = Array.isArray(result) ? result : (result.list || [])
      setAllNotices(list)
      setNotices(list)
    } catch (error) {
      console.error('获取通知列表失败:', error)
      message.error('获取通知列表失败')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = () => {
    let filtered = allNotices
    if (searchKeyword.trim()) {
      const keyword = searchKeyword.toLowerCase()
      filtered = filtered.filter(n =>
        n.title?.toLowerCase().includes(keyword) ||
        n.content?.toLowerCase().includes(keyword)
      )
    }
    if (selectedType !== undefined) {
      filtered = filtered.filter(n => n.type === selectedType)
    }
    setNotices(filtered)
  }

  const handleReset = () => {
    setSearchKeyword('')
    setSelectedType(undefined)
    setNotices(allNotices)
  }

  useEffect(() => {
    fetchNotices()
  }, [])

  const handleCreate = async (values: any) => {
    try {
      await noticeApi.create(values)
      message.success('创建通知成功')
      setIsModalVisible(false)
      form.resetFields()
      fetchNotices()
    } catch (error) {
      console.error('创建通知失败:', error)
      message.error('创建通知失败')
    }
  }

  const handlePublish = async (id: string) => {
    try {
      await noticeApi.publish(id)
      message.success('发布通知成功')
      fetchNotices()
    } catch (error) {
      console.error('发布通知失败:', error)
      message.error('发布通知失败')
    }
  }

  const handleDelete = async (ids: string[]) => {
    try {
      await noticeApi.delete(ids)
      message.success('删除通知成功')
      fetchNotices()
    } catch (error) {
      console.error('删除通知失败:', error)
      message.error('删除通知失败')
    }
  }

  const handleSendByOrder = async (values: any) => {
    try {
      await noticeApi.sendByOrder({
        orderNo: values.orderNo,
        title: values.title,
        content: values.content
      })
      message.success('通知发送成功')
      setIsOrderModalVisible(false)
      orderForm.resetFields()
      fetchNotices()
    } catch (error) {
      console.error('发送通知失败:', error)
      message.error('发送通知失败')
    }
  }

  const showDetail = (notice: Notice) => {
    setCurrentNotice(notice)
    setIsDetailModalVisible(true)
  }

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 60,
    },
    {
      title: '标题',
      dataIndex: 'title',
      key: 'title',
      ellipsis: true,
      render: (title: string) => (
        <span className="text-[13px] font-medium">{title}</span>
      ),
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      width: 90,
      render: (type: number) => {
        const typeInfo = noticeTypes.find(t => t.value === type)
        return <Tag color={typeInfo?.color} style={{ fontSize: '12px', padding: '0 6px' }}>{typeInfo?.label}</Tag>
      },
    },
    {
      title: '状态',
      dataIndex: 'isPublished',
      key: 'isPublished',
      width: 80,
      render: (isPublished: boolean) => (
        <Badge 
          status={isPublished ? 'success' : 'default'} 
          text={isPublished ? '已发布' : '未发布'} 
        />
      ),
    },
    {
      title: '阅读统计',
      key: 'readStats',
      width: 200,
      render: (_: any, record: Notice) => {
        // 订单通知(type=2)只显示已读/未读状态，不显示人数
        // 逻辑：只要有一个人已读，状态就是已读
        if (record.type === 2) {
          const isRead = record.readCount > 0
          return (
            <Badge
              status={isRead ? 'success' : 'processing'}
              text={isRead ? '已读' : '未读'}
            />
          )
        }
        // 其他类型显示人数统计
        return (
          <div className="flex items-center space-x-2">
            <Tag color="success" style={{ fontSize: '12px' }}>已读: {record.readCount}</Tag>
            <Tag color="warning" style={{ fontSize: '12px' }}>未读: {record.unreadCount}</Tag>
            <span className="text-gray-400 text-xs">/ 共{record.totalUsers}人</span>
          </div>
        )
      },
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 150,
      render: (createdAt: string) => (
        <span className="text-[12px] text-text-secondary">{formatDate(createdAt)}</span>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      render: (_: any, record: Notice) => (
        <div className="flex items-center space-x-1">
          <Button
            type="text"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => showDetail(record)}
            style={{ fontSize: '12px', padding: '0 4px' }}
          >
            详情
          </Button>
          {!record.isPublished && (
            <Button
              type="text"
              size="small"
              icon={<SendOutlined />}
              onClick={() => handlePublish(record.id)}
              style={{ fontSize: '12px', padding: '0 4px' }}
            >
              发布
            </Button>
          )}
          <Popconfirm
            title="确认删除"
            description="确定要删除这条通知吗？"
            onConfirm={() => handleDelete([record.id])}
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

  return (
    <div className="min-h-screen bg-bg-light flex">
      <AdminSidebar />
      <div className="flex-1 p-4 overflow-hidden">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-[20px] font-bold text-text-primary">消息管理</h1>
          <div className="space-x-2">
            <Button icon={<ReloadOutlined />} size="middle" onClick={fetchNotices}>刷新</Button>
            <Button
              icon={<MailOutlined />}
              size="middle"
              onClick={() => setIsOrderModalVisible(true)}
            >
              按订单号发送
            </Button>
            <Button
              type="primary"
              size="middle"
              icon={<PlusOutlined />}
              onClick={() => setIsModalVisible(true)}
            >
              新增通知
            </Button>
          </div>
        </div>

        <div className="bg-white rounded-[6px] p-4 mb-4">
          <div className="flex flex-wrap gap-3">
            <Input
              placeholder="搜索通知标题/内容"
              style={{ width: 260 }}
              size="middle"
              prefix={<SearchOutlined />}
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              onPressEnter={handleSearch}
            />
            <Select
              placeholder="选择类型"
              style={{ width: 130 }}
              size="middle"
              allowClear
              value={selectedType}
              onChange={(value) => setSelectedType(value)}
            >
              {noticeTypes.map(type => (
                <Option key={type.value} value={type.value}>{type.label}</Option>
              ))}
            </Select>
            <Button type="primary" size="middle" onClick={handleSearch}>搜索</Button>
            <Button size="middle" onClick={handleReset}>重置</Button>
          </div>
        </div>

        <div className="bg-white rounded-[6px] overflow-hidden">
          <Table
            columns={columns}
            dataSource={notices}
            rowKey="id"
            loading={loading}
            pagination={{ pageSize: 10, size: 'small' }}
            scroll={{ x: 1000 }}
            size="small"
          />
        </div>
      </div>

      {/* 创建通知弹窗 */}
      <Modal
        title="新增通知"
        open={isModalVisible}
        onCancel={() => {
          setIsModalVisible(false)
          form.resetFields()
        }}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreate}
        >
          <Form.Item
            name="title"
            label="通知标题"
            rules={[{ required: true, message: '请输入通知标题' }]}
          >
            <Input placeholder="请输入通知标题" />
          </Form.Item>

          <Form.Item
            name="type"
            label="通知类型"
            rules={[{ required: true, message: '请选择通知类型' }]}
          >
            <Select placeholder="请选择通知类型">
              {noticeTypes.map(type => (
                <Option key={type.value} value={type.value}>{type.label}</Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="content"
            label="通知内容"
            rules={[{ required: true, message: '请输入通知内容' }]}
          >
            <TextArea rows={6} placeholder="请输入通知内容" />
          </Form.Item>

          <Form.Item className="mb-0">
            <div className="flex justify-end space-x-4">
              <Button onClick={() => {
                setIsModalVisible(false)
                form.resetFields()
              }}>
                取消
              </Button>
              <Button type="primary" htmlType="submit">
                创建
              </Button>
            </div>
          </Form.Item>
        </Form>
      </Modal>

      {/* 通知详情弹窗 */}
      <Modal
        title="通知详情"
        open={isDetailModalVisible}
        onCancel={() => {
          setIsDetailModalVisible(false)
          setCurrentNotice(null)
        }}
        footer={[
          <Button key="close" onClick={() => {
            setIsDetailModalVisible(false)
            setCurrentNotice(null)
          }}>
            关闭
          </Button>
        ]}
        width={600}
      >
        {currentNotice && (
          <div className="space-y-4">
            <div>
              <span className="text-gray-500">标题：</span>
              <span className="font-medium">{currentNotice.title}</span>
            </div>
            <div>
              <span className="text-gray-500">类型：</span>
              <Tag color={noticeTypes.find(t => t.value === currentNotice.type)?.color}>
                {noticeTypes.find(t => t.value === currentNotice.type)?.label}
              </Tag>
            </div>
            <div>
              <span className="text-gray-500">状态：</span>
              <Badge 
                status={currentNotice.isPublished ? 'success' : 'default'} 
                text={currentNotice.isPublished ? '已发布' : '未发布'} 
              />
            </div>
            <div>
              <span className="text-gray-500">阅读统计：</span>
              {currentNotice.type === 2 ? (
                // 订单通知只显示已读/未读状态
                // 逻辑：只要有一个人已读，状态就是已读
                <div className="mt-2">
                  <Badge
                    status={currentNotice.readCount > 0 ? 'success' : 'processing'}
                    text={currentNotice.readCount > 0 ? '已读' : '未读'}
                  />
                </div>
              ) : (
                // 其他类型显示人数统计
                <>
                  <div className="mt-2 flex items-center space-x-4">
                    <Tag color="success">已读: {currentNotice.readCount}人</Tag>
                    <Tag color="warning">未读: {currentNotice.unreadCount}人</Tag>
                    <span className="text-gray-400">共{currentNotice.totalUsers}人</span>
                  </div>
                  {/* 阅读进度条 */}
                  <div className="mt-2">
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                      <span>阅读率</span>
                      <span>{currentNotice.totalUsers > 0 
                        ? Math.round((currentNotice.readCount / currentNotice.totalUsers) * 100) 
                        : 0}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-primary h-2 rounded-full transition-all"
                        style={{ 
                          width: `${currentNotice.totalUsers > 0 
                            ? (currentNotice.readCount / currentNotice.totalUsers) * 100 
                            : 0}%` 
                        }}
                      />
                    </div>
                  </div>
                </>
              )}
            </div>
            <div>
              <span className="text-gray-500">创建时间：</span>
              <span className="text-[12px] text-text-secondary">{formatDate(currentNotice.createdAt)}</span>
            </div>
            <div>
              <span className="text-gray-500">内容：</span>
              <div className="mt-2 p-4 bg-gray-50 rounded-lg whitespace-pre-wrap">
                {currentNotice.content}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* 按订单号发送通知弹窗 */}
      <Modal
        title="按订单号发送通知"
        open={isOrderModalVisible}
        onCancel={() => {
          setIsOrderModalVisible(false)
          orderForm.resetFields()
        }}
        footer={null}
        width={600}
      >
        <Form
          form={orderForm}
          layout="vertical"
          onFinish={handleSendByOrder}
        >
          <Form.Item
            name="orderNo"
            label="订单号"
            rules={[{ required: true, message: '请输入订单号' }]}
          >
            <Input placeholder="请输入订单号" />
          </Form.Item>

          <Form.Item
            name="title"
            label="通知标题"
            rules={[{ required: true, message: '请输入通知标题' }]}
          >
            <Input placeholder="请输入通知标题" />
          </Form.Item>

          <Form.Item
            name="content"
            label="通知内容"
            rules={[{ required: true, message: '请输入通知内容' }]}
          >
            <TextArea rows={6} placeholder="请输入通知内容" />
          </Form.Item>

          <Form.Item className="mb-0">
            <div className="flex justify-end space-x-4">
              <Button onClick={() => {
                setIsOrderModalVisible(false)
                orderForm.resetFields()
              }}>
                取消
              </Button>
              <Button type="primary" htmlType="submit">
                发送
              </Button>
            </div>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default MessageManage
