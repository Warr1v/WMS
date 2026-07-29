import {
  AppstoreOutlined, AuditOutlined, BellOutlined, DatabaseOutlined, EnvironmentOutlined,
  InboxOutlined, LogoutOutlined, MenuFoldOutlined, MenuUnfoldOutlined, ProductOutlined,
  SafetyCertificateOutlined, ScanOutlined, SettingOutlined, ShopOutlined, SwapOutlined,
  TeamOutlined, UserOutlined,
} from '@ant-design/icons'
import { Avatar, Badge, Button, Dropdown, Grid, Layout, Menu, Space, Tooltip, Typography } from 'antd'
import { useMemo, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'

const { Header, Sider, Content } = Layout

const navItems = [
  { key: '/dashboard', icon: <AppstoreOutlined />, label: '工作台' },
  { key: '/products', icon: <ProductOutlined />, label: '商品管理' },
  { key: '/inventory', icon: <DatabaseOutlined />, label: '库存管理' },
  { key: '/inbound', icon: <InboxOutlined />, label: '入库管理' },
  { key: '/outbound', icon: <SwapOutlined />, label: '出库管理' },
  { key: '/locations', icon: <EnvironmentOutlined />, label: '库位管理' },
  { key: '/stocktake', icon: <ScanOutlined />, label: '盘点管理' },
  { key: '/users', icon: <TeamOutlined />, label: '用户与权限' },
]

export function AppShell() {
  const navigate = useNavigate()
  const location = useLocation()
  const screens = Grid.useBreakpoint()
  const [manualCollapsed, setManualCollapsed] = useState(false)
  const responsiveCollapsed = screens.lg === false
  const collapsed = manualCollapsed || responsiveCollapsed

  const selectedKey = useMemo(() => {
    const match = navItems.find((item) => location.pathname.startsWith(item.key))
    return match?.key ?? '/dashboard'
  }, [location.pathname])

  const logout = () => {
    localStorage.removeItem('wms-auth')
    sessionStorage.removeItem('wms-auth')
    navigate('/login', { replace: true })
  }

  return (
    <Layout className="app-layout">
      <Sider width={216} collapsedWidth={72} collapsed={collapsed} theme="dark" className="app-sider">
        <button className="brand" onClick={() => navigate('/dashboard')} aria-label="返回工作台">
          <span className="brand-mark"><ShopOutlined /></span>
          {!collapsed ? <span><strong>青岛宝佳 WMS</strong><small>仓储管理系统</small></span> : null}
        </button>
        <Menu theme="dark" mode="inline" selectedKeys={[selectedKey]} items={navItems} onClick={({ key }) => navigate(key)} />
        {!collapsed ? (
          <div className="sider-footer"><SettingOutlined /><span>模拟数据环境</span></div>
        ) : null}
      </Sider>
      <Layout>
        <Header className="app-header">
          <Space size={12}>
            {!responsiveCollapsed ? (
              <Tooltip title={manualCollapsed ? '展开导航' : '收起导航'}>
                <Button type="text" icon={manualCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />} onClick={() => setManualCollapsed((value) => !value)} />
              </Tooltip>
            ) : null}
            <div className="warehouse-switch"><EnvironmentOutlined /><span>青岛宝佳中心仓</span></div>
          </Space>
          <Space size={8}>
            <Tooltip title="待办消息">
              <Badge count={4} size="small"><Button type="text" icon={<BellOutlined />} /></Badge>
            </Tooltip>
            <Dropdown menu={{ items: [
              { key: 'profile', icon: <UserOutlined />, label: '个人资料' },
              { key: 'permission', icon: <SafetyCertificateOutlined />, label: '系统管理员' },
              { type: 'divider' },
              { key: 'logout', danger: true, icon: <LogoutOutlined />, label: '退出登录', onClick: logout },
            ] }} trigger={['click']}>
              <button className="user-trigger">
                <Avatar size={30} icon={<UserOutlined />} />
                {!responsiveCollapsed ? <span><Typography.Text strong>王主管</Typography.Text><small>系统管理员</small></span> : null}
              </button>
            </Dropdown>
          </Space>
        </Header>
        <Content className="app-content"><Outlet /></Content>
      </Layout>
    </Layout>
  )
}
