import React, { useEffect, useState } from 'react'
import { Table, Rate, message, Input, Button } from 'antd'
import { SearchOutlined, ReloadOutlined } from '@ant-design/icons'
import AdminSidebar from '../../components/AdminSidebar'
import { adminApi } from '../../services/api'

interface Comment {
  id: number
  userID: number
  orderGoodsID: number
  orderID: number
  goodsID: number
  content: string
  level: number
  images: string[]
  createdAt: string
  updatedAt: string
}

const CommentManage: React.FC = () => {
  const [comments, setComments] = useState<Comment[]>([])
  const [allComments, setAllComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(false)
  const [searchKeyword, setSearchKeyword] = useState('')

  const fetchComments = async () => {
    setLoading(true)
    try {
      const result = await adminApi.getAllComments()
      // 处理后端返回的数据结构
      const list = result.list || result.data?.list || []
      setAllComments(list)
      setComments(list)
    } catch (error) {
      console.error('获取评价列表失败:', error)
      message.error('获取评价列表失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchComments()
  }, [])

  const handleSearch = () => {
    if (!searchKeyword.trim()) {
      setComments(allComments)
      return
    }
    const keyword = searchKeyword.toLowerCase()
    const filtered = allComments.filter(c =>
      c.content?.toLowerCase().includes(keyword) ||
      String(c.id).includes(keyword) ||
      String(c.userID).includes(keyword)
    )
    setComments(filtered)
  }

  const handleReset = () => {
    setSearchKeyword('')
    setComments(allComments)
  }

  const columns = [
    { title: '评价ID', dataIndex: 'id', key: 'id', width: 80 },
    { title: '用户ID', dataIndex: 'userID', key: 'userID', width: 80 },
    { title: '订单ID', dataIndex: 'orderID', key: 'orderID', width: 80 },
    { title: '商品ID', dataIndex: 'goodsID', key: 'goodsID', width: 80 },
    { title: '评价内容', dataIndex: 'content', key: 'content', ellipsis: true },
    { title: '评分', dataIndex: 'level', key: 'level', width: 120, render: (v: number) => <Rate disabled defaultValue={v} /> },
    { title: '评价时间', dataIndex: 'createdAt', key: 'createdAt', width: 180 },
  ]

  return (
    <div className="min-h-screen bg-bg-light flex">
      <AdminSidebar />
      <div className="flex-1 p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-[24px] font-bold text-text-primary">评价管理</h1>
          <Button icon={<ReloadOutlined />} onClick={fetchComments}>刷新</Button>
        </div>

        <div className="bg-white rounded-[6px] p-4 mb-4">
          <div className="flex space-x-4">
            <Input
              placeholder="搜索评价内容/ID"
              style={{ width: 300 }}
              prefix={<SearchOutlined />}
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              onPressEnter={handleSearch}
            />
            <Button type="primary" onClick={handleSearch}>搜索</Button>
            <Button onClick={handleReset}>重置</Button>
          </div>
          <p className="text-[14px] text-text-secondary mt-2">
            提示：评价只能在删除关联订单时连带删除，此处仅支持查看评价信息
          </p>
        </div>

        <div className="bg-white rounded-[6px]">
          <Table
            columns={columns}
            dataSource={comments}
            rowKey="id"
            pagination={{ pageSize: 10 }}
            loading={loading}
          />
        </div>
      </div>
    </div>
  )
}

export default CommentManage
