import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, message } from 'antd'
import { GiftOutlined } from '@ant-design/icons'
import Header from '../components/Header'
import { useAppContext } from '../contexts/AppContext'
import { couponApi } from '../services/api'

const CouponReceive: React.FC = () => {
  const navigate = useNavigate()
  const { state, fetchCoupons } = useAppContext()

  useEffect(() => {
    fetchCoupons()
  }, [])

  const handleReceiveCoupon = async (couponId: string) => {
    try {
      await couponApi.receive(couponId)
      message.success('优惠券领取成功！')
      // 刷新优惠券列表
      fetchCoupons()
    } catch (error: any) {
      message.error(error.message || '领取优惠券失败')
    }
  }

  return (
    <div className="min-h-screen bg-bg-light">
      <Header />
      
      {/* 页面头部 */}
      <div className="bg-gradient-to-r from-red-500 to-pink-500 py-8">
        <div className="max-w-[1920px] mx-auto px-5">
          <div className="flex items-center space-x-3">
            <GiftOutlined className="text-[32px] text-yellow-300" />
            <div>
              <h1 className="text-[28px] font-bold text-white">优惠券领取</h1>
              <p className="text-white/80">限时优惠，先领先得</p>
            </div>
          </div>
        </div>
      </div>

      {/* 优惠券列表 */}
      <div className="max-w-[1920px] mx-auto px-5 py-6">
        <div className="grid grid-cols-2 gap-4">
          {state.coupons.map((coupon: any) => (
            <div key={coupon.id} className="bg-red-50 rounded-[8px] p-5 flex items-center justify-between">
              <div className="flex items-center space-x-6">
                {/* 左侧金额区域 */}
                <div className="text-center min-w-[100px]">
                  <div className="text-[32px] font-bold text-red-500">
                    ¥{((coupon.couponPrice || 0) / 100).toFixed(2)}
                  </div>
                  <div className="text-[12px] text-gray-400">
                    {coupon.threshold === 0 ? '无门槛' : `满${((coupon.threshold || 0) / 100).toFixed(2)}元可用`}
                  </div>
                </div>
                {/* 分割线 */}
                <div className="w-[1px] h-[60px] bg-gray-200"></div>
                {/* 右侧内容区域 */}
                <div className="flex-1">
                  <div className="text-[18px] font-medium text-text-primary mb-2">
                    {coupon.title || '优惠券'}
                  </div>
                  <div className="text-[14px] text-text-tertiary">
                    有效期 {coupon.validity || 0}小时
                  </div>
                </div>
              </div>
              <Button
                type="primary"
                danger
                size="large"
                onClick={() => handleReceiveCoupon(coupon.id)}
              >
                立即领取
              </Button>
            </div>
          ))}
        </div>

        {state.coupons.length === 0 && (
          <div className="text-center py-20">
            <div className="text-[64px] mb-4">🎫</div>
            <h3 className="text-[20px] text-text-primary mb-2">暂无优惠券</h3>
            <p className="text-text-tertiary mb-6">当前没有可领取的优惠券</p>
            <Button type="primary" onClick={() => navigate('/')}>返回首页</Button>
          </div>
        )}
      </div>
    </div>
  )
}

export default CouponReceive
