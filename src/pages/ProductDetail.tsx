import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Button, Tabs, message, Rate, Spin } from 'antd'
import { StarOutlined, StarFilled } from '@ant-design/icons'
import Header from '../components/Header'
import ProductCard from '../components/ProductCard'
import { useAppContext } from '../contexts/AppContext'
import { CartItem } from '../types'
import { goodsApi, cartApi, lookApi, collectApi, commentApi } from '../services/api'
import { getImageUrl } from '../utils/image'

const { TabPane } = Tabs

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { state, dispatch, fetchCart } = useAppContext()
  const [product, setProduct] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  const [selectedImage, setSelectedImage] = useState(0)
  const [selectedSpec, setSelectedSpec] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [isFavorite, setIsFavorite] = useState(false)
  const [comments, setComments] = useState<any[]>([])
  const [commentLoading, setCommentLoading] = useState(false)

  useEffect(() => {
    const fetchProductDetail = async () => {
      if (!id) return
      try {
        setLoading(true)
        const data = await goodsApi.getDetail(id)
        setProduct(data)
        if (data.specs && data.specs.length > 0) {
          setSelectedSpec(data.specs[0])
        }
        // 记录浏览足迹
        try {
          await lookApi.add(parseInt(id))
        } catch (e) {
          console.error('记录浏览足迹失败:', e)
        }
      } catch (error) {
        console.error('获取商品详情失败:', error)
        message.error('获取商品详情失败')
      } finally {
        setLoading(false)
      }
    }
    fetchProductDetail()
  }, [id])

  // 获取商品评论
  useEffect(() => {
    const fetchComments = async () => {
      if (!id) return
      try {
        setCommentLoading(true)
        const res = await commentApi.getList(id, 1, 10)
        setComments(res.list || [])
      } catch (error) {
        console.error('获取评论失败:', error)
      } finally {
        setCommentLoading(false)
      }
    }
    fetchComments()
  }, [id])

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-light flex items-center justify-center">
        <Spin size="large" />
      </div>
    )
  }

  if (!product) {
    return <div className="text-center py-20">商品不存在</div>
  }

  const handleAddToCart = async () => {
    try {
      await cartApi.add({
        goodsID: parseInt(product.id),
        num: quantity,
      })
      message.success('已加入购物车')
      // 刷新购物车列表
      await fetchCart()
    } catch (error) {
      console.error('加入购物车失败:', error)
      message.error('加入购物车失败')
    }
  }

  const handleBuyNow = () => {
    // 直接跳转到订单确认页面，带上商品信息
    navigate('/order/confirm', {
      state: {
        buyNow: true,
        product: {
          id: product.id,
          title: product.title,
          price: product.price,
          cover: product.cover || (product.images && product.images[0]),
          image: product.cover || (product.images && product.images[0]),
        },
        quantity: quantity,
        spec: selectedSpec
      }
    })
  }

  const handleToggleFavorite = () => {
    setIsFavorite(!isFavorite)
    message.success(isFavorite ? '已取消收藏' : '已收藏')
  }

  const handleQuantityChange = (delta: number) => {
    setQuantity(Math.max(1, quantity + delta))
  }

  const getCover = () => {
    if (product.cover) {
      return getImageUrl(product.cover)
    }
    if (product.images && product.images.length > 0) {
      return getImageUrl(product.images[0])
    }
    return 'https://via.placeholder.com/400'
  }

  const getImages = () => {
    if (product.images && product.images.length > 0) {
      return product.images.map((img: string) => getImageUrl(img))
    }
    return [getCover()]
  }

  const images = getImages()
  const price = (product.price || 0) / 100

  return (
    <div className="min-h-screen bg-bg-light">
      <Header />
      <div className="max-w-[1920px] mx-auto px-5 py-6">
        <div className="bg-white rounded-[6px] p-6 mb-6">
          <div className="flex space-x-8">
            <div className="w-1/2">
              <div className="mb-4">
                <img
                  src={images[selectedImage]}
                  alt={product.title}
                  className="w-full rounded-[8px]"
                />
              </div>
              <div className="flex space-x-2">
                {images.map((img, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`w-20 h-20 rounded-[4px] overflow-hidden border-2 ${
                      selectedImage === index ? 'border-primary' : 'border-transparent'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            <div className="w-1/2">
              <h1 className="text-[18px] font-bold text-text-primary mb-4">{product.title}</h1>
              <div className="text-[24px] font-bold text-primary mb-2">¥{price.toFixed(2)}</div>
              <div className="text-[12px] text-text-tertiary mb-6">
                累计评价{product.commentCount || 0}+ 已售{product.salesNum || 0}+ 浏览{product.lookCount || 0}+
              </div>

              <div className="mb-6">
                <div className="text-[14px] font-bold text-text-primary mb-3">商品简介</div>
                <p className="text-[14px] text-text-secondary">{product.abstract || '暂无简介'}</p>
              </div>

              <div className="mb-6">
                <div className="text-[14px] font-bold text-text-primary mb-3">购买数量</div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleQuantityChange(-1)}
                    className="w-8 h-8 border border-gray-300 rounded-[4px] flex items-center justify-center"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-16 h-8 text-center border border-gray-300 rounded-[4px]"
                  />
                  <button
                    onClick={() => handleQuantityChange(1)}
                    className="w-8 h-8 border border-gray-300 rounded-[4px] flex items-center justify-center"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between mb-4">
                <div className="flex space-x-4 flex-1">
                  <Button
                    type="primary"
                    size="large"
                    className="flex-1 h-[44px] text-[16px]"
                    onClick={handleBuyNow}
                  >
                    立即购买
                  </Button>
                  <Button
                    size="large"
                    className="flex-1 h-[44px] text-[16px] bg-warning text-white border-none hover:bg-warning/90"
                    onClick={handleAddToCart}
                  >
                    加入购物车
                  </Button>
                </div>
                <button
                  onClick={handleToggleFavorite}
                  className={`ml-4 flex items-center space-x-1 text-[14px] ${
                    isFavorite ? 'text-primary' : 'text-text-tertiary'
                  }`}
                >
                  {isFavorite ? <StarFilled style={{ color: '#FF4D6F' }} /> : <StarOutlined />}
                  <span>{product.isCollect ? '已收藏' : '收藏商品'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-[6px]">
          <Tabs defaultActiveKey="1">
            <TabPane tab={`用户评价(${comments.length})`} key="1">
              <div className="p-6">
                {commentLoading ? (
                  <div className="flex justify-center py-8">
                    <Spin />
                  </div>
                ) : comments.length > 0 ? (
                  <div className="space-y-6">
                    {comments.map((comment, index) => (
                      <div key={index} className="border-b border-gray-100 pb-6 last:border-0">
                        <div className="flex items-center space-x-3 mb-3">
                          <img
                            src={comment.userAvatar || 'https://via.placeholder.com/40'}
                            alt=""
                            className="w-10 h-10 rounded-full"
                          />
                          <div>
                            <div className="text-[14px] font-medium text-text-primary">{comment.userNickname || '匿名用户'}</div>
                            <div className="text-[12px] text-text-tertiary">{new Date(comment.createdAt).toLocaleDateString()}</div>
                          </div>
                        </div>
                        <div className="mb-2">
                          <Rate disabled defaultValue={comment.level} style={{ fontSize: '14px' }} />
                        </div>
                        <div className="text-[14px] text-text-primary mb-3">{comment.content}</div>
                        {comment.images && comment.images.length > 0 && (
                          <div className="flex space-x-2">
                            {comment.images.map((img: string, imgIndex: number) => (
                              <img
                                key={imgIndex}
                                src={getImageUrl(img)}
                                alt=""
                                className="w-20 h-20 rounded-[4px] object-cover"
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center text-text-tertiary py-8">暂无评价</div>
                )}
              </div>
            </TabPane>
            <TabPane tab="图文详情" key="2">
              <div className="p-6">
                <p className="text-[14px] text-text-primary mb-4">{product.content || product.abstract || '暂无详情'}</p>
              </div>
            </TabPane>
            <TabPane tab="看了又看" key="3">
              <div className="p-6">
                <div className="grid grid-cols-4 gap-4">
                  {state.products.slice(0, 4).map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              </div>
            </TabPane>
          </Tabs>
        </div>
      </div>
    </div>
  )
}

export default ProductDetail