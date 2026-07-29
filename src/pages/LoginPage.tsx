import { AuditOutlined, LockOutlined, SafetyCertificateOutlined, ShopOutlined, UserOutlined } from '@ant-design/icons'
import { Alert, App as AntApp, Button, Checkbox, Form, Input } from 'antd'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

interface LoginValues { account: string; password: string; remember: boolean }

export function LoginPage() {
  const navigate = useNavigate()
  const { message } = AntApp.useApp()
  const [loading, setLoading] = useState(false)

  const submit = (values: LoginValues) => {
    setLoading(true)
    window.setTimeout(() => {
      setLoading(false)
      if (values.account !== 'admin' || values.password !== 'Baojia@2026') {
        message.error('账号或密码错误，请使用演示账号登录')
        return
      }
      const storage = values.remember ? localStorage : sessionStorage
      storage.setItem('wms-auth', '1')
      message.success('登录成功')
      navigate('/dashboard', { replace: true })
    }, 650)
  }

  return (
    <main className="login-page">
      <section className="login-brand-panel">
        <div className="login-brand-content">
          <span className="login-logo"><ShopOutlined /></span>
          <h1>青岛宝佳 WMS</h1>
          <p>粮食仓储、码垛与出入库作业管理</p>
          <div className="login-feature-list">
            <span><SafetyCertificateOutlined /> 库存批次全程可追溯</span>
            <span><AuditOutlined /> 收货、上架、拣货、复核闭环管理</span>
            <span><ShopOutlined /> 适配中心仓日常高频作业</span>
          </div>
        </div>
      </section>
      <section className="login-form-panel">
        <div className="login-box">
          <div className="login-box-heading"><h2>账号登录</h2><p>登录青岛宝佳中心仓</p></div>
          <Alert type="info" showIcon title="演示账号：admin　密码：Baojia@2026" />
          <Form<LoginValues> layout="vertical" initialValues={{ account: 'admin', password: 'Baojia@2026', remember: true }} onFinish={submit} requiredMark={false}>
            <Form.Item label="账号" name="account" rules={[{ required: true, message: '请输入账号' }]}>
              <Input size="large" prefix={<UserOutlined />} placeholder="请输入账号" autoComplete="username" />
            </Form.Item>
            <Form.Item label="密码" name="password" rules={[{ required: true, message: '请输入密码' }, { min: 6, message: '密码至少 6 位' }]}>
              <Input.Password size="large" prefix={<LockOutlined />} placeholder="请输入密码" autoComplete="current-password" />
            </Form.Item>
            <Form.Item name="remember" valuePropName="checked"><Checkbox>记住登录状态</Checkbox></Form.Item>
            <Button type="primary" htmlType="submit" size="large" block loading={loading}>登录</Button>
          </Form>
          <p className="login-note">当前为第一阶段演示环境，业务操作保存在本次浏览器会话中。</p>
        </div>
      </section>
    </main>
  )
}
