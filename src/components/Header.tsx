import React, { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Input, Badge, Dropdown } from 'antd'
import { ShoppingCartOutlined, HeartOutlined, UserOutlined, DownOutlined } from '@ant-design/icons'
import { useAppContext } from '../contexts/AppContext'

const { Search } = Input

const Header: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { state, dispatch } = useAppContext()
  const cartCount = state.cartItems.reduce((sum, item) => sum + item.count, 0)
  const user = state.user
  const [searchKeyword, setSearchKeyword] = useState('')

  // 在以下页面不显示搜索框：购物车、支付、用户中心页面
  const noSearchPages = ['/cart', '/order/confirm', '/orders', '/footprint', '/favorites', '/comments', '/address', '/coupons', '/notices', '/profile']
  const isHideSearch = noSearchPages.includes(location.pathname)

  const handleSearch = (value: string) => {
    if (value.trim()) {
      // 将搜索关键词传递给首页，通过URL参数
      navigate(`/?search=${encodeURIComponent(value.trim())}`)
    } else {
      navigate('/')
    }
  }

  const handleLogout = () => {
    // 清除 localStorage 中的 token
    localStorage.removeItem('token')
    dispatch({ type: 'LOGOUT' })
    navigate('/')
  }

  const userMenuItems = [
    { key: 'orders', label: <Link to="/orders">我的订单</Link> },
    { key: 'footprint', label: <Link to="/footprint">我的足迹</Link> },
    { key: 'favorites', label: <Link to="/favorites">我的收藏</Link> },
    { key: 'comments', label: <Link to="/comments">我的评价</Link> },
    { key: 'address', label: <Link to="/address">我的地址</Link> },
    { key: 'coupons', label: <Link to="/coupons">我的优惠券</Link> },
    { key: 'notices', label: <Link to="/notices">消息中心</Link> },
    { key: 'profile', label: <Link to="/profile">个人中心</Link> },
    { type: 'divider' as const },
    { key: 'logout', label: <span onClick={handleLogout}>退出登录</span> },
  ]

  return (
    <div className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-[1920px] mx-auto px-5">
        <div className="flex items-center justify-between py-3">
          <div className="flex items-center space-x-4">
            <Link to="/" className="text-[24px] font-semibold text-primary">
              宠物商城
            </Link>
            <span className="text-[12px] text-text-tertiary">宠爱快人一步</span>
          </div>
          <div className="flex items-center space-x-6">
            <Link to="/cart" className="flex items-center space-x-1 text-[14px] text-text-primary hover:text-primary">
              <Badge count={cartCount} size="small">
                <ShoppingCartOutlined style={{ fontSize: 20 }} />
              </Badge>
              <span>购物车</span>
            </Link>
            <Link to="/favorites" className="flex items-center space-x-1 text-[14px] text-text-primary hover:text-primary">
              <HeartOutlined style={{ fontSize: 20 }} />
              <span>收藏夹</span>
            </Link>
            {user ? (
              <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
                <div className="flex items-center space-x-1 text-[14px] text-text-primary hover:text-primary cursor-pointer">
                  <UserOutlined style={{ fontSize: 20 }} />
                  <span>{user.name}</span>
                  <DownOutlined style={{ fontSize: 12 }} />
                </div>
              </Dropdown>
            ) : (
              <div className="flex items-center space-x-4">
                <Link to="/login" className="text-[14px] text-primary hover:text-primary">
                  登录
                </Link>
                <Link to="/register" className="text-[14px] text-primary hover:text-primary">
                  注册
                </Link>
              </div>
            )}
          </div>
        </div>
        {!isHideSearch && (
          <div className="py-4 flex justify-center">
            <div className="w-[70%]">
              <Search
                placeholder="搜索你需要的宠物商品"
                allowClear
                enterButton="搜索"
                size="large"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                onSearch={handleSearch}
                className="rounded-full"
                style={{ borderRadius: 20 }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Header
