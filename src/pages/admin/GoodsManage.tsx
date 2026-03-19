import React, { useState, useEffect } from 'react'
import { Table, Button, Modal, Form, Input, InputNumber, Select, Switch, message, Popconfirm, Checkbox, Card, Upload } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, GiftOutlined, UploadOutlined } from '@ant-design/icons'
import AdminSidebar from '../../components/AdminSidebar'
import { useAppContext } from '../../contexts/AppContext'
import { imageApi, goodsApi } from '../../services/api'
import { getImageUrl } from '../../utils/image'

const { Option } = Select

const GoodsManage: React.FC = () => {
  const { state, dispatch } = useAppContext()
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [editingGoods, setEditingGoods] = useState<any>(null)
  const [form] = Form.useForm()
  const [uploadLoading, setUploadLoading] = useState(false)
  const [imageUrl, setImageUrl] = useState<string>('')
  const [imageRelativePath, setImageRelativePath] = useState<string>('')
  const [products, setProducts] = useState<any[]>([])
  const [allProducts, setAllProducts] = useState<any[]>([])
  const [productsLoading, setProductsLoading] = useState(false)
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
    showSizeChanger: false,
    showQuickJumper: true,
    showTotal: (total: number) => `共 ${total} 条`
  })
  const [searchKeyword, setSearchKeyword] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(undefined)

  const columns = [
    {
      title: '商品ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
    },
    {
      title: '商品图片',
      dataIndex: 'cover',
      key: 'cover',
      width: 100,
      render: (_: any, record: any) => {
        const cover = record.cover || (record.Images && record.Images.length > 0 ? record.Images[0] : '')
        const imgUrl = getImageUrl(cover)
        return (
          <img
            src={imgUrl}
            alt=""
            className="w-16 h-16 object-cover rounded"
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect fill="%23f0f0f0" width="64" height="64"/><text x="32" y="36" text-anchor="middle" fill="%23999" font-size="12">无图片</text></svg>'
            }}
          />
        )
      },
    },
    {
      title: '商品名称',
      dataIndex: 'title',
      key: 'title',
      ellipsis: true,
    },
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category',
      width: 120,
    },
    {
      title: '价格',
      dataIndex: 'price',
      key: 'price',
      width: 100,
      render: (price: number) => `¥${(price / 100).toFixed(2)}`,
    },
    {
      title: '销量',
      dataIndex: 'salesNum',
      key: 'salesNum',
      width: 80,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: number, record: any) => (
        <Switch 
          checked={status === 1} 
          size="small" 
          onChange={(checked) => handleStatusChange(record.id, checked)}
        />
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_: any, record: any) => (
        <div className="space-x-2">
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确认删除"
            description="确定要删除这个商品吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="text" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </div>
      ),
    },
  ]

  const fetchProducts = async (page: number = 1) => {
    try {
      setProductsLoading(true)
      const result = await goodsApi.getAdminList(page, 100)
      const list = Array.isArray(result) ? result : (result.list || [])
      const total = Array.isArray(result) ? 0 : (result.count || 0)
      setAllProducts(list)
      setProducts(list)
      setPagination(prev => ({ ...prev, current: page, total }))
    } catch (error) {
      console.error('获取商品列表失败:', error)
      message.error('获取商品列表失败')
    } finally {
      setProductsLoading(false)
    }
  }

  const handleSearch = () => {
    let filtered = allProducts
    
    // 按关键词搜索商品名称
    if (searchKeyword) {
      const keyword = searchKeyword.toLowerCase()
      filtered = filtered.filter(p => 
        p.title && p.title.toLowerCase().includes(keyword)
      )
    }
    
    // 按分类筛选
    if (selectedCategory) {
      filtered = filtered.filter(p => p.category === selectedCategory)
    }
    
    setProducts(filtered)
    setPagination(prev => ({ ...prev, current: 1, total: filtered.length }))
  }

  const handleReset = () => {
    setSearchKeyword('')
    setSelectedCategory(undefined)
    setProducts(allProducts)
    setPagination(prev => ({ ...prev, current: 1, total: allProducts.length }))
  }

  const handleTableChange = (pag: any) => {
    fetchProducts(pag.current)
  }

  useEffect(() => {
    fetchProducts()
  }, [])

  const handleAdd = () => {
    setEditingGoods(null)
    setImageUrl('')
    setImageRelativePath('')
    form.resetFields()
    setIsModalVisible(true)
  }

  const handleEdit = (record: any) => {
    setEditingGoods(record)
    const cover = record.cover || (record.Images && record.Images.length > 0 ? record.Images[0] : '')
    const imgUrl = getImageUrl(cover)
    setImageUrl(imgUrl || '')
    setImageRelativePath(cover || '')
    form.setFieldsValue({
      Title: record.title,
      Category: record.category,
      price: record.price ? record.price / 100 : 0,
      Inventory: record.inventory || 100,
      Abstract: record.abstract || '',
      Content: record.content || '',
    })
    setIsModalVisible(true)
  }

  const handleDelete = async (id: string) => {
    try {
      await goodsApi.delete([id])
      message.success('删除成功')
      fetchProducts()
    } catch (error) {
      message.error('删除失败')
    }
  }

  const handleStatusChange = async (id: string, checked: boolean) => {
    try {
      const newStatus = checked ? 1 : 2
      await goodsApi.updateStatus(id, newStatus)
      message.success(checked ? '商品已上架' : '商品已下架')
      fetchProducts()
    } catch (error: any) {
      console.error('更新商品状态失败:', error)
      message.error(error.message || '更新状态失败')
    }
  }

  const handleUpload = async (file: File) => {
    setUploadLoading(true)
    try {
      const path = await imageApi.upload(file)
      const url = getImageUrl(path)
      setImageUrl(url)
      setImageRelativePath(path)
      form.setFieldsValue({ image: url })
      message.success('图片上传成功')
    } catch (error: any) {
      console.error('上传错误:', error)
      message.error(`图片上传失败: ${error.message}`)
    } finally {
      setUploadLoading(false)
    }
    return false
  }

  const handleSubmit = async (values: any) => {
    try {
      const goodsData = {
        title: values.Title,
        category: values.Category,
        price: Math.round(values.price * 100),
        images: imageRelativePath ? [imageRelativePath] : [],
        abstract: values.Abstract || values.Title,
        content: values.Content || '',
        inventory: values.Inventory || 100,
      }

      if (editingGoods) {
        await goodsApi.update({ id: editingGoods.id, ...goodsData })
        message.success('修改成功')
      } else {
        await goodsApi.create(goodsData)
        if (values.enableCoupon) {
          message.success('添加成功，已创建商品优惠券')
        } else {
          message.success('添加成功')
        }
      }
      
      setIsModalVisible(false)
      fetchProducts()
    } catch (error: any) {
      message.error(error.message || '操作失败')
    }
  }

  return (
    <div className="min-h-screen bg-bg-light flex">
      <AdminSidebar />
      <div className="flex-1 p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-[24px] font-bold text-text-primary">商品管理</h1>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            新增商品
          </Button>
        </div>

        <div className="bg-white rounded-[6px] p-4 mb-4">
          <div className="flex space-x-4">
            <Input.Search
              placeholder="搜索商品名称"
              style={{ width: 300 }}
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              onSearch={handleSearch}
            />
            <Select 
              placeholder="选择分类" 
              style={{ width: 150 }} 
              allowClear
              value={selectedCategory}
              onChange={(value) => setSelectedCategory(value)}
            >
              <Option value="主粮专区">主粮专区</Option>
              <Option value="零食专区">零食专区</Option>
              <Option value="玩具专区">玩具专区</Option>
              <Option value="洗护用品">洗护用品</Option>
              <Option value="服饰窝具">服饰窝具</Option>
              <Option value="医疗保健">医疗保健</Option>
            </Select>
            <Button type="primary" onClick={handleSearch}>搜索</Button>
            <Button onClick={handleReset}>重置</Button>
          </div>
        </div>

        <div className="bg-white rounded-[6px]">
          <Table
            columns={columns}
            dataSource={products}
            rowKey="id"
            pagination={pagination}
            onChange={handleTableChange}
            loading={productsLoading}
          />
        </div>
      </div>

      <Modal
        title={editingGoods ? '编辑商品' : '新增商品'}
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
        width={700}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="Title"
            label="商品名称"
            rules={[{ required: true, message: '请输入商品名称' }]}
          >
            <Input placeholder="请输入商品名称" />
          </Form.Item>

          <Form.Item
            name="Category"
            label="商品分类"
            rules={[{ required: true, message: '请选择商品分类' }]}
          >
            <Select placeholder="请选择商品分类">
              <Option value="主粮专区">主粮专区</Option>
              <Option value="零食专区">零食专区</Option>
              <Option value="玩具专区">玩具专区</Option>
              <Option value="洗护用品">洗护用品</Option>
              <Option value="服饰窝具">服饰窝具</Option>
              <Option value="医疗保健">医疗保健</Option>
            </Select>
          </Form.Item>

          <div className="flex space-x-4">
            <Form.Item
              name="price"
              label="售价"
              rules={[{ required: true, message: '请输入售价' }]}
              className="flex-1"
            >
              <InputNumber
                prefix="¥"
                style={{ width: '100%' }}
                min={0}
                step={0.01}
                placeholder="请输入售价"
              />
            </Form.Item>
          </div>

          <Form.Item
            name="Inventory"
            label="库存"
          >
            <InputNumber
              style={{ width: '100%' }}
              min={0}
              placeholder="请输入库存数量"
              defaultValue={100}
            />
          </Form.Item>

          <Form.Item
            label="商品图片"
            required
          >
            <div className="flex items-center space-x-4">
              {imageUrl && (
                <img 
                  src={imageUrl} 
                  alt="预览" 
                  className="w-24 h-24 object-cover rounded border"
                />
              )}
              <Upload
                beforeUpload={handleUpload}
                showUploadList={false}
                accept=".jpg,.jpeg,.png,.webp"
              >
                <Button 
                  icon={<UploadOutlined />} 
                  loading={uploadLoading}
                >
                  {imageUrl ? '更换图片' : '上传图片'}
                </Button>
              </Upload>
            </div>
            <div className="text-[12px] text-gray-400 mt-2">
              支持 JPG、PNG、WebP 格式，大小不超过 5MB
            </div>
          </Form.Item>

          <Form.Item
            name="Abstract"
            label="商品简介"
          >
            <Input.TextArea rows={2} placeholder="请输入商品简介" />
          </Form.Item>

          <Form.Item
            name="Content"
            label="商品详情"
          >
            <Input.TextArea rows={4} placeholder="请输入商品详情描述" />
          </Form.Item>

          {!editingGoods && (
            <Card className="mb-4 bg-primary-light border-primary">
              <Form.Item
                name="enableCoupon"
                valuePropName="checked"
                className="mb-0"
              >
                <Checkbox>
                  <div className="flex items-center">
                    <GiftOutlined className="text-primary mr-2" />
                    <span className="text-[14px] font-medium">发布商品优惠券</span>
                  </div>
                </Checkbox>
              </Form.Item>
              <div className="text-[12px] text-text-secondary mt-2 ml-6">
                勾选后，系统将根据新商品优惠券模板自动创建该商品的专属优惠券
              </div>
            </Card>
          )}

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

export default GoodsManage
