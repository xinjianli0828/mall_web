import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, message, Spin, Tabs, Badge } from 'antd'
import { ThunderboltOutlined, ClockCircleOutlined } from '@ant-design/icons'
import Header from '../components/Header'
import { secKillApi } from '../services/api'
import dayjs from 'dayjs'
import { getImageUrl } from '../utils/image'

interface SecKillItem {
  goodsID: number
  title: string
  cover: string
  price: number
  killPrice: number
  killInventory: number
  buyNum: number
  startTime: string
  endTime: string
}

interface DateOption {
  key: string
  label: string
  date: string  // 格式: 2006-01-02-15
}

const SecKillList: React.FC = () => {
  const navigate = useNavigate()
  const [secKillList, setSecKillList] = useState<SecKillItem[]>([])
  const [loading, setLoading] = useState(true)
  const [activeDate, setActiveDate] = useState<string>('')
  const [dateOptions, setDateOptions] = useState<DateOption[]>([])
  const [loadingDates, setLoadingDates] = useState(true)

  // 获取有秒杀活动的日期列表
  const fetchDateList = async () => {
    try {
      setLoadingDates(true)
      const result = await secKillApi.getDateList()
      const dates = Array.isArray(result) ? result : (result.list || [])
      
      if (dates.length > 0) {
        // 将日期格式转换为选项
        const options: DateOption[] = dates.map((item: { date: string }, index: number) => {
          const dateObj = dayjs(item.date)
          const isToday = dateObj.isSame(dayjs(), 'day')
          const isTomorrow = dateObj.isSame(dayjs().add(1, 'day'), 'day')
          
          let label = dateObj.format('MM-DD HH:mm')
          if (isToday) {
            label = `今日 ${dateObj.format('HH:mm')}`
          } else if (isTomorrow) {
            label = `明日 ${dateObj.format('HH:mm')}`
          }
          
          return {
            key: item.date,
            label,
            date: dateObj.format('YYYY-MM-DD-HH')
          }
        })
        
        setDateOptions(options)
        // 默认选中第一个
        if (!activeDate && options.length > 0) {
          setActiveDate(options[0].key)
        }
      } else {
        // 如果没有数据，显示默认的今日和明日
        setDateOptions([
          { key: 'today', label: '今日秒杀', date: dayjs().format('YYYY-MM-DD-HH') },
          { key: 'tomorrow', label: '明日预告', date: dayjs().add(1, 'day').format('YYYY-MM-DD-HH') }
        ])
        setActiveDate('today')
      }
    } catch (error) {
      console.error('获取秒杀日期列表失败:', error)
      // 使用默认值
      setDateOptions([
        { key: 'today', label: '今日秒杀', date: dayjs().format('YYYY-MM-DD-HH') },
        { key: 'tomorrow', label: '明日预告', date: dayjs().add(1, 'day').format('YYYY-MM-DD-HH') }
      ])
      setActiveDate('today')
    } finally {
      setLoadingDates(false)
    }
  }

  // 获取秒杀商品列表
  const fetchSecKillList = async (date: string) => {
    try {
      setLoading(true)
      const result = await secKillApi.getIndexList(date)
      const list = Array.isArray(result) ? result : (result.list || [])
      setSecKillList(list)
    } catch (error) {
      console.error('获取秒杀商品失败:', error)
      message.error('获取秒杀商品失败')
      setSecKillList([])
    } finally {
      setLoading(false)
    }
  }

  // 初始化时获取日期列表
  useEffect(() => {
    fetchDateList()
  }, [])

  // 当选中的日期变化时，获取对应的秒杀商品
  useEffect(() => {
    if (activeDate && dateOptions.length > 0) {
      const currentOption = dateOptions.find(opt => opt.key === activeDate)
      if (currentOption) {
        fetchSecKillList(currentOption.date)
      }
    }
  }, [activeDate, dateOptions])

  const handleJoinSecKill = (item: SecKillItem) => {
    const token = localStorage.getItem('token')
    if (!token) {
      message.info('请先登录')
      navigate('/login')
      return
    }
    navigate(`/product/${item.goodsID}`)
  }

  const getStatus = (item: SecKillItem) => {
    const now = dayjs()
    const startTime = dayjs(item.startTime)
    const endTime = dayjs(item.endTime)
    
    if (now.isBefore(startTime)) {
      return { text: '即将开始', color: 'blue' }
    } else if (now.isAfter(endTime)) {
      return { text: '已结束', color: 'default' }
    } else if (item.buyNum >= item.killInventory) {
      return { text: '已抢完', color: 'default' }
    } else {
      return { text: '抢购中', color: 'red' }
    }
  }

  if (loadingDates) {
    return (
      <div className="min-h-screen bg-bg-light">
        <Header />
        <div className="flex items-center justify-center h-[400px]">
          <Spin size="large" />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg-light">
      <Header />
      
      {/* 秒杀头部 */}
      <div className="bg-gradient-to-r from-red-500 to-pink-500 py-8">
        <div className="max-w-[1920px] mx-auto px-5">
          <div className="flex items-center space-x-3 mb-4">
            <ThunderboltOutlined className="text-[32px] text-yellow-300" />
            <h1 className="text-[28px] font-bold text-white">限时秒杀</h1>
          </div>
          <p className="text-white/80">每日精选好物，限时低价抢购</p>
        </div>
      </div>

      {/* 日期选择 */}
      <div className="bg-white shadow-sm">
        <div className="max-w-[1920px] mx-auto px-5">
          <Tabs
            activeKey={activeDate}
            onChange={setActiveDate}
            items={dateOptions.map(opt => ({
              key: opt.key,
              label: (
                <div className="px-4 py-2">
                  <div className="text-[16px] font-medium">{opt.label}</div>
                </div>
              )
            }))}
          />
        </div>
      </div>

      {/* 秒杀商品列表 */}
      <div className="max-w-[1920px] mx-auto px-5 py-6">
        {loading ? (
          <div className="flex items-center justify-center h-[400px]">
            <Spin size="large" />
          </div>
        ) : secKillList.length > 0 ? (
          <div className="grid grid-cols-4 gap-4">
            {secKillList.map((item) => {
              const status = getStatus(item)
              return (
                <div 
                  key={item.goodsID} 
                  className="bg-white rounded-[8px] overflow-hidden hover:shadow-lg transition-shadow"
                >
                  {/* 商品图片 */}
                  <div className="relative h-[200px] bg-gray-100 flex items-center justify-center">
                    <img
                      src={item.cover ? getImageUrl(item.cover) : '/placeholder.png'}
                      alt={item.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/placeholder.png'
                      }}
                    />
                    {/* 状态标签 */}
                    <div className={`absolute top-2 left-2 px-2 py-1 rounded text-white text-[12px] ${
                      status.color === 'red' ? 'bg-red-500' : 
                      status.color === 'blue' ? 'bg-blue-500' : 'bg-gray-500'
                    }`}>
                      {status.text}
                    </div>
                  </div>

                  {/* 商品信息 */}
                  <div className="p-4">
                    <h4 className="text-[16px] text-text-primary truncate mb-2">{item.title || '秒杀商品'}</h4>
                    
                    {/* 价格 */}
                    <div className="flex items-baseline space-x-2 mb-3">
                      <span className="text-[24px] font-bold text-red-500">¥{(item.killPrice / 100).toFixed(2)}</span>
                      <span className="text-[14px] text-text-tertiary line-through">¥{(item.price / 100).toFixed(2)}</span>
                      <span className="text-[12px] text-red-500 bg-red-50 px-2 py-1 rounded">
                        {Math.round((item.killPrice / item.price) * 10)}折
                      </span>
                    </div>

                    {/* 进度条 */}
                    <div className="mb-3">
                      <div className="h-[8px] bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-red-500 rounded-full"
                          style={{ width: `${Math.min((item.buyNum / item.killInventory) * 100, 100)}%` }}
                        />
                      </div>
                      <div className="text-[12px] text-text-tertiary mt-1">
                        已抢{item.buyNum}件 / 剩余{item.killInventory - item.buyNum}件
                      </div>
                    </div>

                    {/* 时间信息 */}
                    <div className="text-[12px] text-text-tertiary mb-3">
                      <ClockCircleOutlined className="mr-1" />
                      {dayjs(item.startTime).format('HH:mm')} - {dayjs(item.endTime).format('HH:mm')}
                    </div>

                    {/* 立即抢购按钮 */}
                    <Button 
                      type="primary" 
                      danger 
                      block
                      size="large"
                      disabled={status.text !== '抢购中'}
                      onClick={() => handleJoinSecKill(item)}
                    >
                      {status.text === '抢购中' ? '立即抢购' : status.text}
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="text-[64px] mb-4">⏰</div>
            <h3 className="text-[20px] text-text-primary mb-2">暂无秒杀活动</h3>
            <p className="text-text-tertiary mb-6">该时间段暂时没有秒杀商品，请查看其他时间段</p>
            <Button type="primary" onClick={() => navigate('/')}>返回首页</Button>
          </div>
        )}
      </div>
    </div>
  )
}

export default SecKillList
