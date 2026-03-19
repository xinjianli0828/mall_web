import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Empty, Spin, message, Button } from 'antd'
import { ClockCircleOutlined, ShoppingCartOutlined, StarOutlined, DeleteOutlined } from '@ant-design/icons'
import Header from '../components/Header'
import Sidebar from '../components/Sidebar'
import { lookApi, collectApi, cartApi } from '../services/api'
import { useAppContext } from '../contexts/AppContext'
import { getImageUrl } from '../utils/image'

interface FootprintItem {
  id: number
  goodsID: number
  goodsTitle: string
  cover: string
  price: number
  createdAt: string
}

const MyFootprint: React.FC = () => {
  const [footprints, setFootprints] = useState<FootprintItem[]>([])
  const [loading, setLoading] = useState(true)
  const { fetchCart } = useAppContext()

  useEffect(() => {
    const fetchFootprints = async () => {
      try {
        setLoading(true)
        const data = await lookApi.getList(1, 100)
        console.log('足迹API数据:', data)
        if (data && data.list) {
          console.log('足迹列表:', data.list)
          setFootprints(data.list)
        } else {
          console.log('API返回数据异常:', data)
        }
      } catch (error) {
        console.error('获取浏览记录失败:', error)
        message.error('获取浏览记录失败')
      } finally {
        setLoading(false)
      }
    }
    fetchFootprints()
  }, [])

  const handleAddToCart = async (item: FootprintItem, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    try {
      await cartApi.add({
        goodsID: item.goodsID,
        num: 1,
      })
      message.success('已加入购物车')
      fetchCart()
    } catch (error) {
      console.error('加入购物车失败:', error)
      message.error('加入购物车失败')
    }
  }

  const handleAddToCollect = async (item: FootprintItem, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    try {
      await collectApi.add(item.goodsID)
      message.success('已收藏商品')
    } catch (error) {
      console.error('收藏失败:', error)
      message.error('收藏失败')
    }
  }

  const handleDelete = async (item: FootprintItem, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    try {
      await lookApi.delete([item.id])
      message.success('已删除')
      setFootprints(footprints.filter(f => f.id !== item.id))
    } catch (error) {
      console.error('删除失败:', error)
      message.error('删除失败')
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

  console.log('渲染时footprints:', footprints, '长度:', footprints.length)

  return (
    <div className="min-h-screen bg-bg-light">
      <Header />
      <div className="max-w-[1920px] mx-auto px-5 py-6 flex">
        <Sidebar />
        <div className="flex-1 ml-6">
          <div className="bg-white rounded-[6px] p-6">
            <h2 className="text-[18px] font-bold text-text-primary mb-6">我的足迹</h2>

            {footprints.length > 0 ? (
              <div className="space-y-4">
                {footprints.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center p-4 bg-bg-light rounded-[6px] hover:shadow-sm transition-shadow"
                  >
                    <Link
                      to={`/product/${item.goodsID}`}
                      className="flex items-center flex-1"
                    >
                      <img
                        src={item.cover ? getImageUrl(item.cover) : 'https://via.placeholder.com/80'}
                        alt={item.goodsTitle}
                        className="w-20 h-20 rounded-[4px] object-cover"
                      />
                      <div className="flex-1 ml-4">
                        <h3 className="text-[14px] text-text-primary line-clamp-2">
                          {item.goodsTitle}
                        </h3>
                        <div className="text-[16px] font-bold text-primary mt-2">
                          ¥{item.price}
                        </div>
                      </div>
                      <div className="text-[12px] text-text-tertiary flex items-center mr-6">
                        <ClockCircleOutlined className="mr-1" />
                        {item.createdAt ? new Date(item.createdAt).toLocaleString() : '-'}
                      </div>
                    </Link>
                    <div className="flex items-center gap-2">
                      <Button
                        type="primary"
                        size="small"
                        icon={<ShoppingCartOutlined />}
                        onClick={(e) => handleAddToCart(item, e as unknown as React.MouseEvent)}
                      >
                        加入购物车
                      </Button>
                      <Button
                        size="small"
                        icon={<StarOutlined />}
                        onClick={(e) => handleAddToCollect(item, e as unknown as React.MouseEvent)}
                      >
                        收藏
                      </Button>
                      <Button
                        danger
                        size="small"
                        icon={<DeleteOutlined />}
                        onClick={(e) => handleDelete(item, e as unknown as React.MouseEvent)}
                      >
                        删除
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <Empty
                description="暂无浏览记录"
                className="py-12"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default MyFootprint