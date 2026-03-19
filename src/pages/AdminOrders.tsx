import React, { useState, useEffect } from 'react'
import { Input, Button, Table, Modal, message, Tag } from 'antd'
import AdminSidebar from '../components/AdminSidebar'
import { adminApi } from '../services/api'
import { getImageUrl } from '../utils/image'

const { Search } = Input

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

const statusColors: Record<number, string> = {
  1: '#999999',   // 待付款
  2: '#1677FF',   // 待发货
  3: '#FF7D00',   // 待收货
  4: '#9254de',   // 待评价
  5: '#07C160',   // 已完成
  6: '#FF4D6F',   // 已取消
}

// 支付方式
const payTypeLabels: Record<number, string> = {
  1: '内部支付',
  2: '微信支付',
  3: '支付宝',
}

interface OrderGoods {
  goodsID: number
  goodsCover: string
  goodsTitle: string
  status: number
  orderGoodsID: number
}

interface AddrInfo {
  name: string
  tel: string
  addr: string
  detailAddr: string
}

interface Order {
  ID: number
  id: number
  no: string
  price: number
  coupon: number
  status: number
  payType: number
  createdAt: string
  userNickname: string
  remark: string
  orderGoodsList: OrderGoods[]
  addrInfo: AddrInfo
}

const AdminOrders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(false)
  const [searchText, setSearchText] = useState('')
  const [shipModalVisible, setShipModalVisible] = useState(false)
  const [trackingNumber, setTrackingNumber] = useState('')
  const [shippingOrderId, setShippingOrderId] = useState<number | null>(null)

  // 获取订单列表
  const fetchOrders = async () => {
    try {
      setLoading(true)
      const result: any = await adminApi.getAllOrders()
      const list = Array.isArray(result) ? result : (result.list || [])
      setOrders(list)
    } catch (error) {
      console.error('获取订单列表失败:', error)
      message.error('获取订单列表失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrders()
  }, [])

  // 过滤订单
  const filteredOrders = orders.filter(
    (order) => !searchText || (order.no && order.no.includes(searchText))
  )

  // 打开发货弹窗
  const handleShip = (orderId: number) => {
    setShippingOrderId(orderId)
    setShipModalVisible(true)
  }

  // 确认发货
  const handleConfirmShip = async () => {
    if (!trackingNumber.trim()) {
      message.error('请输入运单号')
      return
    }
    if (!shippingOrderId) return

    try {
      await adminApi.ship({
        orderGoodsID: shippingOrderId,
        waybillNumber: trackingNumber
      })
      message.success('发货成功！')
      setShipModalVisible(false)
      setTrackingNumber('')
      // 刷新订单列表
      fetchOrders()
    } catch (error) {
      console.error('发货失败:', error)
      message.error('发货失败')
    }
  }

  // 删除订单
  const handleDeleteOrder = (orderId: number) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这个订单吗？',
      onOk: async () => {
        try {
          // TODO: 调用删除订单API
          message.success('已删除')
          fetchOrders()
        } catch (error) {
          message.error('删除失败')
        }
      },
    })
  }

  const columns = [
    {
      title: '订单号',
      key: 'orderId',
      width: 160,
      fixed: 'left',
      render: (_value: unknown, record: Order) => (
        <span className="font-mono text-[12px]">{record.no}</span>
      ),
    },
    {
      title: '用户',
      key: 'user',
      width: 90,
      render: (_value: unknown, record: Order) => (
        <div className="text-[12px] truncate">{record.userNickname || '-'}</div>
      ),
    },
    {
      title: '收货人/电话',
      key: 'receiver',
      width: 130,
      render: (_value: unknown, record: Order) => (
        <div>
          <div className="text-[12px] font-medium truncate">{record.addrInfo?.name || '-'}</div>
          <div className="text-[11px] text-text-tertiary truncate">{record.addrInfo?.tel || '-'}</div>
        </div>
      ),
    },
    {
      title: '收货地址',
      key: 'address',
      width: 160,
      ellipsis: true,
      render: (_value: unknown, record: Order) => {
        const fullAddr = `${record.addrInfo?.addr || ''} ${record.addrInfo?.detailAddr || ''}`.trim()
        return (
          <span className="text-[11px]" title={fullAddr}>
            {fullAddr || '-'}
          </span>
        )
      },
    },
    {
      title: '商品',
      key: 'products',
      width: 80,
      render: (_value: unknown, record: Order) => (
        <div className="flex items-center space-x-1">
          {record.orderGoodsList?.slice(0, 2).map((item: OrderGoods) => (
            <img
              key={item.orderGoodsID}
              src={getImageUrl(item.goodsCover)}
              alt=""
              className="w-7 h-7 rounded object-cover"
            />
          ))}
          {record.orderGoodsList?.length > 2 && (
            <span className="text-[10px] text-text-tertiary">+{record.orderGoodsList.length - 2}</span>
          )}
        </div>
      ),
    },
    {
      title: '实付',
      key: 'payPrice',
      width: 70,
      render: (_value: unknown, record: Order) => (
        <span className="text-[12px]">¥{((record.price || 0) / 100).toFixed(2)}</span>
      ),
    },
    {
      title: '优惠',
      key: 'discountPrice',
      width: 60,
      render: (_value: unknown, record: Order) => (
        <span className="text-[12px]">¥{((record.coupon || 0) / 100).toFixed(2)}</span>
      ),
    },
    {
      title: '下单时间',
      key: 'createTime',
      width: 135,
      render: (_value: unknown, record: Order) => (
        <span className="text-[11px]">
          {formatDate(record.createdAt)}
        </span>
      ),
    },
    {
      title: '状态',
      key: 'status',
      width: 70,
      render: (_value: unknown, record: Order) => (
        <Tag color={statusColors[record.status]} style={{ fontSize: '11px', padding: '0 4px' }}>{statusLabels[record.status]}</Tag>
      ),
    },
    {
      title: '支付',
      key: 'payType',
      width: 60,
      render: (_value: unknown, record: Order) => (
        <span className="text-[11px]">{payTypeLabels[record.payType] || '-'}</span>
      ),
    },
    {
      title: '运单号',
      key: 'waybillNumber',
      width: 110,
      ellipsis: true,
      render: (_value: unknown, record: Order) => {
        const waybill = record.orderGoodsList?.[0]?.waybillNumber
        return (
          <span className="text-[11px] font-mono" title={waybill}>
            {waybill || '-'}
          </span>
        )
      },
    },
    {
      title: '备注',
      key: 'remark',
      width: 90,
      ellipsis: true,
      render: (_value: unknown, record: Order) => (
        <span className="text-[11px] text-text-tertiary" title={record.remark}>
          {record.remark || '-'}
        </span>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 80,
      fixed: 'right',
      render: (_value: unknown, record: Order) => (
        <div className="space-x-1">
          {/* 状态2-待发货时显示发货按钮 */}
          {record.status === 2 && record.orderGoodsList?.[0] && (
            <Button
              type="primary"
              size="small"
              style={{ fontSize: '11px', padding: '0 6px', height: '24px' }}
              onClick={() => handleShip(record.orderGoodsList[0].orderGoodsID)}
            >
              发货
            </Button>
          )}
          {/* 状态6-已取消时显示删除按钮 */}
          {record.status === 6 && (
            <Button
              type="text"
              danger
              size="small"
              style={{ fontSize: '11px', padding: '0 4px', height: '24px' }}
              onClick={() => handleDeleteOrder(record.ID || record.id)}
            >
              删除
            </Button>
          )}
        </div>
      ),
    },
  ]

  return (
    <div className="min-h-screen bg-bg-light flex">
      <AdminSidebar />
      <div className="flex-1 p-4 overflow-hidden">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-[20px] font-bold text-text-primary">订单管理</h1>
          <Search
            placeholder="查询订单号"
            allowClear
            style={{ width: 260 }}
            size="middle"
            onSearch={(value) => setSearchText(value)}
          />
        </div>

        <div className="bg-white rounded-[6px] shadow-sm overflow-hidden">
          <Table
            columns={columns}
            dataSource={filteredOrders}
            rowKey={(record) => record.ID || record.id}
            bordered
            loading={loading}
            pagination={{ pageSize: 10, size: 'small' }}
            scroll={{ x: 1300 }}
            size="small"
          />
        </div>
      </div>

      <Modal
        title="发货"
        open={shipModalVisible}
        onOk={handleConfirmShip}
        onCancel={() => {
          setShipModalVisible(false)
          setTrackingNumber('')
        }}
      >
        <div className="mb-4">
          <label className="text-[14px] text-text-primary block mb-2">运单号</label>
          <Input
            value={trackingNumber}
            onChange={(e) => setTrackingNumber(e.target.value)}
            placeholder="请输入运单号"
          />
        </div>
      </Modal>
    </div>
  )
}

export default AdminOrders
