import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Checkbox, Input, Button, Pagination, message, Spin, Popconfirm, Modal, QRCode } from 'antd'
import Header from '../components/Header'
import Sidebar from '../components/Sidebar'
import { useAppContext } from '../contexts/AppContext'
import { orderApi } from '../services/api'
import dayjs from 'dayjs'
import { getImageUrl } from '../utils/image'

const { Search } = Input

// 订单状态: 1-待付款 2-已付款/待发货 3-已发货/待收货 4-已收货/待评价 5-已评价 6-已取消
const statusTabs = [
  { key: 'all', label: '全部' },
  { key: '1', label: '待付款' },
  { key: '2', label: '待发货' },
  { key: '3', label: '待收货' },
  { key: '4', label: '待评价' },
  { key: '5', label: '已完成' },
]

const statusColors: Record<number, string> = {
  1: 'text-tertiary',      // 待付款
  2: 'text-pay',           // 待发货
  3: 'text-warning',       // 待收货
  4: 'text-purple-600',    // 待评价
  5: 'text-success',       // 已完成
  6: 'text-primary',       // 已取消
}

const statusLabels: Record<number, string> = {
  1: '待付款',
  2: '待发货',
  3: '待收货',
  4: '待评价',
  5: '已完成',
  6: '已取消',
}

// 计算订单剩余时间（15分钟过期）
const useOrderCountdown = (createdAt: string, status: number) => {
  const [remainingTime, setRemainingTime] = useState<string>('')

  useEffect(() => {
    if (status !== 1) {
      setRemainingTime('')
      return
    }

    const calculateRemaining = () => {
      const created = dayjs(createdAt)
      const expireTime = created.add(15, 'minute')
      const now = dayjs()
      const diff = expireTime.diff(now, 'second')

      if (diff <= 0) {
        setRemainingTime('已过期')
        return
      }

      const minutes = Math.floor(diff / 60)
      const seconds = diff % 60
      setRemainingTime(`${minutes}分${seconds.toString().padStart(2, '0')}秒`)
    }

    calculateRemaining()
    const timer = setInterval(calculateRemaining, 1000)

    return () => clearInterval(timer)
  }, [createdAt, status])

  return remainingTime
}

// 订单项组件
const OrderItem: React.FC<{
  order: any
  selectedOrders: number[]
  onSelectOrder: (orderId: number, checked: boolean) => void
  onPayOrder: (order: any) => void
  onCancelOrder: (orderId: string) => void
  onConfirmReceive: (orderId: number, orderNo: string) => void
  navigate: any
}> = ({ order, selectedOrders, onSelectOrder, onPayOrder, onCancelOrder, onConfirmReceive, navigate }) => {
  const remainingTime = useOrderCountdown(order.createdAt, order.status)

  return (
    <div
      className="bg-white rounded-[6px] p-4 hover:shadow-sm transition-shadow"
    >
      <div className="flex items-center justify-between pb-4 border-b border-divider mb-4">
        <div className="flex items-center space-x-4">
          <Checkbox 
            checked={order.id ? selectedOrders.includes(order.id) : false}
            onChange={(e) => {
              e.stopPropagation()
              if (order.id) {
                onSelectOrder(order.id, e.target.checked)
              }
            }}
          />
          <span className="text-[12px] text-text-tertiary">{order.createTime}</span>
          <span className="text-[12px] text-text-tertiary">订单号：{order.orderId}</span>
        </div>
        <div className="flex items-center space-x-4">
          <span className={`text-[14px] font-medium ${statusColors[order.status]}`}>
            {statusLabels[order.status]}
          </span>
          {order.status === 1 && remainingTime && (
            <span className="text-[12px] text-red-500">
              剩余{remainingTime}
            </span>
          )}
          {/* 待付款订单显示付款和取消按钮 */}
          {order.status === 1 && (
            <>
              <Button 
                type="primary" 
                size="small"
                onClick={(e) => {
                  e.stopPropagation()
                  onPayOrder(order)
                }}
              >
                付款
              </Button>
              <Popconfirm
                title="确认取消订单？"
                onConfirm={() => order.id && onCancelOrder(String(order.id))}
                okText="确定"
                cancelText="取消"
              >
                <Button 
                  size="small"
                  onClick={(e) => e.stopPropagation()}
                >
                  取消
                </Button>
              </Popconfirm>
            </>
          )}
          {/* 待收货订单显示确认收货按钮 */}
          {order.status === 3 && order.id && (
            <Popconfirm
              title="确认收货？"
              description="确认收到商品后，订单将进入待评价状态"
              onConfirm={() => onConfirmReceive(order.id, order.orderId)}
              okText="确定"
              cancelText="取消"
            >
              <Button 
                type="primary"
                size="small"
                onClick={(e) => e.stopPropagation()}
              >
                确认收货
              </Button>
            </Popconfirm>
          )}
        </div>
      </div>
      <div onClick={() => navigate(`/order/${order.orderId}`)} className="cursor-pointer">
        {order.products.map((item: any) => (
          <div key={item.id} className="flex items-center space-x-4 pb-4">
            <img
              src={getImageUrl(item.product.image)}
              alt=""
              className="w-[60px] h-[60px] rounded-[4px] object-cover"
            />
            <div className="flex-1">
              <div className="text-[14px] text-text-primary">{item.product.name}</div>
              <div className="text-[12px] text-text-tertiary">{item.spec}</div>
            </div>
            <div className="text-[14px] text-text-primary">¥{(item.product.price / 100).toFixed(2)}</div>
            <div className="text-[14px] text-text-tertiary">x{item.count}</div>
            {order.status === 4 && (
              <Button type="primary" size="small">
                去评论
              </Button>
            )}
          </div>
        ))}
      </div>
      <div className="flex items-center justify-end pt-4 border-t border-divider space-x-4">
        {order.discountPrice > 0 && (
          <span className="text-[14px] text-text-primary">
            优惠：<span className="text-primary">-¥{(order.discountPrice / 100).toFixed(2)}</span>
          </span>
        )}
        <span className="text-[14px] text-text-primary">
          实付款：<span className="text-[16px] font-bold text-primary">¥{(order.payPrice / 100).toFixed(2)}</span>
        </span>
      </div>
    </div>
  )
}

const MyOrders: React.FC = () => {
  const navigate = useNavigate()
  const { state, fetchOrders, dispatch } = useAppContext()
  
  const [activeStatus, setActiveStatus] = useState('all')
  const [searchText, setSearchText] = useState('')
  const [loading, setLoading] = useState(true)
  const [selectedOrders, setSelectedOrders] = useState<number[]>([])
  const [payModalVisible, setPayModalVisible] = useState(false)
  const [currentOrder, setCurrentOrder] = useState<any>(null)

  useEffect(() => {
    loadOrders()
  }, [])

  const loadOrders = async () => {
    try {
      setLoading(true)
      await fetchOrders()
    } catch (error) {
      console.error('获取订单列表失败:', error)
      message.error('获取订单列表失败')
    } finally {
      setLoading(false)
    }
  }

  const filteredOrders = state.orders.filter((order) => {
    const matchesStatus = activeStatus === 'all' || order.status === parseInt(activeStatus)
    const matchesSearch = !searchText || order.orderId.includes(searchText)
    return matchesStatus && matchesSearch
  })

  // 全选/取消全选
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedOrders(filteredOrders.map(o => o.id).filter((id): id is number => !!id))
    } else {
      setSelectedOrders([])
    }
  }

  // 选择单个订单
  const handleSelectOrder = (orderId: number, checked: boolean) => {
    if (checked) {
      setSelectedOrders([...selectedOrders, orderId])
    } else {
      setSelectedOrders(selectedOrders.filter(id => id !== orderId))
    }
  }

  // 删除订单
  const handleDeleteOrders = async () => {
    if (selectedOrders.length === 0) {
      message.warning('请选择要删除的订单')
      return
    }
    try {
      // 调用后端删除API
      await orderApi.cancel(selectedOrders.map(id => String(id)))
      message.success('订单删除成功')
      setSelectedOrders([])
      // 刷新订单列表
      loadOrders()
    } catch (error) {
      console.error('删除订单失败:', error)
      message.error('删除订单失败')
    }
  }

  // 支付订单
  const handlePayOrder = (order: any) => {
    setCurrentOrder(order)
    setPayModalVisible(true)
  }

  // 取消订单
  const handleCancelOrder = async (orderId: string) => {
    try {
      // 调用后端取消订单API
      await orderApi.cancel([orderId])
      message.success('订单取消成功')
      dispatch({ type: 'UPDATE_ORDER_STATUS', payload: { orderId, status: 6 } })
      loadOrders()
    } catch (error) {
      message.error('取消订单失败')
    }
  }

  // 确认收货
  const handleConfirmReceive = async (orderId: number, orderNo: string) => {
    try {
      await orderApi.confirmReceive(String(orderId))
      message.success('确认收货成功')
      dispatch({ type: 'UPDATE_ORDER_STATUS', payload: { orderId: orderNo, status: 4 } })
      loadOrders()
    } catch (error) {
      console.error('确认收货失败:', error)
      message.error('确认收货失败')
    }
  }

  // 确认支付
  const handleConfirmPay = async () => {
    if (currentOrder) {
      try {
        // 调用后端支付回调API
        await orderApi.payCallback(currentOrder.orderId)
        message.success('支付成功')
        dispatch({ type: 'UPDATE_ORDER_STATUS', payload: { orderId: currentOrder.orderId, status: 2 } })
        setPayModalVisible(false)
        setCurrentOrder(null)
        loadOrders()
      } catch (error) {
        console.error('支付失败:', error)
        message.error('支付失败，请重试')
      }
    }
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
          <div className="bg-white rounded-[6px] p-4 mb-4 flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Checkbox 
                checked={selectedOrders.length === filteredOrders.length && filteredOrders.length > 0}
                indeterminate={selectedOrders.length > 0 && selectedOrders.length < filteredOrders.length}
                onChange={(e) => handleSelectAll(e.target.checked)}
              >
                全选
              </Checkbox>
              <Popconfirm
                title="确认删除选中的订单？"
                onConfirm={handleDeleteOrders}
                okText="确定"
                cancelText="取消"
                disabled={selectedOrders.length === 0}
              >
                <Button type="text" className="text-[14px]" disabled={selectedOrders.length === 0}>删除</Button>
              </Popconfirm>
            </div>
            <Search
              placeholder="查询订单号"
              allowClear
              enterButton="搜索"
              style={{ width: 300 }}
              onSearch={(value) => setSearchText(value)}
            />
          </div>

          <div className="bg-white rounded-[6px] mb-4">
            <div className="flex justify-between px-4 py-3 border-b border-divider">
              {statusTabs.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveStatus(tab.key)}
                  className={`text-[14px] pb-2 flex-1 text-center ${
                    activeStatus === tab.key
                      ? 'text-primary border-b-2 border-primary'
                      : 'text-text-primary hover:text-primary'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {filteredOrders.map((order) => (
              <OrderItem
                key={order.orderId}
                order={order}
                selectedOrders={selectedOrders}
                onSelectOrder={handleSelectOrder}
                onPayOrder={handlePayOrder}
                onCancelOrder={handleCancelOrder}
                onConfirmReceive={handleConfirmReceive}
                navigate={navigate}
              />
            ))}
          </div>

          <div className="flex justify-center mt-6">
            <Pagination defaultCurrent={1} total={filteredOrders.length} pageSize={10} />
          </div>
        </div>
      </div>

      {/* 支付弹窗 */}
      <Modal
        title="订单支付"
        open={payModalVisible}
        onOk={handleConfirmPay}
        onCancel={() => {
          setPayModalVisible(false)
          setCurrentOrder(null)
        }}
        okText="确认支付"
        cancelText="取消"
      >
        {currentOrder && (
          <div className="text-center py-4">
            <div className="text-[16px] text-text-primary mb-4">
              订单号：{currentOrder.orderId}
            </div>
            <div className="text-[14px] text-text-secondary mb-4">
              实付款：<span className="text-[20px] font-bold text-primary">¥{(currentOrder.payPrice / 100).toFixed(2)}</span>
            </div>
            <div className="flex justify-center">
              <QRCode value={currentOrder.orderId} size={200} />
            </div>
            <div className="text-[12px] text-text-tertiary mt-4">
              请使用微信或支付宝扫描二维码完成支付
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default MyOrders