import { AuditOutlined, PlusOutlined } from '@ant-design/icons'
import { Alert, App as AntApp, Button, DatePicker, Form, Input, InputNumber, Modal, Popconfirm, Select, Space, Table, Tag } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import dayjs, { type Dayjs } from 'dayjs'
import { useState } from 'react'
import { FilterBar } from '../components/FilterBar'
import { PageHeader } from '../components/PageHeader'
import { StatusTag } from '../components/StatusTag'
import { useAppStore } from '../store/AppStore'
import type { StocktakeTask } from '../types'
import { orderNo, uid } from '../utils/business'

interface CreateValues { scope: string; assignee: string; bookQty: number; deadline: Dayjs }
interface CountValues { actualQty: number; reason: string }

export function StocktakePage() {
  const { message } = AntApp.useApp()
  const { stocktakes, setStocktakes } = useAppStore()
  const [status, setStatus] = useState<string>()
  const [createOpen, setCreateOpen] = useState(false)
  const [counting, setCounting] = useState<StocktakeTask | null>(null)
  const [createForm] = Form.useForm<CreateValues>()
  const [countForm] = Form.useForm<CountValues>()
  const filtered = status ? stocktakes.filter((item) => item.status === status) : stocktakes
  const openCreate = () => { createForm.setFieldsValue({ scope: '原料A区', assignee: '陈盘点', bookQty: 0, deadline: dayjs().add(1, 'day').hour(18).minute(0) }); setCreateOpen(true) }
  const create = async () => { const values = await createForm.validateFields(); setStocktakes((items) => [{ id: uid('stocktake'), taskNo: orderNo('PD'), scope: values.scope, assignee: values.assignee, status: '待盘点', bookQty: values.bookQty, deadline: values.deadline.format('YYYY-MM-DD HH:mm') }, ...items]); setCreateOpen(false); message.success('盘点任务创建成功') }
  const openCount = (record: StocktakeTask) => { setCounting(record); countForm.setFieldsValue({ actualQty: record.actualQty ?? record.bookQty, reason: record.reason ?? '' }); if (record.status === '待盘点') setStocktakes((items) => items.map((item) => item.id === record.id ? { ...item, status: '盘点中' } : item)) }
  const submitCount = async () => { if (!counting) return; const values = await countForm.validateFields(); const difference = values.actualQty - counting.bookQty; if (difference !== 0 && !values.reason?.trim()) { countForm.setFields([{ name: 'reason', errors: ['存在盘点差异时必须填写原因'] }]); message.error('提交失败：请填写差异原因'); return } setStocktakes((items) => items.map((item) => item.id === counting.id ? { ...item, actualQty: values.actualQty, difference, reason: values.reason || '无差异', status: '待审核' } : item)); setCounting(null); message.success('盘点结果已提交审核') }
  const approve = (record: StocktakeTask) => { setStocktakes((items) => items.map((item) => item.id === record.id ? { ...item, status: '已完成' } : item)); message.success('盘点结果审核完成') }
  const columns: ColumnsType<StocktakeTask> = [
    { title: '任务单号', dataIndex: 'taskNo', width: 160 }, { title: '盘点范围', dataIndex: 'scope', width: 130 }, { title: '负责人', dataIndex: 'assignee', width: 100 }, { title: '截止时间', dataIndex: 'deadline', width: 150 },
    { title: '账面数量', dataIndex: 'bookQty', width: 100, align: 'right' }, { title: '实盘数量', dataIndex: 'actualQty', width: 100, align: 'right', render: (value?: number) => value ?? '-' },
    { title: '差异数量', dataIndex: 'difference', width: 100, align: 'right', render: (value?: number) => value === undefined ? '-' : <Tag color={value === 0 ? 'success' : 'error'}>{value > 0 ? `+${value}` : value}</Tag> },
    { title: '差异原因', dataIndex: 'reason', ellipsis: true }, { title: '状态', dataIndex: 'status', width: 90, render: (value: string) => <StatusTag status={value} /> },
    { title: '操作', fixed: 'right', width: 180, render: (_: unknown, record) => <Space size={2} className="operation-cell">{['待盘点', '盘点中'].includes(record.status) ? <Button type="link" onClick={() => openCount(record)}>录入实盘</Button> : null}{record.status === '待审核' ? <Popconfirm title="确认审核通过？" description="审核后盘点任务完成，差异视为确认。" onConfirm={() => approve(record)}><Button type="link" icon={<AuditOutlined />}>审核</Button></Popconfirm> : null}{record.status === '已完成' ? <Button type="link" onClick={() => openCount(record)}>查看结果</Button> : null}</Space> },
  ]
  return <>
    <PageHeader title="盘点管理" description="按库区创建任务、录入实盘并审核差异" breadcrumb={['盘点管理']} action={<Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>创建盘点任务</Button>} />
    <Alert style={{ marginBottom: 12 }} type="info" showIcon title="盘点差异不为 0 时必须填写差异原因，审核完成后视为盘点结果确认。" />
    <FilterBar><Select allowClear placeholder="任务状态" value={status} onChange={setStatus} style={{ width: 150 }} options={['待盘点', '盘点中', '待审核', '已完成'].map((value) => ({ label: value, value }))} /><Button onClick={() => setStatus(undefined)}>重置</Button></FilterBar>
    <div className="table-panel"><Table rowKey="id" columns={columns} dataSource={filtered} scroll={{ x: 1240 }} pagination={{ pageSize: 8, showTotal: (total) => `共 ${total} 条` }} /></div>
    <Modal title="创建盘点任务" open={createOpen} onCancel={() => setCreateOpen(false)} onOk={create} okText="创建任务"><Form form={createForm} layout="vertical"><Form.Item label="盘点范围" name="scope" rules={[{ required: true, message: '请选择盘点范围' }]}><Select options={['原料A区', '成品B区', '副产C区', '原粮D区', '异常品区'].map((value) => ({ label: value, value }))} /></Form.Item><Form.Item label="盘点负责人" name="assignee" rules={[{ required: true, message: '请选择负责人' }]}><Select options={['陈盘点', '孙盘点', '王主管'].map((value) => ({ label: value, value }))} /></Form.Item><Form.Item label="账面数量" name="bookQty" rules={[{ required: true, message: '请输入账面数量' }]}><InputNumber min={0} style={{ width: '100%' }} /></Form.Item><Form.Item label="截止时间" name="deadline" rules={[{ required: true, message: '请选择截止时间' }]}><DatePicker showTime style={{ width: '100%' }} /></Form.Item></Form></Modal>
    <Modal title={counting?.status === '已完成' ? '查看盘点结果' : '录入实盘数量'} open={Boolean(counting)} onCancel={() => setCounting(null)} onOk={counting?.status === '已完成' ? () => setCounting(null) : submitCount} okText={counting?.status === '已完成' ? '关闭' : '提交审核'} cancelButtonProps={{ style: { display: counting?.status === '已完成' ? 'none' : undefined } }}><Form form={countForm} layout="vertical"><Form.Item label="账面数量"><Input value={counting?.bookQty} disabled /></Form.Item><Form.Item label="实盘数量" name="actualQty" rules={[{ required: true, message: '请输入实盘数量' }]}><InputNumber min={0} style={{ width: '100%' }} disabled={counting?.status === '已完成'} /></Form.Item><Form.Item label="差异原因" name="reason"><Input.TextArea rows={3} placeholder="无差异可不填写；有差异时必须说明" disabled={counting?.status === '已完成'} /></Form.Item></Form></Modal>
  </>
}
