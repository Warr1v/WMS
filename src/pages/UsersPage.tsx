import { PlusOutlined, SafetyCertificateOutlined, TeamOutlined } from '@ant-design/icons'
import { App as AntApp, Button, Collapse, Drawer, Form, Input, Popconfirm, Select, Space, Switch, Table, Tabs, Tag } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { useState } from 'react'
import { FilterBar } from '../components/FilterBar'
import { PageHeader } from '../components/PageHeader'
import { StatusTag } from '../components/StatusTag'
import { useAppStore } from '../store/AppStore'
import type { RoleName, UserItem } from '../types'
import { nowText, uid } from '../utils/business'

interface UserForm { account: string; name: string; phone: string; role: RoleName; enabled: boolean }

export function UsersPage() {
  const { message } = AntApp.useApp()
  const { users, setUsers, roles } = useAppStore()
  const [role, setRole] = useState<string>()
  const [editing, setEditing] = useState<UserItem | null>(null)
  const [open, setOpen] = useState(false)
  const [form] = Form.useForm<UserForm>()
  const filtered = role ? users.filter((item) => item.role === role) : users
  const openCreate = () => { setEditing(null); form.resetFields(); form.setFieldsValue({ role: '收货员', enabled: true } as UserForm); setOpen(true) }
  const openEdit = (record: UserItem) => { setEditing(record); form.setFieldsValue({ account: record.account, name: record.name, phone: record.phone.replaceAll('*', '0'), role: record.role, enabled: record.status === '启用' }); setOpen(true) }
  const save = async () => { const values = await form.validateFields(); if (users.some((item) => item.account === values.account && item.id !== editing?.id)) { form.setFields([{ name: 'account', errors: ['登录账号已存在'] }]); message.error('保存失败：登录账号已存在'); return } const maskedPhone = `${values.phone.slice(0, 3)}****${values.phone.slice(-4)}`; const next: UserItem = { id: editing?.id ?? uid('user'), account: values.account, name: values.name, phone: maskedPhone, role: values.role, status: values.enabled ? '启用' : '停用', lastLogin: editing?.lastLogin ?? '尚未登录' }; setUsers((items) => editing ? items.map((item) => item.id === editing.id ? next : item) : [next, ...items]); setOpen(false); message.success(editing ? '用户信息已更新' : '用户创建成功') }
  const toggleStatus = (record: UserItem) => { const next = record.status === '启用' ? '停用' : '启用'; setUsers((items) => items.map((item) => item.id === record.id ? { ...item, status: next, lastLogin: item.lastLogin || nowText() } : item)); message.success(`用户已${next}`) }
  const columns: ColumnsType<UserItem> = [
    { title: '登录账号', dataIndex: 'account', width: 150 }, { title: '姓名', dataIndex: 'name', width: 110 }, { title: '手机号', dataIndex: 'phone', width: 140 },
    { title: '角色', dataIndex: 'role', width: 130, render: (value: string) => <Tag color="cyan">{value}</Tag> }, { title: '状态', dataIndex: 'status', width: 90, render: (value: string) => <StatusTag status={value} /> }, { title: '最近登录', dataIndex: 'lastLogin', width: 160 },
    { title: '操作', fixed: 'right', width: 180, render: (_: unknown, record) => <Space size={2} className="operation-cell"><Button type="link" onClick={() => openEdit(record)}>编辑</Button><Popconfirm title={`确认${record.status === '启用' ? '停用' : '启用'}该用户？`} description={record.account === 'admin' ? '演示管理员也会在模拟数据中切换状态。' : '状态变更后立即生效。'} onConfirm={() => toggleStatus(record)}><Button type="link" danger={record.status === '启用'}>{record.status === '启用' ? '停用' : '启用'}</Button></Popconfirm></Space> },
  ]
  const userTab = <><FilterBar><Select allowClear placeholder="角色" value={role} onChange={setRole} style={{ width: 160 }} options={roles.map((item) => ({ label: item.name, value: item.name }))} /><Button onClick={() => setRole(undefined)}>重置</Button><Button type="primary" icon={<PlusOutlined />} onClick={openCreate} style={{ marginLeft: 'auto' }}>新增用户</Button></FilterBar><div className="table-panel"><Table rowKey="id" columns={columns} dataSource={filtered} scroll={{ x: 980 }} pagination={{ pageSize: 8, showTotal: (total) => `共 ${total} 条` }} /></div></>
  const roleTab = <div className="section-panel" style={{ padding: '6px 18px 14px' }}><Collapse ghost items={roles.map((item) => ({ key: item.id, label: <div className="role-title"><SafetyCertificateOutlined style={{ color: '#0b6655' }} /><strong>{item.name}</strong><Tag>{item.userCount} 人</Tag></div>, children: <div className="role-row"><div className="permission-line"><strong>可访问菜单</strong>{item.menus.map((menu) => <Tag key={menu} color="green">{menu}</Tag>)}</div><div className="permission-line"><strong>操作权限</strong>{item.actions.map((action) => <Tag key={action}>{action}</Tag>)}</div></div> }))} /></div>
  return <>
    <PageHeader title="用户与权限" description="管理账号、角色和业务访问范围" breadcrumb={['系统管理', '用户与权限']} />
    <Tabs defaultActiveKey="users" items={[{ key: 'users', label: <span><TeamOutlined /> 用户列表</span>, children: userTab }, { key: 'roles', label: <span><SafetyCertificateOutlined /> 角色列表</span>, children: roleTab }]} />
    <Drawer title={editing ? '编辑用户' : '新增用户'} size={450} open={open} onClose={() => setOpen(false)} footer={<div className="drawer-footer"><Button onClick={() => setOpen(false)}>取消</Button><Button type="primary" onClick={save}>保存</Button></div>}><Form form={form} layout="vertical" requiredMark="optional"><Form.Item label="登录账号" name="account" rules={[{ required: true, message: '请输入登录账号' }, { pattern: /^[a-zA-Z0-9._-]+$/, message: '仅支持字母、数字、点、下划线和短横线' }]}><Input placeholder="例如 receiver.wang" disabled={Boolean(editing)} /></Form.Item><Form.Item label="姓名" name="name" rules={[{ required: true, message: '请输入姓名' }]}><Input placeholder="请输入真实姓名" /></Form.Item><Form.Item label="手机号" name="phone" rules={[{ required: true, message: '请输入手机号' }, { pattern: /^1\d{10}$/, message: '请输入 11 位手机号' }]}><Input maxLength={11} placeholder="用于接收作业通知" /></Form.Item><Form.Item label="角色" name="role" rules={[{ required: true, message: '请选择角色' }]}><Select options={roles.map((item) => ({ label: item.name, value: item.name }))} /></Form.Item><Form.Item label="启用状态" name="enabled" valuePropName="checked"><Switch checkedChildren="启用" unCheckedChildren="停用" /></Form.Item></Form></Drawer>
  </>
}
