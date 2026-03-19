import React, { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Button, Input, Form, message, Checkbox } from 'antd'
import { UserOutlined, LockOutlined, SafetyCertificateOutlined } from '@ant-design/icons'
import { userApi, captchaApi } from '../services/api'

const Register: React.FC = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [form] = Form.useForm()
  const [captchaData, setCaptchaData] = useState<{ captchaID: string; captcha: string } | null>(null)

  // 获取验证码
  const fetchCaptcha = async () => {
    try {
      const data = await captchaApi.generate()
      setCaptchaData(data)
    } catch (error) {
      console.error('获取验证码失败:', error)
      message.error('获取验证码失败')
    }
  }

  useEffect(() => {
    fetchCaptcha()
  }, [])

  const handleRegister = async (values: {
    username: string
    password: string
    confirmPassword: string
    captchaCode: string
    agreement: boolean
  }) => {
    if (!values.agreement) {
      message.error('请同意用户协议')
      return
    }

    if (!captchaData) {
      message.error('验证码加载失败，请刷新页面')
      return
    }

    setLoading(true)
    try {
      await userApi.register({
        username: values.username,
        password: values.password,
        rePassword: values.confirmPassword,
        captchaID: captchaData.captchaID,
        captchaCode: values.captchaCode
      })
      message.success('注册成功！')
      navigate('/login')
    } catch (error: any) {
      console.error('注册失败:', error)
      message.error(error.message || '注册失败')
      // 注册失败时刷新验证码
      fetchCaptcha()
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-pink-100 flex items-center justify-center py-8">
      <div className="bg-white rounded-[12px] shadow-lg p-8 w-[480px]">
        <div className="text-center mb-8">
          <h1 className="text-[28px] font-bold text-primary mb-2">用户注册</h1>
          <p className="text-[14px] text-text-secondary">加入宠物商城，开启宠爱之旅</p>
        </div>

        <Form
          form={form}
          name="register"
          onFinish={handleRegister}
          autoComplete="off"
          size="large"
        >
          <Form.Item
            name="username"
            rules={[
              { required: true, message: '请输入用户名' },
              { min: 3, message: '用户名至少3个字符' },
              { max: 16, message: '用户名最多16个字符' }
            ]}
          >
            <Input
              prefix={<UserOutlined className="text-text-tertiary" />}
              placeholder="用户名"
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[
              { required: true, message: '请输入密码' },
              { min: 6, message: '密码至少6个字符' }
            ]}
          >
            <Input.Password
              prefix={<LockOutlined className="text-text-tertiary" />}
              placeholder="密码"
            />
          </Form.Item>

          <Form.Item
            name="confirmPassword"
            dependencies={['password']}
            rules={[
              { required: true, message: '请确认密码' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('password') === value) {
                    return Promise.resolve()
                  }
                  return Promise.reject(new Error('两次输入的密码不一致'))
                },
              }),
            ]}
          >
            <Input.Password
              prefix={<LockOutlined className="text-text-tertiary" />}
              placeholder="确认密码"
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

          <Form.Item
            name="agreement"
            valuePropName="checked"
          >
            <Checkbox className="text-[14px]">
              我已阅读并同意
              <a className="text-primary">《用户协议》</a>
              和
              <a className="text-primary">《隐私政策》</a>
            </Checkbox>
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              block
              loading={loading}
              className="h-[44px] text-[16px]"
            >
              注册
            </Button>
          </Form.Item>
        </Form>

        <div className="mt-6 text-center text-[14px]">
          <span className="text-text-secondary">已有账号？</span>
          <Link to="/login" className="text-primary ml-1 hover:text-primary">
            立即登录
          </Link>
        </div>

        <div className="mt-4 text-center">
          <Link to="/" className="text-[14px] text-text-tertiary hover:text-primary">
            返回首页
          </Link>
        </div>
      </div>
    </div>
  )
}

export default Register
