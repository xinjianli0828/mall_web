import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'

const menuItems = [
  { key: '/orders', label: '我的订单' },
  { key: '/footprint', label: '我的足迹' },
  { key: '/favorites', label: '我的收藏' },
  { key: '/comments', label: '我的评价' },
  { key: '/address', label: '我的地址' },
  { key: '/coupons', label: '我的优惠券' },
  { key: '/notices', label: '消息中心' },
  { key: '/profile', label: '个人中心' },
]

const Sidebar: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <div className="w-[200px] bg-white h-full p-4">
      <div className="text-[16px] font-bold text-text-primary mb-6">我的商城</div>
      <ul className="space-y-2">
        {menuItems.map((item) => (
          <li key={item.key}>
            <button
              onClick={() => navigate(item.key)}
              className={`w-full text-left px-4 py-3 rounded-[4px] text-[14px] transition-colors ${
                location.pathname === item.key
                  ? 'text-primary bg-primary-light'
                  : 'text-text-primary hover:text-primary hover:bg-bg-light'
              }`}
            >
              {item.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default Sidebar