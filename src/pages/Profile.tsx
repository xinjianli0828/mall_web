import React, { useState, useEffect } from 'react'
import { Card, Avatar, Button, Form, Input, message, Upload } from 'antd'
import { UserOutlined, CameraOutlined, EditOutlined } from '@ant-design/icons'
import Header from '../components/Header'
import Sidebar from '../components/Sidebar'
import { useAppContext } from '../contexts/AppContext'
import { userApi } from '../services/api'

const Profile: React.FC = () => {
  const { state, dispatch } = useAppContext()
  const [isEditing, setIsEditing] = useState(false)
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)

  // 当用户信息加载时，设置表单值
  useEffect(() => {
    if (state.user) {
      form.setFieldsValue({
        name: state.user.name,
        email: state.user.email || ''
      })
    }
  }, [state.user, form])

  const handleSave = async (values: any) => {
    setLoading(true)
    try {
      // 调用后端API更新用户信息
      await userApi.updateInfo({
        nickname: values.name,
        email: values.email
      })
      
      // 更新前端状态
      dispatch({
        type: 'SET_USER',
        payload: { ...state.user, ...values }
      })
      message.success('保存成功')
      setIsEditing(false)
    } catch (error: any) {
      message.error(error.message || '保存失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg-light">
      <Header />
      <div className="max-w-[1920px] mx-auto px-5 py-6 flex">
        <Sidebar />
        <div className="flex-1 ml-6">
          <div className="bg-white rounded-[6px] p-6">
            <h2 className="text-[18px] font-bold text-text-primary mb-6">个人中心</h2>

            <Card className="mb-6">
              <div className="flex items-center">
                <div className="relative">
                  <Avatar
                    size={100}
                    icon={<UserOutlined />}
                    className="bg-primary"
                  />
                  <Upload
                    showUploadList={false}
                    beforeUpload={() => false}
                  >
                    <Button
                      type="primary"
                      shape="circle"
                      icon={<CameraOutlined />}
                      size="small"
                      className="absolute bottom-0 right-0"
                    />
                  </Upload>
                </div>
                <div className="ml-6">
                  <h3 className="text-[20px] font-bold text-text-primary">
                    {state.user?.name || '未登录'}
                  </h3>
                  <p className="text-[14px] text-text-secondary mt-1">
                    {state.user?.role === 'admin' ? '管理员' : '普通用户'}
                  </p>
                </div>
              </div>
            </Card>

            <Card
              title="基本信息"
              extra={
                <Button
                  type="primary"
                  icon={<EditOutlined />}
                  onClick={() => setIsEditing(!isEditing)}
                >
                  {isEditing ? '取消' : '编辑'}
                </Button>
              }
            >
              <Form
                form={form}
                layout="vertical"
                onFinish={handleSave}
              >
                <Form.Item
                  name="name"
                  label="昵称"
                  rules={[{ required: true, message: '请输入昵称' }]}
                >
                  <Input disabled={!isEditing} placeholder="请输入昵称" />
                </Form.Item>

                <Form.Item
                  name="email"
                  label="邮箱"
                  rules={[
                    { required: true, message: '请输入邮箱' },
                    { type: 'email', message: '请输入正确的邮箱格式' }
                  ]}
                >
                  <Input disabled={!isEditing} placeholder="请输入邮箱" />
                </Form.Item>

                {isEditing && (
                  <Form.Item>
                    <Button type="primary" htmlType="submit" loading={loading}>
                      保存修改
                    </Button>
                  </Form.Item>
                )}
              </Form>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile