import { PlusOutlined } from '@ant-design/icons'
import { App as AntApp, Button, Drawer, Form, Input, InputNumber, Popconfirm, Progress, Select, Space, Table } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { useMemo, useState } from 'react'
import { FilterBar } from '../components/FilterBar'
import { PageHeader } from '../components/PageHeader'
import { StatusTag } from '../components/StatusTag'
import { useAppStore } from '../store/AppStore'
import type { LocationItem } from '../types'
import { uid } from '../utils/business'

type LocationForm = Omit<LocationItem, 'id' | 'warehouse' | 'used' | 'status'> & { used?: number; status?: LocationItem['status'] }

export function LocationsPage() {
  const { message } = AntApp.useApp()
  const { locations, setLocations } = useAppStore()
  const [zone, setZone] = useState<string>()
  const [type, setType] = useState<string>()
  const [status, setStatus] = useState<string>()
  const [editing, setEditing] = useState<LocationItem | null>(null)
  const [open, setOpen] = useState(false)
  const [form] = Form.useForm<LocationForm>()
  const filtered = useMemo(() => locations.filter((item) => (!zone || item.zone === zone) && (!type || item.type === type) && (!status || item.status === status)), [locations, zone, type, status])
  const openCreate = () => { setEditing(null); form.resetFields(); form.setFieldsValue({ type: '托盘位', capacity: 1000, used: 0, status: '可用' }); setOpen(true) }
  const openEdit = (item: LocationItem) => { setEditing(item); form.setFieldsValue(item); setOpen(true) }
  const save = async () => {
    const values = await form.validateFields()
    if (locations.some((item) => item.code === values.code && item.id !== editing?.id)) { form.setFields([{ name: 'code', errors: ['库位编码已存在'] }]); message.error('保存失败：库位编码已存在'); return }
    const next: LocationItem = { id: editing?.id ?? uid('loc'), warehouse: '青岛宝佳中心仓', zone: values.zone, code: values.code, type: values.type, capacity: values.capacity, used: values.used ?? editing?.used ?? 0, status: values.status ?? '可用' }
    setLocations((items) => editing ? items.map((item) => item.id === editing.id ? next : item) : [next, ...items]); setOpen(false); message.success(editing ? '库位信息已更新' : '库位创建成功')
  }
  const toggleFreeze = (record: LocationItem) => { const next = record.status === '冻结' ? '可用' : '冻结'; setLocations((items) => items.map((item) => item.id === record.id ? { ...item, status: next } : item)); message.success(`库位已${next === '冻结' ? '冻结' : '解除冻结'}`) }
  const columns: ColumnsType<LocationItem> = [
    { title: '仓库', dataIndex: 'warehouse', width: 160 }, { title: '库区', dataIndex: 'zone', width: 110 }, { title: '库位编码', dataIndex: 'code', width: 125, sorter: (a, b) => a.code.localeCompare(b.code) },
    { title: '库位类型', dataIndex: 'type', width: 120 }, { title: '容量', dataIndex: 'capacity', width: 90, align: 'right' },
    { title: '使用率', key: 'usage', width: 220, render: (_: unknown, record) => { const percent = Math.round(record.used / record.capacity * 100); return <div><div className="progress-label"><span>{record.used} / {record.capacity}</span><span>{percent}%</span></div><Progress percent={percent} showInfo={false} size="small" status={percent >= 100 ? 'exception' : 'normal'} strokeColor={percent >= 90 ? '#d97706' : '#0b6655'} /></div> } },
    { title: '状态', dataIndex: 'status', width: 90, render: (value: string) => <StatusTag status={value} /> },
    { title: '操作', fixed: 'right', width: 190, render: (_: unknown, record) => <Space size={2} className="operation-cell"><Button type="link" onClick={() => openEdit(record)}>编辑</Button><Popconfirm title={record.status === '冻结' ? '确认解除冻结？' : '确认冻结该库位？'} description="冻结后该库位不参与入库上架和库存分配。" onConfirm={() => toggleFreeze(record)}><Button type="link" danger={record.status !== '冻结'}>{record.status === '冻结' ? '解冻' : '冻结'}</Button></Popconfirm></Space> },
  ]
  return <>
    <PageHeader title="库位管理" description="维护仓库库区、库位容量与可用状态" breadcrumb={['基础资料', '库位管理']} action={<Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>创建库位</Button>} />
    <FilterBar><Select allowClear placeholder="库区" value={zone} onChange={setZone} style={{ width: 150 }} options={[...new Set(locations.map((item) => item.zone))].map((value) => ({ label: value, value }))} /><Select allowClear placeholder="库位类型" value={type} onChange={setType} style={{ width: 150 }} options={['托盘位', '拣选位', '暂存位', '不合格品位'].map((value) => ({ label: value, value }))} /><Select allowClear placeholder="状态" value={status} onChange={setStatus} style={{ width: 130 }} options={['可用', '已满', '冻结', '维护中'].map((value) => ({ label: value, value }))} /><Button onClick={() => { setZone(undefined); setType(undefined); setStatus(undefined) }}>重置</Button></FilterBar>
    <div className="table-panel"><Table rowKey="id" columns={columns} dataSource={filtered} scroll={{ x: 1120 }} pagination={{ pageSize: 8, showTotal: (total) => `共 ${total} 条` }} /></div>
    <Drawer title={editing ? '编辑库位' : '创建库位'} size={460} open={open} onClose={() => setOpen(false)} footer={<div className="drawer-footer"><Button onClick={() => setOpen(false)}>取消</Button><Button type="primary" onClick={save}>保存</Button></div>}><Form form={form} layout="vertical" requiredMark="optional"><Form.Item label="仓库"><Input value="青岛宝佳中心仓" disabled /></Form.Item><Form.Item label="库区" name="zone" rules={[{ required: true, message: '请输入库区' }]}><Input placeholder="例如 原料A区" /></Form.Item><Form.Item label="库位编码" name="code" rules={[{ required: true, message: '请输入库位编码' }, { pattern: /^[A-Z]\d{2}-\d{2}-\d{2}$/, message: '格式示例：A01-02-03' }]}><Input placeholder="A01-02-03" disabled={Boolean(editing)} /></Form.Item><Form.Item label="库位类型" name="type" rules={[{ required: true, message: '请选择库位类型' }]}><Select options={['托盘位', '拣选位', '暂存位', '不合格品位'].map((value) => ({ label: value, value }))} /></Form.Item><Form.Item label="容量" name="capacity" rules={[{ required: true, message: '请输入容量' }]}><InputNumber min={1} style={{ width: '100%' }} addonAfter="件/袋" /></Form.Item>{editing ? <><Form.Item label="已使用" name="used" rules={[{ required: true, message: '请输入已使用数量' }]}><InputNumber min={0} style={{ width: '100%' }} /></Form.Item><Form.Item label="状态" name="status"><Select options={['可用', '已满', '冻结', '维护中'].map((value) => ({ label: value, value }))} /></Form.Item></> : null}</Form></Drawer>
  </>
}
