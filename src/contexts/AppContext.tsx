import React, { createContext, useContext, useReducer, ReactNode, useEffect } from 'react'
import { Product, CartItem, Order, Coupon, Address, Comment } from '../types'
import { goodsApi, orderApi, couponApi, commentApi, cartApi, userApi } from '../services/api'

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

interface User {
  id: string
  name: string
  nickname?: string
  email?: string
  avatar?: string
  role?: 'user' | 'admin'
}

interface AppState {
  products: Product[]
  cartItems: CartItem[]
  orders: Order[]
  coupons: Coupon[]
  addresses: Address[]
  comments: Comment[]
  user: User | null
  loading: boolean
  error: string | null
}

const initialState: AppState = {
  products: [],
  cartItems: [],
  orders: [],
  coupons: [],
  addresses: [],
  comments: [],
  user: null,
  loading: false,
  error: null,
}

type Action =
  | { type: 'SET_PRODUCTS'; payload: Product[] }
  | { type: 'ADD_TO_CART'; payload: CartItem }
  | { type: 'SET_CART_ITEMS'; payload: CartItem[] }
  | { type: 'UPDATE_CART_ITEM'; payload: { id: string; updates: Partial<CartItem> } }
  | { type: 'REMOVE_FROM_CART'; payload: string }
  | { type: 'TOGGLE_CART_ITEM'; payload: string }
  | { type: 'TOGGLE_ALL_CART_ITEMS'; payload: boolean }
  | { type: 'RECEIVE_COUPON'; payload: string }
  | { type: 'CREATE_ORDER'; payload: Order }
  | { type: 'UPDATE_ORDER_STATUS'; payload: { orderId: string; status: Order['status'] } }
  | { type: 'DELETE_ORDER'; payload: string }
  | { type: 'ADD_COMMENT'; payload: Comment }
  | { type: 'SET_USER'; payload: User | null }
  | { type: 'LOGOUT' }
  | { type: 'SET_ADDRESSES'; payload: Address[] }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_ORDERS'; payload: Order[] }
  | { type: 'SET_COUPONS'; payload: Coupon[] }
  | { type: 'SET_COMMENTS'; payload: Comment[] }

const appReducer = (state: AppState, action: Action): AppState => {
  switch (action.type) {
    case 'SET_PRODUCTS':
      return { ...state, products: action.payload }
    case 'ADD_TO_CART':
      const existingItem = state.cartItems.find(
        item => item.productId === action.payload.productId && item.spec === action.payload.spec
      )
      if (existingItem) {
        return {
          ...state,
          cartItems: state.cartItems.map(item =>
            item.id === existingItem.id
              ? { ...item, count: item.count + action.payload.count }
              : item
          ),
        }
      }
      return { ...state, cartItems: [...state.cartItems, action.payload] }
    case 'SET_CART_ITEMS':
      return { ...state, cartItems: action.payload }
    case 'UPDATE_CART_ITEM':
      return {
        ...state,
        cartItems: state.cartItems.map(item =>
          item.id === action.payload.id ? { ...item, ...action.payload.updates } : item
        ),
      }
    case 'REMOVE_FROM_CART':
      return {
        ...state,
        cartItems: state.cartItems.filter(item => item.id !== action.payload),
      }
    case 'TOGGLE_CART_ITEM':
      return {
        ...state,
        cartItems: state.cartItems.map(item =>
          item.id === action.payload ? { ...item, checked: !item.checked } : item
        ),
      }
    case 'TOGGLE_ALL_CART_ITEMS':
      return {
        ...state,
        cartItems: state.cartItems.map(item => ({ ...item, checked: action.payload })),
      }
    case 'RECEIVE_COUPON':
      return {
        ...state,
        coupons: state.coupons.map(coupon =>
          coupon.id === action.payload ? { ...coupon, isReceived: true } : coupon
        ),
      }
    case 'CREATE_ORDER':
      return { ...state, orders: [action.payload, ...state.orders] }
    case 'SET_ORDERS':
      return { ...state, orders: action.payload }
    case 'UPDATE_ORDER_STATUS':
      return {
        ...state,
        orders: state.orders.map(order =>
          order.orderId === action.payload.orderId
            ? { ...order, status: action.payload.status }
            : order
        ),
      }
    case 'DELETE_ORDER':
      return {
        ...state,
        orders: state.orders.filter(order => order.orderId !== action.payload),
      }
    case 'ADD_COMMENT':
      return { ...state, comments: [action.payload, ...state.comments] }
    case 'SET_COMMENTS':
      return { ...state, comments: action.payload }
    case 'SET_USER':
      return { ...state, user: action.payload }
    case 'LOGOUT':
      return { ...state, user: null }
    case 'SET_ADDRESSES':
      return { ...state, addresses: action.payload }
    case 'SET_COUPONS':
      return { ...state, coupons: action.payload }
    case 'SET_LOADING':
      return { ...state, loading: action.payload }
    case 'SET_ERROR':
      return { ...state, error: action.payload }
    default:
      return state
  }
}

interface AppContextType {
  state: AppState
  dispatch: React.Dispatch<Action>
  // API 方法
  fetchProducts: () => Promise<void>
  fetchOrders: () => Promise<void>
  fetchCoupons: () => Promise<void>
  fetchComments: (goodsID: string) => Promise<void>
  fetchCart: () => Promise<void>
  createOrderApi: (orderData: any) => Promise<Order>
  createCommentApi: (commentData: any) => Promise<Comment>
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState)

  // 从后端 API 获取商品列表
  const fetchProducts = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true })
      const result = await goodsApi.getList()
      // 后端返回 { count, list } 格式，提取 list
      const products = Array.isArray(result) ? result : (result.list || [])
      dispatch({ type: 'SET_PRODUCTS', payload: products })
    } catch (error) {
      console.error('获取商品列表失败:', error)
      dispatch({ type: 'SET_ERROR', payload: '获取商品列表失败' })
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false })
    }
  }

  // 从后端 API 获取订单列表
  const fetchOrders = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true })
      const result = await orderApi.getList()
      // 后端返回 { count, list } 格式，提取 list
      const list = Array.isArray(result) ? result : (result.list || [])
      // 映射后端数据到前端 Order 类型
      const orders = list.map((item: any) => ({
        id: item.id || item.ID || 0,  // 订单数字ID
        orderId: item.no || item.No || String(item.id || item.ID),
        userId: '',
        userName: '',
        userPhone: '',
        address: '',
        products: (item.orderGoodsList || item.OrderGoodsList || []).map((goods: any) => ({
          id: String(goods.orderGoodsID || goods.OrderGoodsID || goods.goodsID || goods.GoodsID),
          productId: String(goods.goodsID || goods.GoodsID),
          product: {
            id: String(goods.goodsID || goods.GoodsID),
            name: goods.goodsTitle || goods.GoodsTitle || '',
            title: goods.goodsTitle || goods.GoodsTitle || '',
            price: goods.goodsPrice || goods.GoodsPrice || 0,
            originalPrice: goods.goodsPrice || goods.GoodsPrice || 0,
            image: goods.goodsCover || goods.GoodsCover || '',
            cover: goods.goodsCover || goods.GoodsCover || '',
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
        })),
        totalPrice: (item.price || item.Price || 0) + (item.couponPrice || item.CouponPrice || 0),
        discountPrice: item.couponPrice || item.CouponPrice || 0,
        payPrice: item.price || item.Price || 0,
        couponId: '',
        payType: item.payType || item.PayType || 1,
        status: (item.status || item.Status || 1) as 1 | 2 | 3 | 4 | 5 | 6,
        createdAt: item.createdAt || item.CreatedAt || '',
        createTime: formatDate(item.createdAt || item.CreatedAt || ''),
        payTime: '',
        shipTime: '',
        receiveTime: '',
        remark: item.remark || item.Remark || '',
        trackingNumber: '',
        userName: item.addrInfo?.name || item.addrInfo?.Name || '',
        userPhone: item.addrInfo?.tel || item.addrInfo?.Tel || '',
        address: item.addrInfo?.addr || item.addrInfo?.Addr || ''
      }))
      dispatch({ type: 'SET_ORDERS', payload: orders })
    } catch (error) {
      console.error('获取订单列表失败:', error)
      dispatch({ type: 'SET_ERROR', payload: '获取订单列表失败' })
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false })
    }
  }

  // 从后端 API 获取优惠券列表
  const fetchCoupons = async () => {
    try {
      const result = await couponApi.getList()
      // 后端返回 { count, list } 格式，提取 list
      const coupons = Array.isArray(result) ? result : (result.list || [])
      dispatch({ type: 'SET_COUPONS', payload: coupons })
    } catch (error) {
      console.error('获取优惠券列表失败:', error)
      dispatch({ type: 'SET_ERROR', payload: '获取优惠券列表失败' })
    }
  }

  // 从后端 API 获取评价列表
  const fetchComments = async (goodsID: string) => {
    try {
      const result = await commentApi.getList(goodsID)
      const comments = Array.isArray(result) ? result : (result.list || [])
      dispatch({ type: 'SET_COMMENTS', payload: comments })
    } catch (error) {
      console.error('获取评价列表失败:', error)
      dispatch({ type: 'SET_ERROR', payload: '获取评价列表失败' })
    }
  }

  // 从后端 API 获取购物车列表
  const fetchCart = async () => {
    try {
      const result = await cartApi.getList()
      const goodsList = result.goodsList || result.GoodsList || []
      
      const cartItems = Array.isArray(goodsList) ? goodsList.map((item: any) => ({
        id: String(item.carID || item.CarID),
        productId: String(item.goodsID || item.GoodsID),
        product: {
          id: String(item.goodsID || item.GoodsID),
          title: item.title || item.Title,
          cover: item.cover || item.Cover,
          price: item.price || item.Price,
          name: item.title || item.Title,
          image: item.cover || item.Cover,
        },
        count: item.num || item.Num || 1,
        checked: item.used || item.Used || false,
        spec: '',
      })) : []
      
      dispatch({ type: 'SET_CART_ITEMS', payload: cartItems })
    } catch (error) {
      console.error('获取购物车失败:', error)
    }
  }

  // 调用后端 API 创建订单
  const createOrderApi = async (orderData: any): Promise<Order> => {
    const order = await orderApi.create(orderData)
    dispatch({ type: 'CREATE_ORDER', payload: order })
    return order
  }

  // 调用后端 API 创建评价
  const createCommentApi = async (commentData: any): Promise<Comment> => {
    const comment = await commentApi.create(commentData)
    dispatch({ type: 'ADD_COMMENT', payload: comment })
    return comment
  }

  // 获取用户信息
  const fetchUserInfo = async () => {
    try {
      const userData = await userApi.getDetail()
      dispatch({
        type: 'SET_USER',
        payload: {
          id: String(userData.ID || userData.id),
          name: userData.nickname || userData.Nickname || userData.username || userData.Username || '用户',
          nickname: userData.nickname || userData.Nickname,
          email: userData.email || userData.Email,
          avatar: userData.avatar || userData.Avatar,
          role: userData.roleID === 1 || userData.RoleID === 1 ? 'admin' : 'user'
        }
      })
    } catch (error) {
      console.error('获取用户信息失败:', error)
    }
  }

  // 组件挂载时加载数据
  useEffect(() => {
    fetchProducts()
    // 从 localStorage 恢复登录状态
    const token = localStorage.getItem('token')
    if (token) {
      // 调用后端API获取用户信息
      fetchUserInfo()
    }
    // 其他数据在需要时加载，避免一次性请求过多
  }, [])

  return (
    <AppContext.Provider value={{ 
      state, 
      dispatch, 
      fetchProducts, 
      fetchOrders, 
      fetchCoupons, 
      fetchComments,
      fetchCart,
      createOrderApi,
      createCommentApi
    }}>
      {children}
    </AppContext.Provider>
  )
}

export const useAppContext = () => {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider')
  }
  return context
}