import { ArrowLeftOutlined, EyeOutlined, PlusOutlined, SearchOutlined } from '@ant-design/icons'
import { Alert, App as AntApp, Button, Descriptions, Drawer, Form, Input, InputNumber, Popconfirm, Select, Space, Table, Timeline } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { FilterBar } from '../components/FilterBar'
import { PageHeader } from '../components/PageHeader'
import { StatusTag } from '../components/StatusTag'
import { useAppStore } from '../store/AppStore'
import type { OrderLine, OutboundOrder, OutboundStatus } from '../types'
import { includesText, nowText, orderNo, uid } from '../utils/business'

interface OutboundFormValues { customer: string; address: string; lines: OrderLine[]; remark: string }

export function OutboundPage() {
  const { message } = AntApp.useApp()
  const { outboundOrders, setOutboundOrders, products, inventory } = useAppStore()
  const navigate = useNavigate()
  const [keyword, setKeyword] = useState('')
  const [status, setStatus] = useState<string>()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form] = Form.useForm<OutboundFormValues>()
  const filtered = useMemo(() => outboundOrders.filter((item) => (!keyword || [item.orderNo, item.customer].some((value) => includesText(value, keyword))) && (!status || item.status === status)), [outboundOrders, keyword, status])

  const updateStatus = (record: OutboundOrder, next: OutboundStatus, action: string, remark?: string) => {
    setOutboundOrders((items) => items.map((item) => item.id === record.id ? { ...item, status: next, logs: [...item.logs, { time: nowText(), operator: action === '完成库存分配' ? '系统' : '王主管', action, remark }] } : item))
    message.success(`${record.orderNo} 已${action}`)
  }
  const allocate = (record: OutboundOrder) => {
    const shortage = record.lines.find((line) => {
      const total = inventory.filter((item) => item.productCode === line.productCode && item.status !== '异常').reduce((sum, item) => sum + item.available, 0)
      return total < line.quantity
    })
    if (shortage) { message.error(`库存分配失败：${shortage.productName} 可用库存不足`); return }
    updateStatus(record, '待拣货', '完成库存分配', '系统已按先进先出规则锁定库存')
  }
  const save = async () => {
    const values = await form.validateFields()
    setSaving(true)
    window.setTimeout(() => {
      const quantity = values.lines.reduce((sum, line) => sum + Number(line.quantity || 0), 0)
      const record: OutboundOrder = { id: uid('out'), orderNo: orderNo('CK'), customer: values.customer, address: values.address, status: '草稿', quantity, lines: values.lines, remark: values.remark ?? '', createdAt: nowText(), logs: [{ time: nowText(), operator: '王主管', action: '创建草稿' }] }
      setOutboundOrders((items) => [record, ...items]); setSaving(false); setDrawerOpen(false); form.resetFields(); message.success('出库单创建成功')
    }, 450)
  }
  const openCreate = () => { form.resetFields(); form.setFieldsValue({ customer: '', address: '', lines: [{ productCode: '', productName: '', quantity: 1, unit: '袋' }], remark: '' }); setDrawerOpen(true) }

  const columns: ColumnsType<OutboundOrder> = [
    { title: '出库单号', dataIndex: 'orderNo', width: 155 },
    { title: '客户', dataIndex: 'customer', width: 190, ellipsis: true },
    { title: '收货地址', dataIndex: 'address', width: 230, ellipsis: true },
    { title: '商品明细', dataIndex: 'lines', width: 175, ellipsis: true, render: (lines: OrderLine[]) => lines.map((line) => line.productName).join('、') },
    { title: '计划数量', dataIndex: 'quantity', width: 95, align: 'right' },
    { title: '状态', dataIndex: 'status', width: 90, render: (value: string) => <StatusTag status={value} /> },
    { title: '创建时间', dataIndex: 'createdAt', width: 145 },
    { title: '操作', fixed: 'right', width: 300, render: (_: unknown, record) => <Space size={2} className="operation-cell">
      <Button type="link" icon={<EyeOutlined />} onClick={() => navigate(`/outbound/${record.id}`)}>详情</Button>
      {record.status === '草稿' ? <Button type="link" onClick={() => updateStatus(record, '待分配', '提交库存分配')}>提交</Button> : null}
      {record.status === '待分配' ? <Button type="link" onClick={() => allocate(record)}>分配库存</Button> : null}
      {record.status === '待拣货' ? <Popconfirm title="确认拣货完成？" onConfirm={() => updateStatus(record, '待复核', '确认拣货')}><Button type="link">确认拣货</Button></Popconfirm> : null}
      {record.status === '待复核' ? <Popconfirm title="确认复核无误？" description="复核后仍需执行确认出库。" onConfirm={() => updateStatus(record, '已出库', '复核并确认出库')}><Button type="link">复核出库</Button></Popconfirm> : null}
      {!['已出库', '已取消'].includes(record.status) ? <Popconfirm title="确认取消该出库单？" description="已锁定的模拟库存将视为释放。" onConfirm={() => updateStatus(record, '已取消', '取消出库单')}><Button type="link" danger>取消</Button></Popconfirm> : null}
    </Space> },
  ]

  return <>
    <PageHeader title="出库管理" description="库存分配、拣货、复核与发运" breadcrumb={['出库管理']} action={<Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>创建出库单</Button>} />
    <Alert style={{ marginBottom: 12 }} type="info" showIcon title="库存分配按批次先进先出模拟执行，异常库存不会参与分配。" />
    <FilterBar><Input allowClear prefix={<SearchOutlined />} placeholder="出库单号或客户" value={keyword} onChange={(e) => setKeyword(e.target.value)} style={{ width: 280 }} /><Select allowClear placeholder="单据状态" value={status} onChange={setStatus} style={{ width: 140 }} options={['草稿', '待分配', '待拣货', '待复核', '已出库', '已取消'].map((value) => ({ label: value, value }))} /><Button onClick={() => { setKeyword(''); setStatus(undefined) }}>重置</Button><span style={{ marginLeft: 'auto', color: '#7b8784', fontSize: 12 }}>当前 {filtered.length} 张单据</span></FilterBar>
    <div className="table-panel"><Table rowKey="id" columns={columns} dataSource={filtered} scroll={{ x: 1440 }} pagination={{ pageSize: 8, showTotal: (total) => `共 ${total} 条` }} locale={{ emptyText: '暂无符合条件的出库单' }} /></div>
    <Drawer title="创建出库单" size={580} open={drawerOpen} onClose={() => setDrawerOpen(false)} footer={<div className="drawer-footer"><Button onClick={() => setDrawerOpen(false)}>取消</Button><Button type="primary" loading={saving} onClick={save}>保存草稿</Button></div>}>
      <Form form={form} layout="vertical" requiredMark="optional">
        <Form.Item label="客户" name="customer" rules={[{ required: true, message: '请输入客户名称' }]}><Input placeholder="请输入客户全称" /></Form.Item>
        <Form.Item label="收货地址" name="address" rules={[{ required: true, message: '请输入收货地址' }, { min: 8, message: '请填写完整收货地址' }]}><Input placeholder="省市区及详细地址" /></Form.Item>
        <div className="panel-title" style={{ padding: 0, borderBottom: 0, minHeight: 40 }}><span>商品明细</span></div>
        <Form.List name="lines">{(fields, { add, remove }) => <>{fields.map((field) => <Space key={field.key} align="baseline" style={{ display: 'flex', marginBottom: 8 }}>
          <Form.Item name={[field.name, 'productCode']} rules={[{ required: true, message: '请选择商品' }]} style={{ width: 270 }}><Select placeholder="选择商品" showSearch optionFilterProp="label" options={products.filter((item) => item.status === '启用').map((item) => ({ label: `${item.code} ${item.name}`, value: item.code }))} onChange={(code) => { const product = products.find((item) => item.code === code); form.setFieldValue(['lines', field.name, 'productName'], product?.name); form.setFieldValue(['lines', field.name, 'unit'], product?.unit) }} /></Form.Item>
          <Form.Item name={[field.name, 'quantity']} rules={[{ required: true, message: '请输入数量' }]}><InputNumber min={1} placeholder="数量" style={{ width: 100 }} /></Form.Item>
          <Form.Item name={[field.name, 'unit']} hidden><Input /></Form.Item><Form.Item name={[field.name, 'productName']} hidden><Input /></Form.Item>
          {fields.length > 1 ? <Button type="link" danger onClick={() => remove(field.name)}>删除</Button> : null}
        </Space>)}<Button type="dashed" block onClick={() => add({ quantity: 1, unit: '袋' })}>添加商品明细</Button></>}</Form.List>
        <Form.Item label="备注" name="remark" style={{ marginTop: 18 }}><Input.TextArea rows={3} maxLength={200} showCount placeholder="装车、随货文件或送达要求" /></Form.Item>
      </Form>
    </Drawer>
  </>
}

export function OutboundDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { outboundOrders } = useAppStore()
  const order = outboundOrders.find((item) => item.id === id)
  if (!order) return <><PageHeader title="出库单不存在" /><Button onClick={() => navigate('/outbound')}>返回列表</Button></>
  return <><PageHeader title={order.orderNo} description="出库单详情" breadcrumb={['出库管理', order.orderNo]} action={<Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/outbound')}>返回列表</Button>} /><div className="detail-header"><Space size={16}><StatusTag status={order.status} /><strong>{order.customer}</strong><span style={{ color: '#74817d' }}>{order.address}</span></Space></div><div className="detail-grid"><div><section className="detail-section"><h3>基本信息</h3><Descriptions column={2} items={[{ key: '1', label: '出库单号', children: order.orderNo }, { key: '2', label: '客户', children: order.customer }, { key: '3', label: '收货地址', children: order.address, span: 2 }, { key: '4', label: '计划数量', children: order.quantity }, { key: '5', label: '创建时间', children: order.createdAt }, { key: '6', label: '备注', children: order.remark || '无', span: 2 }]} /></section><section className="detail-section" style={{ marginTop: 12 }}><h3>商品明细</h3><Table size="small" pagination={false} rowKey="productCode" dataSource={order.lines} columns={[{ title: '商品编码', dataIndex: 'productCode' }, { title: '商品名称', dataIndex: 'productName' }, { title: '数量', dataIndex: 'quantity', align: 'right' }, { title: '单位', dataIndex: 'unit' }]} /></section></div><section className="detail-section"><h3>操作记录</h3><Timeline items={[...order.logs].reverse().map((log) => ({ color: 'green', children: <div><strong>{log.action}</strong><div style={{ color: '#788581', fontSize: 12, marginTop: 4 }}>{log.time} · {log.operator}</div>{log.remark ? <div style={{ marginTop: 5 }}>{log.remark}</div> : null}</div> }))} /></section></div></>
}
