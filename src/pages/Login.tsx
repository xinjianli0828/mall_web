import React, { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Button, Input, Form, message, Tabs } from 'antd'
import { UserOutlined, LockOutlined, SafetyCertificateOutlined } from '@ant-design/icons'
import { useAppContext } from '../contexts/AppContext'
import { userApi, captchaApi } from '../services/api'

const Login: React.FC = () => {
  const navigate = useNavigate()
  const { dispatch } = useAppContext()
  const [activeTab, setActiveTab] = useState('user')
  const [loading, setLoading] = useState(false)
  const [captchaData, setCaptchaData] = useState<{ captchaID: string; captcha: string } | null>(null)

  // 获取验证码
  const fetchCaptcha = async () => {
    try {
      const data = await captchaApi.generate()
      console.log('验证码数据:', data)
      setCaptchaData(data)
    } catch (error) {
      console.error('获取验证码失败:', error)
      message.error('获取验证码失败')
    }
  }

  // 组件挂载时获取验证码，切换标签时也刷新验证码
  useEffect(() => {
    fetchCaptcha()
  }, [activeTab])

  // 预设测试账号
  const testAccounts = {
    user: { username: 'user', password: '123456', name: '张三' },
    admin: { username: 'admin', password: 'admin123', name: '管理员' }
  }

  const handleLogin = async (values: { username: string; password: string; captchaCode: string }) => {
    setLoading(true)
    try {
      if (!captchaData) {
        message.error('验证码加载失败，请刷新页面')
        setLoading(false)
        return
      }

      // 调用后端登录API
      const token = await userApi.login({
        username: values.username,
        password: values.password,
        captchaID: captchaData.captchaID,
        captchaCode: values.captchaCode
      })

      // 保存token到localStorage
      localStorage.setItem('token', token)

      // 根据账号判断角色
      const isAdmin = values.username === testAccounts.admin.username
      const role = isAdmin ? 'admin' : 'user'
      const name = isAdmin ? testAccounts.admin.name : testAccounts.user.name

      // 设置用户信息
      dispatch({
        type: 'SET_USER',
        payload: {
          id: isAdmin ? 'admin_1' : 'user_1',
          name: name,
          role: role
        }
      })
      message.success('登录成功！')
      
      // 根据角色跳转到不同页面
      if (isAdmin) {
        navigate('/admin/orders')
      } else {
        navigate('/')
      }
    } catch (error: any) {
      console.error('登录失败:', error)
      message.error(error.message || '登录失败，请检查用户名和密码')
      // 登录失败时刷新验证码
      fetchCaptcha()
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-pink-100 flex items-center justify-center">
      <div className="bg-white rounded-[12px] shadow-lg p-8 w-[420px]">
        <div className="text-center mb-8">
          <h1 className="text-[28px] font-bold text-primary mb-2">宠物商城</h1>
          <p className="text-[14px] text-text-secondary">宠爱快人一步</p>
        </div>

        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          centered
          className="mb-6"
        >
          <Tabs.TabPane tab="用户登录" key="user" />
          <Tabs.TabPane tab="管理员登录" key="admin" />
        </Tabs>

        {/* 测试账号提示 */}
        <div className="bg-blue-50 rounded-[6px] p-3 mb-4">
          <div className="text-[12px] text-blue-600 mb-1 font-bold">
            {activeTab === 'admin' ? '管理员测试账号：' : '普通用户测试账号：'}
          </div>
          <div className="text-[12px] text-blue-500">
            账号：{activeTab === 'admin' ? testAccounts.admin.username : testAccounts.user.username}
          </div>
          <div className="text-[12px] text-blue-500">
            密码：{activeTab === 'admin' ? testAccounts.admin.password : testAccounts.user.password}
          </div>
        </div>

        <Form
          name="login"
          onFinish={handleLogin}
          autoComplete="off"
          size="large"
        >
          <Form.Item
            name="username"
            rules={[{ required: true, message: '请输入用户名' }]}
          >
            <Input
              prefix={<UserOutlined className="text-text-tertiary" />}
              placeholder={activeTab === 'admin' ? '管理员账号' : '用户名/手机号'}
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[{ required: true, message: '请输入密码' }]}
          >
            <Input.Password
              prefix={<LockOutlined className="text-text-tertiary" />}
              placeholder="密码"
            />
          </Form.Item>

          {/* 验证码输入 */}
          <Form.Item
            name="captchaCode"
            rules={[{ required: true, message: '请输入验证码' }]}
          >
            <div className="flex space-x-2">
              <Input
                prefix={<SafetyCertificateOutlined className="text-text-tertiary" />}
                placeholder="验证码"
                maxLength={4}
                style={{ flex: 1 }}
              />
              <div
                className="cursor-pointer border border-gray-300 rounded-[4px] overflow-hidden"
                onClick={fetchCaptcha}
                title="点击刷新验证码"
              >
                {captchaData ? (
                  <img
                    src={captchaData.captcha}
                    alt="验证码"
                    style={{ width: 120, height: 40, display: 'block' }}
                  />
                ) : (
                  <div className="w-[120px] h-[40px] flex items-center justify-center text-gray-400">
                    加载中...
                  </div>
                )}
              </div>
            </div>
          </Form.Item>

          <Form.Item className="mb-4">
            <div className="flex justify-end text-[14px]">
              {activeTab === 'user' && (
                <Link to="/register" className="text-primary hover:text-primary">
                  立即注册
                </Link>
              )}
            </div>
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              block
              loading={loading}
              className="h-[44px] text-[16px]"
            >
              {activeTab === 'admin' ? '管理员登录' : '登录'}
            </Button>
          </Form.Item>
        </Form>



        <div className="mt-6 text-center">
          <Link to="/" className="text-[14px] text-text-tertiary hover:text-primary">
            返回首页
          </Link>
        </div>
      </div>
    </div>
  )
}

export default Login
