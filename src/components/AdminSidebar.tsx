import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  DashboardOutlined,
  ShoppingOutlined,
  UserOutlined,
  GiftOutlined,
  CommentOutlined,
  ThunderboltOutlined,
  MessageOutlined,
  OrderedListOutlined,
  LogoutOutlined
} from '@ant-design/icons'
import { Button, message } from 'antd'

const menuItems = [
  { key: '/admin/dashboard', label: '数据概览', icon: <DashboardOutlined /> },
  { key: '/admin/orders', label: '订单管理', icon: <OrderedListOutlined /> },
  { key: '/admin/goods', label: '商品管理', icon: <ShoppingOutlined /> },
  { key: '/admin/users', label: '用户管理', icon: <UserOutlined /> },
  { key: '/admin/coupons', label: '优惠券管理', icon: <GiftOutlined /> },
  { key: '/admin/comments', label: '评价管理', icon: <CommentOutlined /> },
  { key: '/admin/seckill', label: '秒杀管理', icon: <ThunderboltOutlined /> },
  { key: '/admin/messages', label: '消息管理', icon: <MessageOutlined /> },
]

const AdminSidebar: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => {
    // 清除登录信息
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    message.success('退出登录成功')
    // 跳转到登录页
    navigate('/login')
  }

  return (
    <div className="w-[220px] bg-white h-screen sticky top-0 shadow-sm flex flex-col">
      <div className="p-6 border-b border-divider">
        <div className="text-[20px] font-bold text-primary">宠物商城</div>
        <div className="text-[12px] text-text-tertiary mt-1">管理后台</div>
      </div>
      <ul className="p-4 space-y-1 flex-1">
        {menuItems.map((item) => (
          <li key={item.key}>
            <button
              onClick={() => navigate(item.key)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-[6px] text-[14px] transition-colors ${
                location.pathname === item.key
                  ? 'text-primary bg-primary-light font-medium'
                  : 'text-text-secondary hover:text-primary hover:bg-bg-light'
              }`}
            >
              <span className={location.pathname === item.key ? 'text-primary' : 'text-text-tertiary'}>
                {item.icon}
              </span>
              <span>{item.label}</span>
            </button>
          </li>
        ))}
      </ul>
      
      {/* 退出登录按钮 */}
      <div className="p-4 border-t border-divider">
        <Button
          type="text"
          danger
          icon={<LogoutOutlined />}
          onClick={handleLogout}
          className="w-full flex items-center justify-center"
        >
          退出登录
        </Button>
      </div>
    </div>
  )
}

export default AdminSidebar
