import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, Badge, Tabs, List, Button, Empty, Tag, message, Spin } from 'antd'
import { BellOutlined, CheckCircleOutlined, CheckOutlined } from '@ant-design/icons'
import Header from '../components/Header'
import Sidebar from '../components/Sidebar'
import { noticeApi } from '../services/api'

const { TabPane } = Tabs

interface Notice {
  id: string
  title: string
  content: string
  type: number
  isRead: boolean
  createdAt: string
}

const NoticeList: React.FC = () => {
  const navigate = useNavigate()
  const [notices, setNotices] = useState<Notice[]>([])
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('all')
  const [unreadCount, setUnreadCount] = useState(0)

  const noticeTypes = [
    { value: 1, label: '系统公告', color: 'blue' },
    { value: 2, label: '订单通知', color: 'green' },
    { value: 3, label: '活动通知', color: 'orange' },
  ]

  const fetchNotices = async (isRead?: boolean) => {
    try {
      setLoading(true)
      const result = await noticeApi.getUserList(1, 100, isRead)
      const list = Array.isArray(result) ? result : (result.list || [])
      setNotices(list)
      
      // 计算未读数量
      const unread = list.filter((n: Notice) => !n.isRead).length
      setUnreadCount(unread)
    } catch (error) {
      console.error('获取通知列表失败:', error)
      message.error('获取通知列表失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchNotices()
  }, [])

  const handleTabChange = (key: string) => {
    setActiveTab(key)
    if (key === 'all') {
      fetchNotices()
    } else if (key === 'unread') {
      fetchNotices(false)
    } else if (key === 'read') {
      fetchNotices(true)
    }
  }

  const handleRead = async (id: string) => {
    try {
      await noticeApi.read(id)
      message.success('标记已读成功')
      fetchNotices(activeTab === 'unread' ? false : activeTab === 'read' ? true : undefined)
    } catch (error) {
      console.error('标记已读失败:', error)
      message.error('标记已读失败')
    }
  }

  const handleReadAll = async () => {
    try {
      const unreadNotices = notices.filter(n => !n.isRead)
      for (const notice of unreadNotices) {
        await noticeApi.read(notice.id)
      }
      message.success('全部标记已读成功')
      fetchNotices()
    } catch (error) {
      console.error('标记全部已读失败:', error)
      message.error('标记全部已读失败')
    }
  }

  const getNoticeTypeInfo = (type: number) => {
    return noticeTypes.find(t => t.value === type) || { label: '其他', color: 'default' }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-light">
        <Header />
        <div className="max-w-[1920px] mx-auto px-5 py-6 flex">
          <Sidebar />
          <div className="flex-1 ml-6 flex items-center justify-center">
            <Spin size="large" />
          </div>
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
          <Card 
          title={
            <div className="flex items-center">
              <BellOutlined className="text-primary mr-2 text-xl" />
              <span className="text-[18px] font-bold">消息中心</span>
              {unreadCount > 0 && (
                <Badge count={unreadCount} className="ml-2" />
              )}
            </div>
          }
          extra={
            unreadCount > 0 && (
              <Button 
                type="link" 
                icon={<CheckOutlined />}
                onClick={handleReadAll}
              >
                全部标记已读
              </Button>
            )
          }
        >
          <Tabs activeKey={activeTab} onChange={handleTabChange}>
            <TabPane 
              tab={`全部消息 (${notices.length})`} 
              key="all"
            />
            <TabPane 
              tab={`未读消息 (${unreadCount})`} 
              key="unread"
            />
            <TabPane 
              tab={`已读消息 (${notices.length - unreadCount})`} 
              key="read"
            />
          </Tabs>

          {notices.length === 0 ? (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description="暂无消息"
            />
          ) : (
            <List
              itemLayout="vertical"
              dataSource={notices}
              renderItem={(notice) => (
                <List.Item
                  key={notice.id}
                  className={`border-b border-gray-100 hover:bg-gray-50 transition-colors ${
                    !notice.isRead ? 'bg-blue-50' : ''
                  }`}
                  actions={[
                    !notice.isRead && (
                      <Button
                        type="link"
                        size="small"
                        icon={<CheckCircleOutlined />}
                        onClick={() => handleRead(notice.id)}
                      >
                        标记已读
                      </Button>
                    )
                  ]}
                >
                  <List.Item.Meta
                    title={
                      <div className="flex items-center">
                        {!notice.isRead && (
                          <Badge status="processing" className="mr-2" />
                        )}
                        <span className={notice.isRead ? 'text-gray-600' : 'font-medium'}>
                          {notice.title}
                        </span>
                        <Tag 
                          color={getNoticeTypeInfo(notice.type).color}
                          className="ml-2"
                          size="small"
                        >
                          {getNoticeTypeInfo(notice.type).label}
                        </Tag>
                      </div>
                    }
                    description={
                      <div className="text-gray-400 text-xs">
                        {notice.createdAt}
                      </div>
                    }
                  />
                  <div className="mt-2 text-gray-600 whitespace-pre-wrap">
                    {notice.content}
                  </div>
                </List.Item>
              )}
            />
          )}
          </Card>
        </div>
      </div>
    </div>
  )
}

export default NoticeList
