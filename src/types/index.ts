export interface Product {
  id: string
  name: string
  title?: string  // 后端返回的字段
  price: number
  originalPrice: number
  image: string
  cover?: string  // 后端返回的字段
  images: string[]
  category: string
  specs: string[]
  sales: number
  commentCount: number
  description: string
  detailImages: string[]
}

export interface CartItem {
  id: string
  productId: string
  product: Product
  spec: string
  count: number
  checked: boolean
}

export interface Order {
  id?: number  // 订单数字ID，用于API调用
  orderId: string
  userId: string
  userName: string
  userPhone: string
  address: string
  products: CartItem[]
  totalPrice: number
  discountPrice: number
  payPrice: number
  couponId: string
  payType: number  // 1-内部支付 2-支付宝 3-微信支付
  // 订单状态: 1-待付款 2-已付款/待发货 3-已发货/待收货 4-已收货/待评价 5-已评价 6-已取消
  status: 1 | 2 | 3 | 4 | 5 | 6
  createdAt: string  // 原始创建时间（ISO格式）
  createTime: string
  payTime: string
  shipTime: string
  receiveTime: string
  remark: string
  waybillNumber: string
}

export interface Coupon {
  id: string
  name: string
  discount: number
  minAmount: number
  type: 'threshold' | 'no_threshold'
  expireTime: string
  isReceived: boolean
  isUsed: boolean
}

export interface Address {
  id: string
  name: string
  phone: string
  province: string
  city: string
  district: string
  address: string
  isDefault: boolean
}

export interface Comment {
  id: string
  orderId: string
  productId: string
  productName: string
  content: string
  star: number
  createTime: string
  userId: string
}