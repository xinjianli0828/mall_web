import React, { useState, useEffect } from 'react'
import { Table, Button, Modal, Form, Input, InputNumber, DatePicker, message, Popconfirm, Spin, Select } from 'antd'
import { PlusOutlined, DeleteOutlined, SearchOutlined, ReloadOutlined } from '@ant-design/icons'
import AdminSidebar from '../../components/AdminSidebar'
import { couponApi } from '../../services/api'
import dayjs from 'dayjs'

interface Coupon {
  id: string
  title: string
  couponPrice: number
  threshold: number
  validity: number
  num: number
  type: number
  festival?: string
  createdAt: string
}

const COUPON_TYPES = [
  { value: 2, label: '新用户优惠券' },
  { value: 5, label: '通用优惠券' },
  { value: 1, label: '节日优惠券' },
]

const CouponManage: React.FC = () => {
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [form] = Form.useForm()
  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [allCoupons, setAllCoupons] = useState<Coupon[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedType, setSelectedType] = useState<number>(5)
  const [searchKeyword, setSearchKeyword] = useState('')
  const [filterType, setFilterType] = useState<number | undefined>(undefined)

  // 获取优惠券列表
  const fetchCoupons = async () => {
    try {
      setLoading(true)
      const result = await couponApi.getList(1, 100)
      const list = Array.isArray(result) ? result : (result.list || [])
      // 映射后端字段
      const mappedCoupons = list.map((c: any) => ({
        id: String(c.id || c.ID || ''),
        title: c.title || c.Title || '',
        couponPrice: c.couponPrice || c.CouponPrice || 0,
        threshold: c.threshold || c.Threshold || 0,
        validity: c.validity || c.Validity || 0,
        num: c.num || c.Num || 0,
        type: c.type || c.Type || 5,
        festival: c.festival || c.Festival || '',
        createdAt: c.createdAt || c.CreatedAt || '',
      }))
      setAllCoupons(mappedCoupons)
      setCoupons(mappedCoupons)
    } catch (error) {
      console.error('获取优惠券列表失败:', error)
      message.error('获取优惠券列表失败')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = () => {
    let filtered = allCoupons
    if (searchKeyword.trim()) {
      const keyword = searchKeyword.toLowerCase()
      filtered = filtered.filter(c =>
        c.title?.toLowerCase().includes(keyword)
      )
    }
    if (filterType !== undefined) {
      filtered = filtered.filter(c => c.type === filterType)
    }
    setCoupons(filtered)
  }

  const handleReset = () => {
    setSearchKeyword('')
    setFilterType(undefined)
    setCoupons(allCoupons)
  }

  useEffect(() => {
    fetchCoupons()
  }, [])

  const columns = [
    { title: '优惠券ID', dataIndex: 'id', key: 'id', width: 100 },
    { title: '优惠券名称', dataIndex: 'title', key: 'title' },
    { title: '类型', dataIndex: 'type', key: 'type', render: (v: number) => {
      const typeMap: Record<number, string> = { 1: '节日券', 2: '新用户券', 3: '新商品券', 4: '商品券', 5: '通用券' }
      return typeMap[v] || '通用券'
    }},
    { title: '优惠金额', dataIndex: 'couponPrice', key: 'couponPrice', render: (v: number) => `¥${(v / 100).toFixed(2)}` },
    { title: '使用门槛', dataIndex: 'threshold', key: 'threshold', render: (v: number) => v === 0 ? '无门槛' : `满${(v / 100).toFixed(2)}元` },
    { title: '有效期', dataIndex: 'validity', key: 'validity', render: (validity: number) => `${validity}小时` },
    { title: '发放数量', dataIndex: 'num', key: 'num' },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_: any, record: Coupon) => (
        <Popconfirm 
          title="确认删除？" 
          onConfirm={() => handleDelete(record.id)}
        >
          <Button type="text" danger icon={<DeleteOutlined />}>删除</Button>
        </Popconfirm>
      ),
    },
  ]

  const handleDelete = async (id: string) => {
    try {
      await couponApi.delete(id)
      message.success('删除成功')
      fetchCoupons()
    } catch (error) {
      console.error('删除优惠券失败:', error)
      message.error('删除失败')
    }
  }

  const handleSubmit = async (values: any) => {
    try {
      // 计算有效期（小时）
      const now = dayjs()
      const expireTime = dayjs(values.expireTime)
      const validityHours = expireTime.diff(now, 'hour')
      
      if (validityHours <= 0) {
        message.error('有效期必须大于当前时间')
        return
      }

      const data: any = {
        title: values.title,
        type: values.type,
        couponPrice: Math.round(values.couponPrice * 100),
        threshold: Math.round((values.threshold || 0) * 100),
        validity: validityHours,
        num: values.num || 100,
      }

      // 节日优惠券需要节日名称
      if (values.type === 1 && values.festival) {
        data.festival = values.festival
      }

      await couponApi.create(data)
      message.success('创建成功')
      setIsModalVisible(false)
      form.resetFields()
      setSelectedType(5)
      fetchCoupons()
    } catch (error: any) {
      console.error('创建优惠券失败:', error)
      message.error(error.message || '创建失败')
    }
  }

  const handleModalOpen = () => {
    setIsModalVisible(true)
    setSelectedType(5)
    form.setFieldsValue({ type: 5 })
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
      <div className="flex-1 p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-[24px] font-bold text-text-primary">优惠券管理</h1>
          <div className="space-x-2">
            <Button icon={<ReloadOutlined />} onClick={fetchCoupons}>刷新</Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleModalOpen}>新增优惠券</Button>
          </div>
        </div>

        <div className="bg-white rounded-[6px] p-4 mb-4">
          <div className="flex space-x-4">
            <Input
              placeholder="搜索优惠券名称"
              style={{ width: 300 }}
              prefix={<SearchOutlined />}
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              onPressEnter={handleSearch}
            />
            <Select
              placeholder="选择类型"
              style={{ width: 150 }}
              allowClear
              value={filterType}
              onChange={(value) => setFilterType(value)}
            >
              {COUPON_TYPES.map(type => (
                <Select.Option key={type.value} value={type.value}>{type.label}</Select.Option>
              ))}
            </Select>
            <Button type="primary" onClick={handleSearch}>搜索</Button>
            <Button onClick={handleReset}>重置</Button>
          </div>
        </div>

        <div className="bg-white rounded-[6px]">
          {coupons.length > 0 ? (
            <Table columns={columns} dataSource={coupons} rowKey="id" pagination={{ pageSize: 10 }} />
          ) : (
            <div className="text-center py-12 text-text-tertiary">暂无优惠券数据</div>
          )}
        </div>
      </div>
      <Modal title="新增优惠券" open={isModalVisible} onCancel={() => setIsModalVisible(false)} footer={null}>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="type" label="优惠券类型" rules={[{ required: true, message: '请选择优惠券类型' }]} initialValue={5}>
            <Select 
              placeholder="请选择优惠券类型"
              options={COUPON_TYPES}
              onChange={(value) => setSelectedType(value)}
            />
          </Form.Item>
          {selectedType === 1 && (
            <Form.Item name="festival" label="节日名称" rules={[{ required: true, message: '请输入节日名称' }]}>
              <Input placeholder="请输入节日名称，如：双十一、春节等" />
            </Form.Item>
          )}
          <Form.Item name="title" label="优惠券名称" rules={[{ required: true, message: '请输入优惠券名称' }]}>
            <Input placeholder="请输入优惠券名称" />
          </Form.Item>
          <Form.Item name="couponPrice" label="优惠金额" rules={[{ required: true, message: '请输入优惠金额' }]}>
            <InputNumber prefix="¥" style={{ width: '100%' }} min={0} placeholder="请输入优惠金额" />
          </Form.Item>
          <Form.Item name="threshold" label="使用门槛">
            <InputNumber prefix="¥" style={{ width: '100%' }} min={0} placeholder="0表示无门槛" />
          </Form.Item>
          <Form.Item name="num" label="发放数量" rules={[{ required: true, message: '请输入发放数量' }]} initialValue={100}>
            <InputNumber style={{ width: '100%' }} min={1} />
          </Form.Item>
          <Form.Item name="expireTime" label="有效期至" rules={[{ required: true, message: '请选择有效期' }]}>
            <DatePicker style={{ width: '100%' }} showTime />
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

export default CouponManage
