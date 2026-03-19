import React, { useState, useEffect } from 'react'
import { Carousel, Button, message, Spin } from 'antd'
import { useSearchParams, useNavigate } from 'react-router-dom'
import Header from '../components/Header'
import ProductCard from '../components/ProductCard'
import SecKillSection from '../components/SecKillSection'
import { useAppContext } from '../contexts/AppContext'
import { goodsApi, couponApi } from '../services/api'

const Home: React.FC = () => {
  const { state, dispatch, fetchCoupons } = useAppContext()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const searchKeyword = searchParams.get('search') || ''
  const [activeCategory, setActiveCategory] = useState('')
  const [categories, setCategories] = useState<string[]>([])
  const [loadingCategories, setLoadingCategories] = useState(true)

  // 获取商品分类列表
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoadingCategories(true)
        const result = await goodsApi.getCategory()
        // 后端返回 { label, value } 数组
        const categoryList = Array.isArray(result) ? result.map((item: any) => item.label || item.value || item) : []
        setCategories(categoryList)
        // 默认不选中任何分类，显示全部商品
        setActiveCategory('')
      } catch (error) {
        console.error('获取分类列表失败:', error)
        // 如果获取失败，使用空数组
        setCategories([])
      } finally {
        setLoadingCategories(false)
      }
    }
    fetchCategories()
  }, [])

  // 获取优惠券列表
  useEffect(() => {
    fetchCoupons()
  }, [])

  // 调试日志
  useEffect(() => {
    console.log('=== Home页面调试信息 ===')
    console.log('state.products:', state.products)
    console.log('activeCategory:', activeCategory)
    console.log('categories:', categories)
  }, [state.products, activeCategory, categories])

  // 根据选中的分类和搜索关键词筛选商品
  const filteredProducts = state.products.filter(p => {
    // 分类筛选
    const categoryMatch = !activeCategory || p.category === activeCategory
    // 搜索关键词筛选
    const searchMatch = !searchKeyword || 
      (p.title && p.title.toLowerCase().includes(searchKeyword.toLowerCase())) ||
      (p.name && p.name.toLowerCase().includes(searchKeyword.toLowerCase()))
    return categoryMatch && searchMatch
  })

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
      <div className="max-w-[1920px] mx-auto px-5 py-6">
        <div className="mb-6">
          <Carousel
            autoplay
            dotPosition="bottom"
            className="rounded-[8px] overflow-hidden h-[320px]"
          >
            <div className="h-[320px] bg-gradient-to-r from-pink-100 to-pink-200 flex items-center justify-center">
              <div className="text-center">
                <h2 className="text-[32px] font-bold text-primary mb-2">春季宠物用品大促销</h2>
                <p className="text-text-secondary">全场满300减50，满500减100</p>
              </div>
            </div>
            <div className="h-[320px] bg-gradient-to-r from-blue-100 to-blue-200 flex items-center justify-center">
              <div className="text-center">
                <h2 className="text-[32px] font-bold text-pay mb-2">新品上市</h2>
                <p className="text-text-secondary">智能宠物喂食器，定时定量更省心</p>
              </div>
            </div>
          </Carousel>
        </div>

        {/* 优惠券领取区域 */}
        <div className="mb-6 bg-gray-50 rounded-[12px] p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[18px] font-medium text-text-primary">优惠券领取</h3>
            <button 
              className="text-[14px] text-primary hover:text-primary-dark"
              onClick={() => navigate('/coupon-receive')}
            >
              更多 &gt;
            </button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {state.coupons.slice(0, 2).map((coupon: any) => (
              <div key={coupon.id} className="bg-red-50 rounded-[8px] p-4 flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  {/* 左侧金额区域 */}
                  <div className="text-center min-w-[70px]">
                    <div className="text-[24px] font-bold text-red-500">
                      ¥{((coupon.couponPrice || 0) / 100).toFixed(2)}
                    </div>
                    <div className="text-[11px] text-gray-400">
                      {coupon.threshold === 0 ? '无门槛' : `满${((coupon.threshold || 0) / 100).toFixed(2)}元可用`}
                    </div>
                  </div>
                  {/* 分割线 */}
                  <div className="w-[1px] h-[40px] bg-gray-200"></div>
                  {/* 右侧内容区域 */}
                  <div className="flex-1">
                    <div className="text-[14px] font-medium text-text-primary mb-1">
                      {coupon.title || '优惠券'}
                    </div>
                    <div className="text-[11px] text-text-tertiary">
                      有效期 {coupon.validity || 0}小时
                    </div>
                  </div>
                </div>
                <Button
                  type="primary"
                  danger
                  size="small"
                  onClick={() => handleReceiveCoupon(coupon.id)}
                >
                  领
                </Button>
              </div>
            ))}
          </div>
        </div>

        {/* 秒杀专区 */}
        <SecKillSection />

        <div className="mb-6">
          {loadingCategories ? (
            <div className="flex items-center justify-center py-4">
              <Spin size="small" />
            </div>
          ) : categories.length > 0 ? (
            <div className="flex justify-between border-b border-divider pb-2 overflow-x-auto">
              <button
                onClick={() => setActiveCategory('')}
                className={`text-[14px] pb-2 whitespace-nowrap transition-colors flex-1 text-center ${
                  activeCategory === ''
                    ? 'text-primary border-b-2 border-primary'
                    : 'text-text-primary hover:text-primary'
                }`}
              >
                全部商品
              </button>
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={`text-[14px] pb-2 whitespace-nowrap transition-colors flex-1 text-center ${
                    activeCategory === category
                      ? 'text-primary border-b-2 border-primary'
                      : 'text-text-primary hover:text-primary'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          ) : (
            <div className="text-center py-4 text-text-tertiary">
              暂无商品分类
            </div>
          )}
        </div>

        {/* 搜索结果显示 */}
        {searchKeyword && (
          <div className="mb-4">
            <span className="text-text-secondary">搜索 "{searchKeyword}" 的结果：</span>
            <span className="text-primary ml-2">共 {filteredProducts.length} 件商品</span>
          </div>
        )}

        <div>
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-4 gap-4">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-text-tertiary">
              {searchKeyword ? '未找到相关商品' : '暂无商品数据'}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Home
