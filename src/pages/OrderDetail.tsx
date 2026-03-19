import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Button, Modal, Input, Rate, message, Spin, QRCode } from 'antd'
import Header from '../components/Header'
import Sidebar from '../components/Sidebar'
import { useAppContext } from '../contexts/AppContext'
import { Comment } from '../types'
import { orderApi, commentApi } from '../services/api'
import { getImageUrl } from '../utils/image'

const { TextArea } = Input

const formatDate = (dateString: string) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}

// 订单状态: 1-待付款 2-已付款/待发货 3-已发货/待收货 4-已收货/待评价 5-已评价 6-已取消
const statusLabels: Record<number, string> = {
  1: '待付款',
  2: '待发货',
  3: '待收货',
  4: '待评价',
  5: '已完成',
  6: '已取消',
}

const OrderDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { state, dispatch } = useAppContext()
  const [loading, setLoading] = useState(true)
  const [orderDetail, setOrderDetail] = useState<any>(null)

  const order = state.orders.find(o => o.orderId === id) || orderDetail

  const [commentModalVisible, setCommentModalVisible] = useState(false)
  const [commentContent, setCommentContent] = useState('')
  const [commentStar, setCommentStar] = useState(5)
  const [commentProductId, setCommentProductId] = useState('')
  const [customerServiceModalVisible, setCustomerServiceModalVisible] = useState(false)
  
  // 备注相关状态
  const [remark, setRemark] = useState('')
  const [isEditingRemark, setIsEditingRemark] = useState(false)
  const [remarkInput, setRemarkInput] = useState('')

  useEffect(() => {
    // 检查用户是否登录
    const token = localStorage.getItem('token')
    if (!token) {
      message.error('请先登录')
      navigate('/login')
      return
    }
    
    // 每次都从 API 获取最新数据
    if (id) {
      fetchOrderDetail()
    }
  }, [id, navigate])

  // 当订单数据加载时，设置备注
  useEffect(() => {
    if (order?.remark) {
      setRemark(order.remark)
    }
  }, [order])

  const fetchOrderDetail = async () => {
    try {
      setLoading(true)
      const result = await orderApi.getDetail(id!)
      
      console.log('=== 后端返回的订单详情原始数据 ===')
      console.log(result)
      console.log('goodsList:', result.goodsList)
      console.log('GoodsList:', result.GoodsList)
      
      // 检查是否返回了有效的订单数据
      if (!result || (!result.id && !result.ID)) {
        message.error('订单不存在或您没有权限查看此订单')
        setOrderDetail(null)
        return
      }
      
      // 映射后端数据到前端格式
      const mappedOrder = {
        id: result.id || result.ID || 0,  // 订单数字ID，用于API调用
        orderId: result.no || result.No,  // 订单号，用于显示
        userId: '',
        userName: result.addrInfo?.name || result.addrInfo?.Name || '',
        userPhone: result.addrInfo?.tel || result.addrInfo?.Tel || '',
        address: result.addrInfo?.addr || result.addrInfo?.Addr || '',
        products: (result.goodsList || result.GoodsList || []).map((goods: any) => {
          console.log('=== 单个商品数据 ===')
          console.log(goods)
          return {
            id: String(goods.orderGoodsID || goods.OrderGoodsID || goods.goodsID || goods.GoodsID),
            productId: String(goods.goodsID || goods.GoodsID),
            product: {
              id: String(goods.goodsID || goods.GoodsID),
              name: goods.title || goods.Title || '',
              title: goods.title || goods.Title || '',
              price: goods.price || goods.Price || 0,
              originalPrice: goods.price || goods.Price || 0,
              image: goods.cover || goods.Cover || '',
              cover: goods.cover || goods.Cover || '',
              images: [],
              category: '',
              specs: [],
              sales: 0,
              commentCount: 0,
              description: '',
              detailImages: []
            },
            spec: goods.note || goods.Note || '',
            count: goods.num || goods.Num || 1,
            checked: true
          }
        }),
        totalPrice: result.price || result.Price || 0,
        discountPrice: result.couponPrice || result.CouponPrice || 0,
        payPrice: result.price || result.Price || 0,
        couponId: '',
        payType: result.payType || result.PayType || 1,
        status: (result.status || result.Status || 1) as 1 | 2 | 3 | 4 | 5 | 6,
        createTime: formatDate(result.createdAt || result.CreatedAt || ''),
        payTime: formatDate(result.payTime || result.PayTime || ''),
        shipTime: '',
        receiveTime: '',
        remark: result.remark || result.Remark || '',
        waybillNumber: result.goodsList?.[0]?.waybillNumber || result.goodsList?.[0]?.WaybillNumber || result.GoodsList?.[0]?.waybillNumber || result.GoodsList?.[0]?.WaybillNumber || ''
      }
      
      console.log('=== 映射后的订单数据 ===')
      console.log(mappedOrder)
      console.log('products:', mappedOrder.products)
      
      setOrderDetail(mappedOrder)
      setRemark(mappedOrder.remark)
    } catch (error) {
      console.error('获取订单详情失败:', error)
      message.error('获取订单详情失败')
    } finally {
      setLoading(false)
    }
  }

  // 保存备注
  const handleSaveRemark = async () => {
    // 使用订单的数字ID，而不是订单号
    const orderId = order?.id || orderDetail?.id
    if (!orderId) {
      message.error('订单ID不存在')
      return
    }
    try {
      await orderApi.updateRemark(String(orderId), remarkInput)
      setRemark(remarkInput)
      setIsEditingRemark(false)
      message.success('备注保存成功')
      // 刷新订单详情
      fetchOrderDetail()
    } catch (error) {
      console.error('保存备注失败:', error)
      message.error('保存备注失败')
    }
  }

  // 开始编辑备注
  const handleEditRemark = () => {
    setRemarkInput(remark)
    setIsEditingRemark(true)
  }

  // 取消编辑备注
  const handleCancelEditRemark = () => {
    setIsEditingRemark(false)
    setRemarkInput('')
  }

  // 判断是否可编辑备注（待支付或待发货状态）
  const canEditRemark = order?.status === 1 || order?.status === 2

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

  if (!order) {
    return (
      <div className="min-h-screen bg-bg-light">
        <Header />
        <div className="text-center py-20">订单不存在</div>
      </div>
    )
  }

  const handleSubmitComment = async () => {
    const product = order.products.find((p: any) => p.productId === commentProductId)?.product
    if (!product) return

    // 找到对应的订单商品ID
    const orderGoodsItem = order.products.find((p: any) => p.productId === commentProductId)
    if (!orderGoodsItem || !orderGoodsItem.id) {
      message.error('订单商品信息不存在')
      return
    }

    try {
      // 调用后端API提交评论
      await commentApi.create({
        list: [
          {
            orderGoodsID: parseInt(orderGoodsItem.id),
            content: commentContent,
            level: commentStar,
            images: []
          }
        ]
      })

      message.success('评价提交成功')
      
      // 更新前端状态
      const newComment: Comment = {
        id: Date.now().toString(),
        orderId: order.orderId,
        productId: commentProductId,
        productName: product.name,
        content: commentContent,
        star: commentStar,
        createTime: new Date().toLocaleString(),
        userId: state.user?.id || '1',
      }
      dispatch({ type: 'ADD_COMMENT', payload: newComment })
      
      // 评价后订单状态变为5（已评价/已完成）
      dispatch({ type: 'UPDATE_ORDER_STATUS', payload: { orderId: order.orderId, status: 5 } })
      setCommentModalVisible(false)
      setCommentContent('')
      setCommentStar(5)
      
      // 刷新订单详情
      fetchOrderDetail()
    } catch (error) {
      console.error('提交评价失败:', error)
      message.error('提交评价失败')
    }
  }

  const handleAddToCart = () => {
    order.products.forEach((item: any) => {
      dispatch({ type: 'ADD_TO_CART', payload: { ...item, id: Date.now().toString() + item.id } })
    })
  }

  return (
    <div className="min-h-screen bg-bg-light">
      <Header />
      <div className="max-w-[1920px] mx-auto px-5 py-6 flex">
        <Sidebar />
        <div className="flex-1 ml-6">
          <div className="bg-white rounded-[6px] p-6 mb-6">
            <div className="text-[24px] font-bold text-text-primary mb-4">
              {statusLabels[order.status]}
            </div>
            <div className="text-[14px] text-text-primary">
              <div className="mb-1">收货人：{order.userName} {order.userPhone}</div>
              <div>收货地址：{order.address}</div>
            </div>
          </div>

          <div className="bg-white rounded-[6px] p-6 mb-6">
            <h3 className="text-[16px] font-bold text-text-primary mb-4">商品信息</h3>
            <div className="space-y-4">
              {order.products.map((item: any) => (
                <div key={item.id} className="flex items-center space-x-4">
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
                    <Button
                      type="default"
                      size="small"
                      onClick={() => {
                        setCommentProductId(item.productId)
                        setCommentModalVisible(true)
                      }}
                    >
                      去评论
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-[6px] p-6 mb-6">
            <h3 className="text-[16px] font-bold text-text-primary mb-4">优惠券信息</h3>
            {order.couponId ? (
              <div className="text-[14px] text-text-primary">已使用优惠券</div>
            ) : (
              <div className="text-[14px] text-text-tertiary">未使用优惠券</div>
            )}
          </div>

          <div className="bg-white rounded-[6px] p-6 mb-6">
            <h3 className="text-[16px] font-bold text-text-primary mb-4">更多信息</h3>
            <div className="space-y-2 text-[14px]">
              <div className="flex justify-between">
                <span className="text-text-tertiary">订单编号</span>
                <span className="text-text-primary">{order.orderId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-tertiary">运单号</span>
                <span className="text-text-primary">{order.waybillNumber || '-'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-tertiary">下单时间</span>
                <span className="text-text-primary">{order.createTime}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-tertiary">付款时间</span>
                <span className="text-text-primary">{order.payTime || '-'}</span>
              </div>
              {/* 备注信息 */}
              <div className="flex justify-between items-start pt-2 border-t border-gray-100 mt-2">
                <span className="text-text-tertiary">备注</span>
                <div className="flex-1 ml-4 text-right">
                  {isEditingRemark ? (
                    <div className="space-y-2">
                      <TextArea
                        value={remarkInput}
                        onChange={(e) => setRemarkInput(e.target.value)}
                        placeholder="请输入备注信息"
                        rows={3}
                        maxLength={200}
                        showCount
                      />
                      <div className="flex justify-end space-x-2">
                        <Button size="small" onClick={handleCancelEditRemark}>取消</Button>
                        <Button type="primary" size="small" onClick={handleSaveRemark}>保存</Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-end space-x-2">
                      <span className="text-text-primary">{remark || '-'}</span>
                      {canEditRemark && (
                        <Button type="link" size="small" onClick={handleEditRemark}>
                          {remark ? '编辑' : '添加'}
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-[6px] p-6 mb-6">
            <div className="flex items-center justify-between">
              <span className="text-[16px] text-text-primary">实付款</span>
              <span className="text-[20px] font-bold text-primary">¥{(order.payPrice / 100).toFixed(2)}</span>
            </div>
          </div>

          <div className="bg-white rounded-[6px] p-6">
            <div className="flex space-x-4">
              <Button type="primary" onClick={() => setCustomerServiceModalVisible(true)}>客服</Button>
              <Button onClick={handleAddToCart}>加入购物车</Button>
              {order.status === 4 && (
              <Button
                onClick={() => {
                  setCommentProductId(order.products[0]?.productId || '')
                  setCommentModalVisible(true)
                }}
              >
                评价
              </Button>
            )}
            </div>
          </div>
        </div>
      </div>

      <Modal
        title="发表评价"
        open={commentModalVisible}
        onOk={handleSubmitComment}
        onCancel={() => setCommentModalVisible(false)}
      >
        <div className="mb-4">
          <div className="text-[14px] text-text-primary mb-2">评分</div>
          <Rate value={commentStar} onChange={setCommentStar} />
        </div>
        <div>
          <div className="text-[14px] text-text-primary mb-2">评价内容</div>
          <TextArea
            rows={4}
            value={commentContent}
            onChange={(e) => setCommentContent(e.target.value)}
            placeholder="说说您的购物体验吧..."
          />
        </div>
      </Modal>

      {/* 客服弹窗 */}
      <Modal
        title="联系客服"
        open={customerServiceModalVisible}
        onCancel={() => setCustomerServiceModalVisible(false)}
        footer={null}
        centered
      >
        <div className="text-center py-6">
          <div className="text-[14px] text-primary mb-4">
            请使用微信扫描二维码联系客服
          </div>
          <div className="flex justify-center">
            <QRCode value="这是一个微信二维码" size={200} />
          </div>
          <div className="text-[12px] text-text-tertiary mt-4">
            客服工作时间：9:00-18:00
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default OrderDetail
