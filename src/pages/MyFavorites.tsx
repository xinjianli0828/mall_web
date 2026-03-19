import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Empty, Button, message, Popconfirm, Spin } from 'antd'
import { DeleteOutlined } from '@ant-design/icons'
import Header from '../components/Header'
import Sidebar from '../components/Sidebar'
import { collectApi, cartApi } from '../services/api'
import { getImageUrl } from '../utils/image'

interface FavoriteItem {
  id: number
  goodsID: number
  title: string
  cover: string
  price: number
  salesNum: number
}

const MyFavorites: React.FC = () => {
  const [favorites, setFavorites] = useState<FavoriteItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchFavorites()
  }, [])

  const fetchFavorites = async () => {
    try {
      setLoading(true)
      const result = await collectApi.getList(1, 100)
      const list = Array.isArray(result) ? result : (result.list || [])
      setFavorites(list.map((item: any) => ({
        id: item.id || item.ID,
        goodsID: item.goodsID || item.GoodsID,
        title: item.title || item.Title || item.goodsTitle || item.GoodsTitle,
        cover: item.cover || item.Cover,
        price: item.price || item.Price,
        salesNum: item.salesNum || item.SalesNum || 0
      })))
    } catch (error) {
      console.error('获取收藏列表失败:', error)
      message.error('获取收藏列表失败')
    } finally {
      setLoading(false)
    }
  }

  const handleRemoveFavorite = async (id: number) => {
    try {
      await collectApi.delete([id])
      message.success('已取消收藏')
      setFavorites(favorites.filter(item => item.id !== id))
    } catch (error) {
      console.error('取消收藏失败:', error)
      message.error('取消收藏失败')
    }
  }

  const handleAddToCart = async (goodsID: number) => {
    try {
      await cartApi.add({ goodsID: goodsID.toString(), num: 1 })
      message.success('已加入购物车')
    } catch (error) {
      console.error('加入购物车失败:', error)
      message.error('加入购物车失败')
    }
  }

  const getPrice = (price: number) => {
    if (!price) return '0.00'
    return (price / 100).toFixed(2)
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
          <div className="bg-white rounded-[6px] p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-[18px] font-bold text-text-primary">我的收藏</h2>
              <span className="text-[14px] text-text-secondary">
                共 {favorites.length} 件商品
              </span>
            </div>

            {favorites.length > 0 ? (
              <div className="grid grid-cols-4 gap-4">
                {favorites.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white border border-gray-200 rounded-[6px] overflow-hidden hover:shadow-md transition-shadow"
                  >
                    <Link to={`/product/${item.goodsID}`}>
                      <div className="aspect-square overflow-hidden">
                        <img
                          src={getImageUrl(item.cover)}
                          alt={item.title}
                          className="w-full h-full object-cover hover:scale-105 transition-transform"
                        />
                      </div>
                    </Link>
                    <div className="p-3">
                      <Link to={`/product/${item.goodsID}`}>
                        <h3 className="text-[14px] text-text-primary line-clamp-2 mb-2 hover:text-primary">
                          {item.title}
                        </h3>
                      </Link>
                      <div className="flex items-baseline space-x-2 mb-2">
                        <span className="text-[16px] font-bold text-primary">
                          ¥{getPrice(item.price)}
                        </span>
                      </div>
                      <div className="text-[12px] text-text-tertiary mb-3">
                        销量：{item.salesNum}
                      </div>
                      <div className="flex space-x-2">
                        <Button
                          type="primary"
                          size="small"
                          block
                          onClick={() => handleAddToCart(item.goodsID)}
                        >
                          加入购物车
                        </Button>
                        <Popconfirm
                          title="确认取消收藏？"
                          onConfirm={() => handleRemoveFavorite(item.id)}
                          okText="确定"
                          cancelText="取消"
                        >
                          <Button
                            type="text"
                            danger
                            size="small"
                            icon={<DeleteOutlined />}
                          />
                        </Popconfirm>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <Empty
                description="暂无收藏商品"
                className="py-12"
              >
                <Button type="primary">
                  <Link to="/">去逛逛</Link>
                </Button>
              </Empty>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default MyFavorites
