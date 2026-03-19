import React, { useState, useEffect } from 'react'
import { Table, Button, Modal, Form, InputNumber, DatePicker, message, Popconfirm, Select, Spin, Input } from 'antd'
import { PlusOutlined, DeleteOutlined, SearchOutlined, ReloadOutlined } from '@ant-design/icons'
import AdminSidebar from '../../components/AdminSidebar'
import { secKillApi, goodsApi } from '../../services/api'
import dayjs from 'dayjs'

const { Option } = Select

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

const SeckillManage: React.FC = () => {
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [form] = Form.useForm()
  const [seckills, setSeckills] = useState<any[]>([])
  const [allSeckills, setAllSeckills] = useState<any[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [searchKeyword, setSearchKeyword] = useState('')

  const columns = [
    { title: '活动ID', dataIndex: 'id', key: 'id', width: 80 },
    { title: '商品名称', dataIndex: 'title', key: 'title', ellipsis: true, render: (title: string) => <span className="text-[13px]">{title}</span> },
    {
      title: '原价',
      dataIndex: 'price',
      key: 'price',
      width: 100,
      render: (v: number) => <span className="text-[12px]">¥{(v / 100).toFixed(2)}</span>
    },
    {
      title: '秒杀价',
      dataIndex: 'killPrice',
      key: 'killPrice',
      width: 100,
      render: (v: number) => <span className="text-[12px] text-primary font-medium">¥{(v / 100).toFixed(2)}</span>
    },
    { title: '秒杀库存', dataIndex: 'killInventory', key: 'killInventory', width: 90, render: (v: number) => <span className="text-[12px]">{v}</span> },
    { title: '开始时间', dataIndex: 'startTime', key: 'startTime', width: 140, render: (v: string) => <span className="text-[12px] text-text-secondary">{formatDate(v)}</span> },
    { title: '结束时间', dataIndex: 'endTime', key: 'endTime', width: 140, render: (v: string) => <span className="text-[12px] text-text-secondary">{formatDate(v)}</span> },
    {
      title: '操作',
      key: 'action',
      width: 80,
      render: (_: any, record: any) => (
        <Popconfirm title="确认删除？" onConfirm={() => handleDelete(record.id)}>
          <Button type="text" danger size="small" icon={<DeleteOutlined />} style={{ fontSize: '12px', padding: '0 4px' }}>删除</Button>
        </Popconfirm>
      ),
    },
  ]

  const fetchSeckills = async () => {
    try {
      setLoading(true)
      const result = await secKillApi.getList()
      const list = Array.isArray(result) ? result : (result.list || [])
      setAllSeckills(list)
      setSeckills(list)
    } catch (error) {
      console.error('获取秒杀列表失败:', error)
      message.error('获取秒杀列表失败')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = () => {
    if (!searchKeyword.trim()) {
      setSeckills(allSeckills)
      return
    }
    const keyword = searchKeyword.toLowerCase()
    const filtered = allSeckills.filter(s =>
      s.title?.toLowerCase().includes(keyword)
    )
    setSeckills(filtered)
  }

  const handleReset = () => {
    setSearchKeyword('')
    setSeckills(allSeckills)
  }

  const fetchProducts = async () => {
    try {
      const result = await goodsApi.getList()
      const list = Array.isArray(result) ? result : (result.list || [])
      setProducts(list)
    } catch (error) {
      console.error('获取商品列表失败:', error)
    }
  }

  useEffect(() => {
    fetchSeckills()
    fetchProducts()
  }, [])

  const handleDelete = async (id: string) => {
    try {
      await secKillApi.delete([id])
      message.success('删除成功')
      fetchSeckills()
    } catch (error) {
      console.error('删除失败:', error)
      message.error('删除失败')
    }
  }

  const handleSubmit = async (values: any) => {
    try {
      const startTime = dayjs(values.startTime).format('YYYY-MM-DDTHH:mm:ssZ')
      await secKillApi.create({
        goodsID: values.goodsID,
        killPrice: Math.round(values.killPrice * 100),
        killInventory: values.killInventory,
        startTime: startTime
      })
      message.success('创建成功')
      setIsModalVisible(false)
      fetchSeckills()
    } catch (error: any) {
      console.error('创建失败:', error)
      message.error(error.message || '创建失败')
    }
  }

  const handleAdd = () => {
    form.resetFields()
    setIsModalVisible(true)
  }

  return (
    <div className="min-h-screen bg-bg-light flex">
      <AdminSidebar />
      <div className="flex-1 p-4 overflow-hidden">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-[20px] font-bold text-text-primary">秒杀管理</h1>
          <div className="space-x-2">
            <Button icon={<ReloadOutlined />} size="middle" onClick={fetchSeckills}>刷新</Button>
            <Button type="primary" size="middle" icon={<PlusOutlined />} onClick={handleAdd}>新增秒杀</Button>
          </div>
        </div>

        <div className="bg-white rounded-[6px] p-4 mb-4">
          <div className="flex flex-wrap gap-3">
            <Input
              placeholder="搜索商品名称"
              style={{ width: 260 }}
              size="middle"
              prefix={<SearchOutlined />}
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              onPressEnter={handleSearch}
            />
            <Button type="primary" size="middle" onClick={handleSearch}>搜索</Button>
            <Button size="middle" onClick={handleReset}>重置</Button>
          </div>
        </div>

        <div className="bg-white rounded-[6px] overflow-hidden">
          <Table
            columns={columns}
            dataSource={seckills}
            rowKey="id"
            pagination={{ pageSize: 10, size: 'small' }}
            loading={loading}
            scroll={{ x: 900 }}
            size="small"
          />
        </div>
      </div>
      <Modal title="新增秒杀活动" open={isModalVisible} onCancel={() => setIsModalVisible(false)} footer={null} width={600}>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="goodsID" label="选择商品" rules={[{ required: true, message: '请选择商品' }]}>
            <Select placeholder="请选择商品">
              {products.map((product) => (
                <Option key={product.id} value={product.id}>
                  {product.title} (原价: ¥{(product.price / 100).toFixed(2)})
                </Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="killPrice" label="秒杀价" rules={[{ required: true, message: '请输入秒杀价' }]}>
            <InputNumber prefix="¥" style={{ width: '100%' }} min={0} step={0.01} placeholder="请输入秒杀价" />
          </Form.Item>
          <Form.Item name="killInventory" label="秒杀库存" rules={[{ required: true, message: '请输入秒杀库存' }]}>
            <InputNumber style={{ width: '100%' }} min={1} placeholder="请输入秒杀库存" />
          </Form.Item>
          <Form.Item name="startTime" label="开始时间" rules={[{ required: true, message: '请选择开始时间' }]}>
            <DatePicker showTime style={{ width: '100%' }} format="YYYY-MM-DD HH:mm:ss" />
          </Form.Item>
          <Form.Item className="mb-0">
            <div className="flex justify-end space-x-4">
              <Button onClick={() => setIsModalVisible(false)}>取消</Button>
              <Button type="primary" htmlType="submit">保存</Button>
            </div>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default SeckillManage