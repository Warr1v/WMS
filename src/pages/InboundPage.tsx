import { ArrowLeftOutlined, EyeOutlined, PlusOutlined, SearchOutlined } from '@ant-design/icons'
import { App as AntApp, Button, DatePicker, Descriptions, Drawer, Form, Input, InputNumber, Popconfirm, Select, Space, Table, Timeline } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import dayjs, { type Dayjs } from 'dayjs'
import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { FilterBar } from '../components/FilterBar'
import { PageHeader } from '../components/PageHeader'
import { StatusTag } from '../components/StatusTag'
import { useAppStore } from '../store/AppStore'
import type { InboundOrder, InboundStatus, OrderLine } from '../types'
import { includesText, nowText, orderNo, uid } from '../utils/business'

interface InboundFormValues { supplier: string; expectedAt: Dayjs; lines: OrderLine[]; remark: string }

export function InboundPage() {
  const { message } = AntApp.useApp()
  const { inboundOrders, setInboundOrders, products } = useAppStore()
  const navigate = useNavigate()
  const [keyword, setKeyword] = useState('')
  const [status, setStatus] = useState<string>()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form] = Form.useForm<InboundFormValues>()

  const filtered = useMemo(() => inboundOrders.filter((item) => (!keyword || [item.orderNo, item.supplier].some((value) => includesText(value, keyword))) && (!status || item.status === status)), [inboundOrders, keyword, status])
  const updateStatus = (record: InboundOrder, next: InboundStatus, action: string) => {
    setInboundOrders((items) => items.map((item) => item.id === record.id ? { ...item, status: next, logs: [...item.logs, { time: nowText(), operator: '王主管', action }] } : item))
    message.success(`${record.orderNo} 已${action}`)
  }
  const save = async () => {
    const values = await form.validateFields()
    setSaving(true)
    window.setTimeout(() => {
      const quantity = values.lines.reduce((sum, line) => sum + Number(line.quantity || 0), 0)
      const record: InboundOrder = { id: uid('in'), orderNo: orderNo('RK'), supplier: values.supplier, expectedAt: values.expectedAt.format('YYYY-MM-DD HH:mm'), status: '草稿', quantity, lines: values.lines, remark: values.remark ?? '', createdAt: nowText(), logs: [{ time: nowText(), operator: '王主管', action: '创建草稿' }] }
      setInboundOrders((items) => [record, ...items])
      setSaving(false); setDrawerOpen(false); form.resetFields(); message.success('入库单创建成功')
    }, 450)
  }
  const openCreate = () => { form.resetFields(); form.setFieldsValue({ expectedAt: dayjs().add(1, 'day').hour(9).minute(0), lines: [{ productCode: '', productName: '', quantity: 1, unit: '袋' }], remark: '' }); setDrawerOpen(true) }

  const columns: ColumnsType<InboundOrder> = [
    { title: '入库单号', dataIndex: 'orderNo', width: 155 },
    { title: '供应商', dataIndex: 'supplier', width: 210, ellipsis: true },
    { title: '预计到货时间', dataIndex: 'expectedAt', width: 150 },
    { title: '商品明细', dataIndex: 'lines', width: 180, ellipsis: true, render: (lines: OrderLine[]) => lines.map((line) => line.productName).join('、') },
    { title: '计划数量', dataIndex: 'quantity', width: 95, align: 'right' },
    { title: '状态', dataIndex: 'status', width: 90, render: (value: string) => <StatusTag status={value} /> },
    { title: '创建时间', dataIndex: 'createdAt', width: 145 },
    { title: '操作', fixed: 'right', width: 270, render: (_: unknown, record) => <Space size={2} className="operation-cell">
      <Button type="link" icon={<EyeOutlined />} onClick={() => navigate(`/inbound/${record.id}`)}>详情</Button>
      {record.status === '草稿' ? <Button type="link" onClick={() => updateStatus(record, '待收货', '提交收货')}>提交</Button> : null}
      {record.status === '待收货' ? <Popconfirm title="确认已完成到货验收？" description="确认后进入待上架状态。" onConfirm={() => updateStatus(record, '待上架', '确认收货')}><Button type="link">确认收货</Button></Popconfirm> : null}
      {record.status === '待上架' ? <Popconfirm title="确认商品已经上架？" description="确认后入库单将完成。" onConfirm={() => updateStatus(record, '已完成', '确认上架')}><Button type="link">确认上架</Button></Popconfirm> : null}
      {!['已完成', '已取消'].includes(record.status) ? <Popconfirm title="确认取消该入库单？" description="取消后不可继续收货或上架。" onConfirm={() => updateStatus(record, '已取消', '取消入库单')}><Button type="link" danger>取消</Button></Popconfirm> : null}
    </Space> },
  ]

  return (
    <>
      <PageHeader title="入库管理" description="供应商到货、收货验收与上架作业" breadcrumb={['入库管理']} action={<Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>创建入库单</Button>} />
      <FilterBar><Input allowClear prefix={<SearchOutlined />} placeholder="入库单号或供应商" value={keyword} onChange={(e) => setKeyword(e.target.value)} style={{ width: 280 }} /><Select allowClear placeholder="单据状态" value={status} onChange={setStatus} style={{ width: 140 }} options={['草稿', '待收货', '待上架', '已完成', '已取消'].map((value) => ({ label: value, value }))} /><Button onClick={() => { setKeyword(''); setStatus(undefined) }}>重置</Button><span style={{ marginLeft: 'auto', color: '#7b8784', fontSize: 12 }}>当前 {filtered.length} 张单据</span></FilterBar>
      <div className="table-panel"><Table rowKey="id" columns={columns} dataSource={filtered} scroll={{ x: 1330 }} pagination={{ pageSize: 8, showTotal: (total) => `共 ${total} 条` }} locale={{ emptyText: '暂无符合条件的入库单' }} /></div>
      <Drawer title="创建入库单" size={560} open={drawerOpen} onClose={() => setDrawerOpen(false)} footer={<div className="drawer-footer"><Button onClick={() => setDrawerOpen(false)}>取消</Button><Button type="primary" loading={saving} onClick={save}>保存草稿</Button></div>}>
        <Form form={form} layout="vertical" requiredMark="optional">
          <Form.Item label="供应商" name="supplier" rules={[{ required: true, message: '请输入供应商' }]}><Input placeholder="请输入供应商全称" /></Form.Item>
          <Form.Item label="预计到货时间" name="expectedAt" rules={[{ required: true, message: '请选择预计到货时间' }]}><DatePicker showTime style={{ width: '100%' }} /></Form.Item>
          <div className="panel-title" style={{ padding: 0, borderBottom: 0, minHeight: 40 }}><span>商品明细</span></div>
          <Form.List name="lines">{(fields, { add, remove }) => <>{fields.map((field) => <Space key={field.key} align="baseline" style={{ display: 'flex', marginBottom: 8 }}>
            <Form.Item name={[field.name, 'productCode']} rules={[{ required: true, message: '请选择商品' }]} style={{ width: 260 }}><Select placeholder="选择商品" showSearch optionFilterProp="label" options={products.filter((item) => item.status === '启用').map((item) => ({ label: `${item.code} ${item.name}`, value: item.code }))} onChange={(code) => { const product = products.find((item) => item.code === code); form.setFieldValue(['lines', field.name, 'productName'], product?.name); form.setFieldValue(['lines', field.name, 'unit'], product?.unit) }} /></Form.Item>
            <Form.Item name={[field.name, 'quantity']} rules={[{ required: true, message: '请输入数量' }]}><InputNumber min={1} placeholder="数量" style={{ width: 100 }} /></Form.Item>
            <Form.Item name={[field.name, 'unit']} hidden><Input /></Form.Item><Form.Item name={[field.name, 'productName']} hidden><Input /></Form.Item>
            {fields.length > 1 ? <Button type="link" danger onClick={() => remove(field.name)}>删除</Button> : null}
          </Space>)}<Button type="dashed" block onClick={() => add({ quantity: 1, unit: '袋' })}>添加商品明细</Button></>}</Form.List>
          <Form.Item label="备注" name="remark" style={{ marginTop: 18 }}><Input.TextArea rows={3} maxLength={200} showCount placeholder="收货、检验或码垛要求" /></Form.Item>
        </Form>
      </Drawer>
    </>
  )
}

export function InboundDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { inboundOrders } = useAppStore()
  const order = inboundOrders.find((item) => item.id === id)
  if (!order) return <><PageHeader title="入库单不存在" /><Button onClick={() => navigate('/inbound')}>返回列表</Button></>
  return <><PageHeader title={order.orderNo} description="入库单详情" breadcrumb={['入库管理', order.orderNo]} action={<Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/inbound')}>返回列表</Button>} /><div className="detail-header"><Space size={16}><StatusTag status={order.status} /><strong>{order.supplier}</strong><span style={{ color: '#74817d' }}>预计到货 {order.expectedAt}</span></Space></div><div className="detail-grid"><div><section className="detail-section"><h3>基本信息</h3><Descriptions column={2} items={[{ key: '1', label: '入库单号', children: order.orderNo }, { key: '2', label: '供应商', children: order.supplier }, { key: '3', label: '预计到货', children: order.expectedAt }, { key: '4', label: '计划数量', children: order.quantity }, { key: '5', label: '创建时间', children: order.createdAt }, { key: '6', label: '备注', children: order.remark || '无' }]} /></section><section className="detail-section" style={{ marginTop: 12 }}><h3>商品明细</h3><Table size="small" pagination={false} rowKey="productCode" dataSource={order.lines} columns={[{ title: '商品编码', dataIndex: 'productCode' }, { title: '商品名称', dataIndex: 'productName' }, { title: '数量', dataIndex: 'quantity', align: 'right' }, { title: '单位', dataIndex: 'unit' }]} /></section></div><section className="detail-section"><h3>操作记录</h3><Timeline items={[...order.logs].reverse().map((log) => ({ color: 'green', children: <div><strong>{log.action}</strong><div style={{ color: '#788581', fontSize: 12, marginTop: 4 }}>{log.time} · {log.operator}</div>{log.remark ? <div style={{ marginTop: 5 }}>{log.remark}</div> : null}</div> }))} /></section></div></>
}
