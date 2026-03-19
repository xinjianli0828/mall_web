import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Button, message, Modal, QRCode, Spin, Select } from 'antd'
import Header from '../components/Header'
import { useAppContext } from '../contexts/AppContext'
import { orderApi, addressApi, couponApi } from '../services/api'
import { getImageUrl } from '../utils/image'

const OrderConfirm: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { state, dispatch } = useAppContext()
  
  // 获取立即购买的商品信息
  const buyNowData = location.state as {
    buyNow?: boolean
    product?: any
    quantity?: number
    spec?: string
  } | null
  
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null)
  const [selectedPayType, setSelectedPayType] = useState<number>(1)
  const [isPayModalVisible, setIsPayModalVisible] = useState(false)
  const [currentOrderNo, setCurrentOrderNo] = useState<string>('')
  const [currentPayUrl, setCurrentPayUrl] = useState<string>('')
  const [currentPrice, setCurrentPrice] = useState<number>(0)
  const [isCreating, setIsCreating] = useState(false)
  const [addresses, setAddresses] = useState<any[]>([])
  const [loadingAddresses, setLoadingAddresses] = useState(true)
  const [userCoupons, setUserCoupons] = useState<any[]>([])
  const [selectedCouponId, setSelectedCouponId] = useState<number | null>(null)

  // 判断是否是立即购买模式
  const isBuyNow = buyNowData?.buyNow === true

  // 立即购买模式：使用传递过来的商品信息
  // 购物车模式：使用选中的购物车商品
  const checkedItems = isBuyNow && buyNowData?.product
    ? [{
        id: 'buynow-' + buyNowData.product.id,
        productId: buyNowData.product.id,
        product: buyNowData.product,
        count: buyNowData.quantity || 1,
        spec: buyNowData.spec || '',
        checked: true
      }]
    : state.cartItems.filter(item => item.checked)

  const totalPrice = checkedItems.reduce((sum, item) => {
    const price = item.product.price || 0
    return sum + (typeof price === 'number' ? price : parseFloat(price)) * item.count
  }, 0)

  useEffect(() => {
    const fetchAddresses = async () => {
      try {
        setLoadingAddresses(true)
        const result = await addressApi.getList()
        const list = Array.isArray(result) ? result : (result.list || [])
        setAddresses(list)
        const defaultAddr = list.find((a: any) => a.isDefault)
        if (defaultAddr) {
          setSelectedAddressId(defaultAddr.id)
        } else if (list.length > 0) {
          setSelectedAddressId(list[0].id)
        }
      } catch (error) {
        console.error('获取地址列表失败:', error)
        if (state.addresses.length > 0) {
          setAddresses(state.addresses)
          setSelectedAddressId(state.addresses[0].id)
        }
      } finally {
        setLoadingAddresses(false)
      }
    }
    fetchAddresses()
  }, [])

  // 获取用户可用的优惠券
  useEffect(() => {
    const fetchCoupons = async () => {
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
        })))
      } catch (error) {
        console.error('获取优惠券失败:', error)
      }
    }
    if (totalPrice > 0) {
      fetchCoupons()
    }
  }, [totalPrice])

  const handleSubmitOrder = async () => {
    if (!selectedAddressId) {
      message.warning('请选择收货地址')
      return
    }

    if (checkedItems.length === 0) {
      message.warning('请选择商品')
      return
    }

    // 防止重复提交
    if (isCreating) {
      message.warning('订单正在创建中，请勿重复点击')
      return
    }

    setIsCreating(true)
    try {
      const orderGoodsList = checkedItems.map(item => ({
        goodsID: parseInt(item.productId),
        num: item.count,
        note: item.spec || ''
      }))

      // 立即购买模式不需要传 carIDList
      const carIDList = isBuyNow 
        ? [] 
        : checkedItems
            .filter(item => item.id && !item.id.toString().startsWith('buynow-'))
            .map(item => parseInt(item.id))

      const orderData = {
        addrID: Number(selectedAddressId),
        payType: selectedPayType,
        orderGoodsList,
        couponIDList: selectedCouponId ? [selectedCouponId] : [],
        carIDList
      }

      const result = await orderApi.create(orderData)
      
      const orderNo = result.no
      const payUrl = result.payUrl
      const price = result.price

      // 从购物车中移除已下单的商品（仅购物车模式）
      if (!isBuyNow) {
        checkedItems.forEach(item => {
          dispatch({ type: 'REMOVE_FROM_CART', payload: item.id })
        })
      }

      setCurrentOrderNo(orderNo)
      setCurrentPayUrl(payUrl)
      setCurrentPrice(price)

      if (selectedPayType === 1) {
        setIsPayModalVisible(true)
      } else {
        message.success('订单创建成功！')
        navigate('/orders')
      }
    } catch (error: any) {
      console.error('创建订单失败:', error)
      message.error(error.message || '订单创建失败')
    } finally {
      setIsCreating(false)
    }
  }

  const handlePaySuccess = async () => {
    try {
      await orderApi.payCallback(currentOrderNo)
      message.success('支付成功！')
      setIsPayModalVisible(false)
      navigate('/orders')
    } catch (error: any) {
      console.error('支付失败:', error)
      message.error(error.message || '支付失败')
    }
  }

  const payTypes = [
    { key: 1, label: '内部支付', color: 'success' },
    { key: 2, label: '微信支付', color: 'pay' },
    { key: 3, label: '支付宝支付', color: 'warning' },
  ]

  const getProductImageUrl = (product: any) => {
    if (!product) return 'https://via.placeholder.com/60'
    const cover = product.cover || product.image || ''
    return getImageUrl(cover)
  }

  const getPrice = (product: any) => {
    if (!product) return '0.00'
    const price = product.price || 0
    const priceNum = typeof price === 'number' ? price : parseFloat(price)
    return (priceNum / 100).toFixed(2)
  }

  if (loadingAddresses) {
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
        <div className="space-y-6">
          <div className="bg-white rounded-[6px] p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[18px] font-bold text-text-primary">确认收货地址</h3>
              <div className="space-x-4">
                <button className="text-[14px] text-primary" onClick={() => navigate('/address')}>管理地址</button>
              </div>
            </div>
            {addresses.length === 0 ? (
              <div className="text-center py-6">
                <p className="text-text-tertiary mb-4">暂无收货地址</p>
                <Button type="primary" onClick={() => navigate('/address')}>添加地址</Button>
              </div>
            ) : (
              <div className="flex flex-wrap gap-4">
                {addresses.map((addr: any) => (
                  <div
                    key={addr.id}
                    onClick={() => setSelectedAddressId(addr.id)}
                    className={`p-3 rounded-[6px] border-2 cursor-pointer min-w-[200px] ${
                      selectedAddressId === addr.id
                        ? 'border-primary bg-primary-light'
                        : 'border-gray-200 hover:border-primary'
                    }`}
                  >
                    {addr.isDefault && (
                      <span className="inline-block px-2 py-0.5 bg-primary text-white text-[12px] rounded mb-2">
                        默认
                      </span>
                    )}
                    <div className="text-[14px] text-text-primary mb-1">
                      {addr.name} {addr.tel}
                    </div>
                    <div className="text-[12px] text-text-secondary">
                      {addr.addr} {addr.detailAddr}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-[6px] p-5">
            <h3 className="text-[18px] font-bold text-text-primary mb-4">确认订单信息</h3>
            <div className="space-y-4">
              {checkedItems.map((item) => (
                <div key={item.id} className="flex items-center space-x-4">
                  <img
                    src={getProductImageUrl(item.product)}
                    alt={item.product?.title || ''}
                    className="w-[60px] h-[60px] rounded-[4px] object-cover"
                  />
                  <div className="flex-1">
                    <div className="text-[14px] text-text-primary">{item.product?.title || '无标题'}</div>
                    <div className="text-[12px] text-text-tertiary">{item.spec || ''}</div>
                  </div>
                  <div className="text-[14px] text-text-primary">¥{getPrice(item.product)}</div>
                  <div className="text-[14px] text-text-tertiary">x{item.count}</div>
                </div>
              ))}
            </div>
          </div>

          {userCoupons.length > 0 && (
            <div className="bg-white rounded-[6px] p-5">
              <h3 className="text-[18px] font-bold text-text-primary mb-4">选择优惠券</h3>
              <Select
                style={{ width: '100%' }}
                placeholder="选择优惠券"
                value={selectedCouponId}
                onChange={(value) => setSelectedCouponId(value)}
                allowClear
              >
                {userCoupons.map((coupon) => (
                  <Select.Option key={coupon.id} value={coupon.id}>
                    {coupon.title} - 减¥{(coupon.couponPrice / 100).toFixed(2)} (满¥{(coupon.threshold / 100).toFixed(2)}可用)
                  </Select.Option>
                ))}
              </Select>
            </div>
          )}

          <div className="bg-white rounded-[6px] p-5">
            <h3 className="text-[18px] font-bold text-text-primary mb-4">选择支付方式</h3>
            <div className="flex space-x-4">
              {payTypes.map((type) => (
                <button
                  key={type.key}
                  onClick={() => setSelectedPayType(type.key)}
                  className={`px-6 py-3 rounded-[4px] border-2 text-[14px] transition-colors ${
                    selectedPayType === type.key
                      ? 'border-primary bg-primary text-white'
                      : 'border-gray-200 text-text-primary hover:border-gray-300'
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-[6px] p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <span className="text-[16px] text-text-primary">实付款</span>
                <span className="text-[20px] font-bold text-primary">¥{currentPrice > 0 ? (currentPrice / 100).toFixed(2) : (totalPrice / 100).toFixed(2)}</span>
              </div>
              <Button
                type="primary"
                size="large"
                className="w-[180px] h-[48px] text-[16px] font-bold"
                onClick={handleSubmitOrder}
                loading={isCreating}
                disabled={!selectedAddressId || checkedItems.length === 0}
              >
                下单
              </Button>
            </div>
          </div>
        </div>
      </div>

      <Modal
        title="内部支付"
        open={isPayModalVisible}
        onCancel={() => setIsPayModalVisible(false)}
        footer={[
          <Button key="cancel" onClick={() => setIsPayModalVisible(false)}>
            取消
          </Button>,
          <Button key="pay" type="primary" onClick={handlePaySuccess}>
            确认支付
          </Button>,
        ]}
      >
        <div className="text-center py-6">
          <div className="text-[16px] text-text-primary mb-4">
            订单金额：<span className="text-[24px] font-bold text-primary">¥{(currentPrice / 100).toFixed(2)}</span>
          </div>
          <div className="bg-gray-100 p-4 rounded-[8px] inline-block">
            <QRCode 
              value={currentPayUrl || `ORDER:${currentOrderNo}:AMOUNT:${currentPrice}`}
              size={200}
            />
          </div>
          <div className="text-[14px] text-text-secondary mt-4">
            请扫描二维码完成支付
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default OrderConfirm
