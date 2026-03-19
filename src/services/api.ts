// API 基础配置
const API_BASE_URL = '/api'

// API 响应格式
interface ApiResponse<T> {
  code: number
  data: T
  msg: string
}

// 封装 fetch 请求
async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const fullUrl = `${API_BASE_URL}${url}`
  console.log(`发送请求到：${fullUrl}`)
  
  // 获取token
  const token = localStorage.getItem('token')
  
  // 构建headers
  const headers: Record<string, string> = {
    ...(options?.headers as Record<string, string> || {}),
  }
  
  // 如果有 token，添加到 token 头（后端要求的格式）
  if (token) {
    headers['token'] = token
  }
  
  // 如果不是 FormData，设置Content-Type
  if (!(options?.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
  }
  
  const response = await fetch(fullUrl, {
    ...options,
    headers,
  })

  console.log(`响应状态：${response.status} ${response.statusText}`)
  console.log(`响应 URL: ${response.url}`)
  
  const text = await response.text()
  console.log(`响应内容:`, text.substring(0, 200))
  
  let result: ApiResponse<T>
  try {
    result = JSON.parse(text)
  } catch (e) {
    console.error('JSON 解析失败:', e)
    throw new Error(`JSON 解析失败：${text.substring(0, 100)}`)
  }
  
  if (result.code !== 0) {
    throw new Error(result.msg || '请求失败')
  }

  return result.data
}

// 商品相关 API
export const goodsApi = {
  // 获取商品列表（首页）
  getList: (page: number = 1, limit: number = 10, category?: string) => 
    request(`/goods/index?page=${page}&limit=${limit}${category ? `&category=${category}` : ''}`),
  
  // 获取商品列表（管理员）
  getAdminList: (page: number = 1, limit: number = 10, category?: string) => 
    request(`/goods/admin?page=${page}&limit=${limit}${category ? `&category=${category}` : ''}`),
  
  // 获取商品详情
  getDetail: (id: string) => request(`/goods/${id}`),
  
  // 获取商品分类
  getCategory: () => request('/goods/category'),
  
  // 创建商品（管理员）
  create: (data: any) => request('/goods', {
    method: 'POST',
    body: JSON.stringify({
      title: data.title,
      images: data.images,
      price: data.price,
      inventory: data.inventory,
      category: data.category,
      abstract: data.abstract,
      goodsConfigList: data.goodsConfigList || []
    }),
  }),
  
  // 更新商品（管理员）
  update: (data: any) => request('/goods', {
    method: 'PUT',
    body: JSON.stringify({
      id: data.id,
      title: data.title,
      images: data.images,
      price: data.price,
      inventory: data.inventory,
      category: data.category,
      abstract: data.abstract,
      goodsConfigList: data.goodsConfigList || []
    }),
  }),
  
  // 删除商品（管理员）
  delete: (ids: string[]) => request('/goods/remove', {
    method: 'DELETE',
    body: JSON.stringify({ idList: ids.map(id => parseInt(id)) }),
  }),
  
  // 更新商品状态（上架/下架）
  updateStatus: (id: string, status: number) => request('/goods/status', {
    method: 'PUT',
    body: JSON.stringify({ id: parseInt(id), status }),
  }),
}

// 订单相关 API
export const orderApi = {
  // 获取订单列表（用户）
  getList: (page: number = 1, limit: number = 10, goodsTitle?: string, no?: string) => request('/order/user', {
    method: 'PUT',
    body: JSON.stringify({
      page,
      limit,
      ...(goodsTitle && { goodsTitle }),
      ...(no && { no })
    }),
  }),
  
  // 获取订单详情
  getDetail: (id: string) => request(`/order/detail/${id}`),
  
  // 创建订单（包含支付）
  create: (data: any) => request('/order/pay', {
    method: 'POST',
    body: JSON.stringify({
      addrID: data.addrID,
      payType: data.payType,
      orderGoodsList: data.orderGoodsList,
      couponIDList: data.couponIDList || [],
      carIDList: data.carIDList || []
    }),
  }),
  
  // 确认收货
  confirmReceive: (orderID: string) => request('/order/rev_goods', {
    method: 'POST',
    body: JSON.stringify({ orderID: parseInt(orderID) }),
  }),
  
  // 取消订单
  cancel: (ids: string[]) => request('/order/user', {
    method: 'DELETE',
    body: JSON.stringify({ idList: ids.map(id => parseInt(id)) }),
  }),
  
  // 支付结果查询
  payStatus: (no: string) => request(`/order/status?no=${no}`),
  
  // 支付回调（完成支付）
  payCallback: (no: string) => request('/order/callback', {
    method: 'POST',
    body: JSON.stringify({ no }),
  }),

  // 更新订单备注
  updateRemark: (orderID: string, remark: string) => request('/order/remark', {
    method: 'PUT',
    body: JSON.stringify({ orderID: parseInt(orderID), remark }),
  }),
}

// 用户相关 API
export const userApi = {
  // 登录
  login: (data: { username: string; password: string; captchaID: string; captchaCode: string }) => request('/users/login', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  // 注册
  register: (data: { username: string; password: string; rePassword: string; captchaID: string; captchaCode: string }) => request('/users/register', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  // 获取用户信息
  getDetail: () => request('/users/detail'),

  // 更新用户信息
  updateInfo: (data: { avatar?: string; nickname?: string }) => request('/users/update_info', {
    method: 'PUT',
    body: JSON.stringify(data),
  }),

  // 获取所有用户（管理员）
  getAllUsers: (page: number = 1, limit: number = 10) => request(`/users?page=${page}&limit=${limit}`),
}

// 验证码相关 API
export const captchaApi = {
  // 生成验证码
  generate: () => request<{ captchaID: string; captcha: string }>('/captcha/generate'),
}

// 购物车相关 API
export const cartApi = {
  // 获取购物车列表
  getList: () => request('/car/list', {
    method: 'POST',
    body: JSON.stringify({ carIDList: [], couponIDList: [] }),
  }),
  
  // 添加商品到购物车
  add: (data: any) => request('/car', {
    method: 'POST',
    body: JSON.stringify({
      goodsID: data.goodsID,
      num: data.num
    }),
  }),
  
  // 更新购物车商品数量
  update: (id: string, count: number) => request('/car/num', {
    method: 'PUT',
    body: JSON.stringify({ carID: parseInt(id), num: count }),
  }),
  
  // 删除购物车商品
  delete: (id: string) => request('/car', {
    method: 'DELETE',
    body: JSON.stringify({ idList: [parseInt(id)] }),
  }),

  // 移入收藏（从购物车移入收藏夹）
  moveToCollect: (idList: number[]) => request('/car/collect', {
    method: 'POST',
    body: JSON.stringify({ idList }),
  }),
}

// 优惠券相关 API
export const couponApi = {
  // 获取优惠券列表（可领取）
  getList: (page: number = 1, limit: number = 10) => 
    request(`/coupon/acceptable?page=${page}&limit=${limit}`),
  
  // 领取优惠券
  receive: (couponID: string) => request('/coupons/receive', {
    method: 'POST',
    body: JSON.stringify({ couponID: parseInt(couponID) }),
  }),
  
  // 获取用户已领取的优惠券列表
  getUserCoupons: (page: number = 1, limit: number = 10, status?: number) => 
    request(`/coupons/user?page=${page}&limit=${limit}${status !== undefined ? `&status=${status}` : ''}`),
  
  // 创建优惠券（管理员）
  create: (data: any) => request('/coupon/create', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  
  // 删除优惠券（管理员）
  delete: (id: string) => request('/coupons', {
    method: 'DELETE',
    body: JSON.stringify({ idList: [parseInt(id)] }),
  }),
}

// 评价相关 API
export const commentApi = {
  // 获取评价列表（商品评价）
  getList: (goodsID: string, page: number = 1, limit: number = 10, commentType?: number, isImages?: boolean) => 
    request(`/comment/goods?page=${page}&limit=${limit}&goodsID=${goodsID}${commentType !== undefined ? `&commentType=${commentType}` : ''}${isImages !== undefined ? `&isImages=${isImages}` : ''}`),
  
  // 获取用户的评价列表
  getUserComments: (page: number = 1, limit: number = 10) => 
    request(`/comment/user?page=${page}&limit=${limit}`),
  
  // 提交评价
  create: (data: any) => request('/comment/creat', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
}

// 地址相关 API
export const addressApi = {
  // 获取地址列表
  getList: () => request('/user_center/addr?page=1&limit=100'),
  
  // 创建地址
  create: (data: any) => request('/user_center/addr', {
    method: 'POST',
    body: JSON.stringify({
      name: data.name,
      tel: data.tel,
      addr: data.addr,
      detailAddr: data.detailAddr
    }),
  }),
  
  // 更新地址
  update: (id: string, data: any) => request('/user_center/addr', {
    method: 'PUT',
    body: JSON.stringify({
      ID: parseInt(id),
      name: data.name,
      tel: data.tel,
      addr: data.addr,
      detailAddr: data.detailAddr
    }),
  }),
  
  // 删除地址
  delete: (id: string) => request('/user_center/addr', {
    method: 'DELETE',
    body: JSON.stringify({ idList: [parseInt(id)] }),
  }),
  
  // 设置默认地址
  setDefault: (id: string) => request('/user_center/addr/default', {
    method: 'POST',
    body: JSON.stringify({ ID: parseInt(id) }),
  }),
}

// 图片上传 API
export const imageApi = {
  // 上传图片
  upload: (file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    return request<string>('/images/upload', {
      method: 'POST',
      body: formData,
    })
  },
}

// 管理员相关 API
export const adminApi = {
  // 获取统计数据
  getStatistics: () => request('/data/system'),
  
  // 获取所有订单（管理员）
  getAllOrders: () => request('/order/admin'),
  
  // 发货
  ship: (data: any) => request('/order/send_out_goods', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  // 获取所有评价（管理员）
  getAllComments: () => request('/comment/admin'),
}

// 收藏相关 API
export const collectApi = {
  // 获取收藏列表
  getList: (page: number = 1, limit: number = 100) =>
    request(`/user_center/collect?page=${page}&limit=${limit}`),

  // 添加收藏
  add: (goodsID: number) => request('/user_center/collect', {
    method: 'POST',
    body: JSON.stringify({ goodsID }),
  }),

  // 收藏/取消收藏商品
  toggle: (goodsID: string) => request('/user_center/collect', {
    method: 'POST',
    body: JSON.stringify({ goodsID: parseInt(goodsID) }),
  }),

  // 删除收藏
  delete: (idList: number[]) => request('/user_center/collect', {
    method: 'DELETE',
    body: JSON.stringify({ idList }),
  }),
}

// 足迹相关 API
export const lookApi = {
  // 添加足迹（浏览商品）
  add: (goodsID: number) => request('/user_center/look', {
    method: 'POST',
    body: JSON.stringify({ goodsID }),
  }),

  // 获取足迹列表
  getList: (page: number = 1, limit: number = 100) =>
    request(`/user_center/look?page=${page}&limit=${limit}`),

  // 删除足迹
  delete: (idList: number[]) => request('/user_center/look', {
    method: 'DELETE',
    body: JSON.stringify({ idList }),
  }),
}

// 秒杀相关 API
export const secKillApi = {
  // 获取秒杀列表（管理员）
  getList: (page: number = 1, limit: number = 10) => 
    request(`/sec_kill?page=${page}&limit=${limit}`),
  
  // 创建秒杀（管理员）
  create: (data: any) => request('/sec_kill', {
    method: 'POST',
    body: JSON.stringify({
      goodsID: data.goodsID,
      killPrice: data.killPrice,
      killInventory: data.killInventory,
      startTime: data.startTime
    }),
  }),
  
  // 删除秒杀（管理员）
  delete: (ids: string[]) => request('/sec_kill', {
    method: 'DELETE',
    body: JSON.stringify({ idList: ids.map(id => parseInt(id)) }),
  }),
  
  // 获取秒杀日期列表
  getDateList: () => request('/sec_kill/date'),
  
  // 获取首页秒杀商品列表
  getIndexList: (date: string) => request(`/sec_kill/list?date=${date}`),
  
  // 用户参与秒杀
  join: (data: any) => request('/sec_kill/user', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  
  // 获取秒杀详情
  getDetail: (data: any) => request('/sec_kill/detail', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  
  // 创建秒杀订单
  createOrder: (data: any) => request('/sec_kill/order', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
}

// 通知相关 API
export const noticeApi = {
  // 获取通知列表（管理员）
  getAdminList: (page: number = 1, limit: number = 10, type?: number) => 
    request(`/notice/admin?page=${page}&limit=${limit}${type ? `&type=${type}` : ''}`),
  
  // 创建通知（管理员）
  create: (data: any) => request('/notice/admin', {
    method: 'POST',
    body: JSON.stringify({
      title: data.title,
      content: data.content,
      type: data.type
    }),
  }),
  
  // 发布通知（管理员）
  publish: (id: string) => request('/notice/admin/publish', {
    method: 'POST',
    body: JSON.stringify({ id: parseInt(id) }),
  }),
  
  // 删除通知（管理员）
  delete: (ids: string[]) => request('/notice/admin', {
    method: 'DELETE',
    body: JSON.stringify({ idList: ids.map(id => parseInt(id)) }),
  }),
  
  // 获取通知列表（用户）
  getUserList: (page: number = 1, limit: number = 10, isRead?: boolean) => 
    request(`/notice/user?page=${page}&limit=${limit}${isRead !== undefined ? `&isRead=${isRead}` : ''}`),
  
  // 标记通知已读（用户）
  read: (id: string) => request(`/notice/read/${id}`),

  // 根据订单号发送通知（管理员）
  sendByOrder: (data: { orderNo: string; title: string; content: string }) =>
    request('/notice/send_by_order', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
}
