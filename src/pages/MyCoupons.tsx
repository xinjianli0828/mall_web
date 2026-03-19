import React, { useEffect, useState } from 'react'
import { Card, Tag, Empty, message } from 'antd'
import Header from '../components/Header'
import Sidebar from '../components/Sidebar'
import { couponApi } from '../services/api'
import dayjs from 'dayjs'

interface UserCoupon {
  id: number
  couponID: number
  title: string
  couponPrice: number
  threshold: number
  validity: number // 有效期小时数
  status: number // 2:未使用, 3:已使用, 4:已过期, 5:锁住
  createdAt: string
}

const MyCoupons: React.FC = () => {
  const [myCoupons, setMyCoupons] = useState<UserCoupon[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchMyCoupons()
  }, [])

  const fetchMyCoupons = async () => {
    try {
      setLoading(true)
      const result = await couponApi.getUserCoupons(1, 100)
      const list = Array.isArray(result) ? result : (result.list || [])
      setMyCoupons(list)
    } catch (error: any) {
      message.error(error.message || '获取优惠券失败')
    } finally {
      setLoading(false)
    }
  }

  const getStatusTag = (coupon: UserCoupon) => {
    if (coupon.status === 3) {
      return <Tag color="default">已使用</Tag>
    }
    if (coupon.status === 4) {
      return <Tag color="red">已过期</Tag>
    }
    if (coupon.status === 5) {
      return <Tag color="orange">已锁定</Tag>
    }
    return <Tag color="success">未使用</Tag>
  }

  // 计算过期时间
  const getEndTime = (coupon: UserCoupon) => {
    if (!coupon.createdAt) return '未知'
    const endTime = dayjs(coupon.createdAt).add(coupon.validity || 0, 'hour')
    return endTime.format('YYYY-MM-DD HH:mm')
  }

  return (
    <div className="min-h-screen bg-bg-light">
      <Header />
      <div className="max-w-[1920px] mx-auto px-5 py-6 flex">
        <Sidebar />
        <div className="flex-1 ml-6">
          <div className="bg-white rounded-[6px] p-6">
            <h2 className="text-[18px] font-bold text-text-primary mb-6">我的优惠券</h2>

            {myCoupons.length > 0 ? (
              <div className="grid grid-cols-2 gap-4">
                {myCoupons.map((coupon) => (
                  <Card
                    key={coupon.id}
                    className="bg-primary-light border-primary"
                    bodyStyle={{ padding: '16px' }}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-[32px] font-bold text-primary">
                          ¥{(coupon.couponPrice / 100).toFixed(2)}
                        </div>
                        <div className="text-[14px] text-text-secondary mt-1">
                          {coupon.threshold === 0 
                            ? '无门槛使用' 
                            : `满${(coupon.threshold / 100).toFixed(2)}元可用`}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[16px] font-medium text-text-primary">
                          {coupon.title}
                        </div>
                        <div className="text-[12px] text-text-tertiary mt-1">
                          有效期至: {getEndTime(coupon)}
                        </div>
                        <div className="mt-2">
                          {getStatusTag(coupon)}
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Empty
                description="暂无优惠券"
                className="py-12"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default MyCoupons
