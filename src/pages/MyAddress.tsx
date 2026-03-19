import React, { useState, useEffect } from 'react'
import { Button, Card, Modal, Form, Input, Radio, message, Spin } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import Header from '../components/Header'
import Sidebar from '../components/Sidebar'
import { addressApi } from '../services/api'

interface Address {
  id: string
  name: string
  tel: string
  addr: string
  detailAddr: string
  isDefault: boolean
}

const MyAddress: React.FC = () => {
  const [addresses, setAddresses] = useState<Address[]>([])
  const [loading, setLoading] = useState(true)
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [editingAddress, setEditingAddress] = useState<Address | null>(null)
  const [form] = Form.useForm()

  // 获取地址列表
  useEffect(() => {
    fetchAddresses()
  }, [])

  const fetchAddresses = async () => {
    try {
      setLoading(true)
      const result = await addressApi.getList()
      const list = Array.isArray(result) ? result : (result.list || [])
      // 转换后端数据格式
      const formattedList = list.map((item: any) => ({
        id: String(item.ID || item.id),
        name: item.Name || item.name,
        tel: item.Tel || item.tel,
        addr: item.Addr || item.addr,
        detailAddr: item.DetailAddr || item.detailAddr,
        isDefault: item.IsDefault || item.isDefault || false
      }))
      setAddresses(formattedList)
    } catch (error: any) {
      message.error(error.message || '获取地址失败')
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = () => {
    setEditingAddress(null)
    form.resetFields()
    setIsModalVisible(true)
  }

  const handleEdit = (address: Address) => {
    setEditingAddress(address)
    form.setFieldsValue({
      name: address.name,
      tel: address.tel,
      addr: address.addr,
      detailAddr: address.detailAddr,
      isDefault: address.isDefault
    })
    setIsModalVisible(true)
  }

  const handleDelete = async (id: string) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这个地址吗？',
      onOk: async () => {
        try {
          await addressApi.remove([id])
          message.success('删除成功')
          fetchAddresses()
        } catch (error: any) {
          message.error(error.message || '删除失败')
        }
      }
    })
  }

  const handleSubmit = async (values: any) => {
    try {
      if (editingAddress) {
        // 编辑地址
        await addressApi.update(editingAddress.id, {
          name: values.name,
          tel: values.tel,
          addr: values.addr,
          detailAddr: values.detailAddr
        })
        message.success('修改成功')
      } else {
        // 新增地址
        await addressApi.create({
          name: values.name,
          tel: values.tel,
          addr: values.addr,
          detailAddr: values.detailAddr
        })
        message.success('添加成功')
      }
      setIsModalVisible(false)
      fetchAddresses() // 刷新列表
    } catch (error: any) {
      message.error(error.message || '保存失败')
    }
  }

  const handleSetDefault = async (id: string) => {
    try {
      await addressApi.setDefault(id)
      message.success('设置成功')
      fetchAddresses()
    } catch (error: any) {
      message.error(error.message || '设置失败')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-light">
        <Header />
        <div className="flex items-center justify-center h-[400px]">
          <Spin size="large" />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg-light">
      <Header />
      <div className="max-w-[1920px] mx-auto px-5 py-6 flex">
        <Sidebar />
        <div className="flex-1 ml-6">
          <div className="bg-white rounded-[6px] p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-[18px] font-bold text-text-primary">我的收货地址</h2>
              <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
                新增地址
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {addresses.map((address) => (
                <Card
                  key={address.id}
                  className={`relative ${address.isDefault ? 'border-primary' : ''}`}
                  actions={[
                    <Button type="text" icon={<EditOutlined />} onClick={() => handleEdit(address)}>
                      编辑
                    </Button>,
                    <Button type="text" danger icon={<DeleteOutlined />} onClick={() => handleDelete(address.id)}>
                      删除
                    </Button>,
                    !address.isDefault && (
                      <Button type="text" onClick={() => handleSetDefault(address.id)}>
                        设为默认
                      </Button>
                    )
                  ].filter(Boolean)}
                >
                  {address.isDefault && (
                    <span className="absolute top-2 right-2 px-2 py-1 bg-primary text-white text-[12px] rounded">
                      默认
                    </span>
                  )}
                  <div className="mb-2">
                    <span className="text-[16px] font-bold text-text-primary">{address.name}</span>
                    <span className="text-[14px] text-text-secondary ml-4">{address.tel}</span>
                  </div>
                  <div className="text-[14px] text-text-secondary">
                    {address.addr} {address.detailAddr}
                  </div>
                </Card>
              ))}
            </div>

            {addresses.length === 0 && (
              <div className="text-center py-12 text-text-tertiary">
                暂无收货地址，请点击右上角添加
              </div>
            )}
          </div>
        </div>
      </div>

      <Modal
        title={editingAddress ? '编辑地址' : '新增地址'}
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{ isDefault: false }}
        >
          <Form.Item
            name="name"
            label="收货人"
            rules={[{ required: true, message: '请输入收货人姓名' }]}
          >
            <Input placeholder="请输入收货人姓名" />
          </Form.Item>

          <Form.Item
            name="tel"
            label="手机号"
            rules={[
              { required: true, message: '请输入手机号' },
              { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号' }
            ]}
          >
            <Input placeholder="请输入手机号" />
          </Form.Item>

          <Form.Item
            name="addr"
            label="省市区"
            rules={[{ required: true, message: '请输入省市区' }]}
          >
            <Input placeholder="请输入省市区，如：广东省深圳市南山区" />
          </Form.Item>

          <Form.Item
            name="detailAddr"
            label="详细地址"
            rules={[{ required: true, message: '请输入详细地址' }]}
          >
            <Input.TextArea placeholder="请输入详细地址，如：xx街道xx号" rows={3} />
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

export default MyAddress
