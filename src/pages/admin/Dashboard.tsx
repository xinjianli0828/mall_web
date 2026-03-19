import React, { useState, useEffect } from 'react'
import { Card, Row, Col, Statistic, Spin, message } from 'antd'
import {
  UserOutlined,
  ShoppingCartOutlined,
  DollarOutlined,
  GoldOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  CarOutlined,
  MessageOutlined
} from '@ant-design/icons'
import AdminSidebar from '../../components/AdminSidebar'
import { adminApi } from '../../services/api'

const Dashboard: React.FC = () => {
  const [statistics, setStatistics] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStatistics = async () => {
      try {
        setLoading(true)
        const data = await adminApi.getStatistics()
        setStatistics(data)
      } catch (error) {
        console.error('获取统计数据失败:', error)
        message.error('获取统计数据失败')
      } finally {
        setLoading(false)
      }
    }
    fetchStatistics()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-light flex items-center justify-center">
        <Spin size="large" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg-light flex">
      <AdminSidebar />
      <div className="flex-1 p-6">
        <h1 className="text-[24px] font-bold text-text-primary mb-6">数据概览</h1>

        <Row gutter={[16, 16]} className="mb-6">
          <Col span={6}>
            <Card>
              <Statistic
                title="用户总数"
                value={statistics?.userNum || 0}
                prefix={<UserOutlined className="text-primary mr-2" />}
                valueStyle={{ color: '#FF4D6F' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="今日登录"
                value={statistics?.newLoginCount || 0}
                prefix={<ClockCircleOutlined className="text-pay mr-2" />}
                valueStyle={{ color: '#1677FF' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="商品总数"
                value={statistics?.goodsNum || 0}
                prefix={<GoldOutlined className="text-warning mr-2" />}
                valueStyle={{ color: '#FF7D00' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="秒杀活动"
                value={statistics?.secKillNum || 0}
                prefix={<DollarOutlined className="text-success mr-2" />}
                valueStyle={{ color: '#07C160' }}
              />
            </Card>
          </Col>
        </Row>

        <Row gutter={[16, 16]} className="mb-6">
          <Col span={6}>
            <Card>
              <Statistic
                title="待付款"
                value={statistics?.obligation || 0}
                prefix={<ClockCircleOutlined className="text-warning mr-2" />}
                valueStyle={{ color: '#FF7D00' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="待发货"
                value={statistics?.pendingShipment || 0}
                prefix={<CarOutlined className="text-primary mr-2" />}
                valueStyle={{ color: '#FF4D6F' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="待收货"
                value={statistics?.pendingPut || 0}
                prefix={<CheckCircleOutlined className="text-pay mr-2" />}
                valueStyle={{ color: '#1677FF' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="待评价"
                value={statistics?.pendingComment || 0}
                prefix={<MessageOutlined className="text-success mr-2" />}
                valueStyle={{ color: '#07C160' }}
              />
            </Card>
          </Col>
        </Row>

        <Row gutter={[16, 16]}>
          <Col span={12}>
            <Card title="用户登录趋势" className="h-[400px]">
              <div className="flex items-center justify-center h-[300px] text-text-tertiary">
                用户登录趋势图表区域
              </div>
            </Card>
          </Col>
          <Col span={12}>
            <Card title="订单趋势" className="h-[400px]">
              <div className="flex items-center justify-center h-[300px] text-text-tertiary">
                订单趋势图表区域
              </div>
            </Card>
          </Col>
        </Row>

        <Row gutter={[16, 16]} className="mt-4">
          <Col span={24}>
            <Card title="系统信息">
              <div className="grid grid-cols-4 gap-4 text-[14px]">
                <div>
                  <span className="text-text-tertiary">系统运行时间：</span>
                  <span className="text-text-primary">正常</span>
                </div>
                <div>
                  <span className="text-text-tertiary">数据库状态：</span>
                  <span className="text-success">正常</span>
                </div>
                <div>
                  <span className="text-text-tertiary">缓存状态：</span>
                  <span className="text-success">正常</span>
                </div>
                <div>
                  <span className="text-text-tertiary">完成订单：</span>
                  <span className="text-text-primary">{statistics?.successOrderNum || 0}</span>
                </div>
              </div>
            </Card>
          </Col>
        </Row>
      </div>
    </div>
  )
}

export default Dashboard