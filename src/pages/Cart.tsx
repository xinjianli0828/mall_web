import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Checkbox, Button, message, Modal, Spin, Select } from 'antd'
import { DeleteOutlined } from '@ant-design/icons'
import Header from '../components/Header'
import { useAppContext } from '../contexts/AppContext'
import { cartApi, couponApi } from '../services/api'
import { getImageUrl } from '../utils/image'

interface UserCoupon {
  id: number
  title: string
  couponPrice: number
  threshold: number
  endTime: string
}

const Cart: React.FC = () => {
  const navigate = useNavigate()
  const { state, dispatch, fetchCart: fetchCartFromContext } = useAppContext()
  const [loading, setLoading] = useState(true)
  const [userCoupons, setUserCoupons] = useState<UserCoupon[]>([])
  const [selectedCoupon, setSelectedCoupon] = useState<number | null>(null)

  // 计算选中的商品和总价
  const checkedItems = state.cartItems.filter(item => item.checked)
  const totalPrice = checkedItems.reduce((sum, item) => {
    const price = item.product.price || 0
    const priceNum = typeof price === 'number' ? price : parseFloat(String(price))
    return sum + priceNum * item.count
  }, 0)

  useEffect(() => {
    const loadCart = async () => {
      try {
        setLoading(true)
        await fetchCartFromContext()
      } catch (error) {
        console.error('获取购物车失败:', error)
      } finally {
        setLoading(false)
      }
    }
    loadCart()
  }, [])

  // 当购物车数据加载后，获取用户可用的优惠券
  useEffect(() => {
    if (!loading) {
      fetchUserCoupons()
    }
  }, [loading])

  // 当订单金额变化时，重新过滤优惠券
  useEffect(() => {
    if (!loading && userCoupons.length > 0) {
      // 检查当前选中的优惠券是否仍然有效
      if (selectedCoupon) {
        const selectedCouponData = userCoupons.find(c => c.id === selectedCoupon)
        if (selectedCouponData && selectedCouponData.threshold > totalPrice) {
          setSelectedCoupon(null)
          message.warning('订单金额变化，已取消选择不满足条件的优惠券')
        }
      }
    }
  }, [totalPrice])

  // 获取用户未使用的优惠券，并根据当前订单金额过滤
  const fetchUserCoupons = async () => {
    try {
      const result = await couponApi.getUserCoupons(1, 100, 2) // status=2 未使用
      const list = Array.isArray(result) ? result : (result.list || [])
      // 过滤出满足使用门槛的优惠券
      const validCoupons = list.filter((coupon: any) => {
        const threshold = coupon.threshold || coupon.Threshold || 0
        return threshold <= totalPrice
      })
      setUserCoupons(validCoupons.map((item: any) => ({
        id: item.id || item.ID,
        title: item.title || item.Title,
        couponPrice: item.couponPrice || item.CouponPrice,
        threshold: item.threshold || item.Threshold,
        endTime: item.endTime || item.EndTime
      })))
      // 如果当前选中的优惠券不再满足条件，取消选择
      if (selectedCoupon) {
        const stillValid = validCoupons.some((c: any) => (c.id || c.ID) === selectedCoupon)
        if (!stillValid) {
          setSelectedCoupon(null)
        }
      }
    } catch (error) {
      console.error('获取优惠券失败:', error)
    }
  }

  const getPrice = (price: number) => {
    if (!price) return '0.00'
    const priceNum = typeof price === 'number' ? price : parseFloat(price)
    return (priceNum / 100).toFixed(2)
  }

  // 计算优惠金额
  const discountAmount = selectedCoupon ? userCoupons.find(c => c.id === selectedCoupon)?.couponPrice || 0 : 0
  const finalPrice = Math.max(0, totalPrice - discountAmount)

  const allChecked = state.cartItems.length > 0 && state.cartItems.every(item => item.checked)

  const handleQuantityChange = async (id: string, delta: number) => {
    const item = state.cartItems.find(i => i.id === id)
    if (item) {
      const newCount = Math.max(1, item.count + delta)
      dispatch({ type: 'UPDATE_CART_ITEM', payload: { id, updates: { count: newCount } } })
      
      try {
        await cartApi.update(id, newCount)
      } catch (error) {
        console.error('更新购物车失败:', error)
      }
    }
  }

  const handleRemoveItem = (id: string) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这个商品吗？',
      onOk: async () => {
        dispatch({ type: 'REMOVE_FROM_CART', payload: id })
        message.success('已删除')
        try {
          await cartApi.delete(id)
        } catch (error) {
          console.error('删除购物车商品失败:', error)
        }
      },
    })
  }

  const handleMoveToCollect = (id: string) => {
    Modal.confirm({
      title: '确认移入收藏',
      content: '确定要将这个商品移入收藏夹吗？',
      onOk: async () => {
        try {
          await cartApi.moveToCollect([parseInt(id)])
          dispatch({ type: 'REMOVE_FROM_CART', payload: id })
          message.success('已移入收藏夹')
        } catch (error) {
          console.error('移入收藏失败:', error)
          message.error('移入收藏失败')
        }
      },
    })
  }

  const handleToggleItem = (id: string) => {
    dispatch({ type: 'TOGGLE_CART_ITEM', payload: id })
  }

  const handleToggleAll = (checked: boolean) => {
    dispatch({ type: 'TOGGLE_ALL_CART_ITEMS', payload: checked })
  }

  const handleCheckout = () => {
    if (checkedItems.length === 0) {
      message.warning('请选择要结算的商品')
      return
    }
    navigate('/order/confirm')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-light flex items-center justify-center">
        <Spin size="large" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg-light">
      <Header />
      <div className="max-w-[1920px] mx-auto px-5 py-6">
        <div className="flex space-x-6">
          <div className="w-[70%]">
            <div className="bg-white rounded-[6px] mb-4 p-4 flex items-center">
              <Checkbox
                checked={allChecked}
                onChange={(e) => handleToggleAll(e.target.checked)}
              >
                全选
              </Checkbox>
            </div>

            <div className="space-y-4">
              {state.cartItems.map((item) => (
                <div key={item.id} className="bg-white rounded-[6px] p-4 flex items-center space-x-4">
                  <Checkbox
                    checked={item.checked}
                    onChange={() => handleToggleItem(item.id)}
                  />
                  <img
                    src={getImageUrl(item.product.cover || item.product.image)}
                    alt={item.product.title || item.product.name}
                    className="w-20 h-20 rounded-[4px] object-cover"
                  />
                  <div className="flex-1">
                    <div className="text-[14px] text-text-primary mb-1">{item.product.title || item.product.name}</div>
                    <div className="text-[12px] text-text-tertiary mb-2">{item.spec || ''}</div>
                    <div className="text-[16px] font-bold text-primary">¥{getPrice(item.product.price)}</div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleQuantityChange(item.id, -1)}
                      className="w-8 h-8 border border-gray-300 rounded-[4px] flex items-center justify-center"
                    >
                      -
                    </button>
                    <span className="w-10 text-center">{item.count}</span>
                    <button
                      onClick={() => handleQuantityChange(item.id, 1)}
                      className="w-8 h-8 border border-gray-300 rounded-[4px] flex items-center justify-center"
                    >
                      +
                    </button>
                  </div>
                  <div className="flex flex-col space-y-2">
                    <button
                      onClick={() => handleMoveToCollect(item.id)}
                      className="text-[12px] text-text-tertiary hover:text-primary"
                    >
                      移入收藏
                    </button>
                    <button
                      onClick={() => handleRemoveItem(item.id)}
                      className="text-[12px] text-text-tertiary hover:text-primary flex items-center space-x-1"
                    >
                      <DeleteOutlined />
                      <span>删除</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="w-[28%]">
            <div className="bg-white rounded-[8px] p-5 sticky top-24">
              <h3 className="text-[18px] font-bold text-text-primary mb-4">结算明细</h3>
              
              {checkedItems.length > 0 && (
                <div className="flex space-x-2 mb-4">
                  {checkedItems.slice(0, 2).map((item) => (
                    <img
                      key={item.id}
                      src={getImageUrl(item.product.cover || item.product.image)}
                      alt=""
                      className="w-12 h-12 rounded-[4px] object-cover"
                    />
                  ))}
                  {checkedItems.length > 2 && (
                    <div className="w-12 h-12 bg-bg-light rounded-[4px] flex items-center justify-center text-[12px] text-text-tertiary">
                      +{checkedItems.length - 2}
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-3 mb-4">
                <div className="flex justify-between text-[14px]">
                  <span className="text-text-primary">商品总价</span>
                  <span className="text-text-primary">¥{(totalPrice / 100).toFixed(2)}</span>
                </div>
                
                {/* 优惠券选择 */}
                {userCoupons.length > 0 && (
                  <div className="flex justify-between text-[14px] items-center">
                    <span className="text-text-primary">优惠券</span>
                    <Select
                      style={{ width: 200 }}
                      placeholder="选择优惠券"
                      value={selectedCoupon}
                      onChange={(value) => setSelectedCoupon(value)}
                      allowClear
                    >
                      {userCoupons.map((coupon) => (
                        <Select.Option key={coupon.id} value={coupon.id}>
                          {coupon.title} - ¥{(coupon.couponPrice / 100).toFixed(2)}
                        </Select.Option>
                      ))}
                    </Select>
                  </div>
                )}
                
                {discountAmount > 0 && (
                  <div className="flex justify-between text-[14px]">
                    <span className="text-text-primary">优惠金额</span>
                    <span className="text-primary">-¥{(discountAmount / 100).toFixed(2)}</span>
                  </div>
                )}
              </div>

              <div className="border-t border-divider pt-4 mb-4">
                <div className="flex justify-between items-center">
                  <span className="text-[18px] font-bold text-text-primary">合计</span>
                  <span className="text-[18px] font-bold text-primary">¥{(finalPrice / 100).toFixed(2)}</span>
                </div>
              </div>

              <Button
                type="primary"
                size="large"
                block
                className="h-[48px] text-[16px] font-bold"
                disabled={checkedItems.length === 0}
                onClick={handleCheckout}
              >
                结算
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Cart
