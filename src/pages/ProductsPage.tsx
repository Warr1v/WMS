import { DownloadOutlined, EyeOutlined, PlusOutlined, SearchOutlined } from '@ant-design/icons'
import { App as AntApp, Button, Descriptions, Drawer, Form, Input, Modal, Popconfirm, Select, Space, Switch, Table } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { useMemo, useState } from 'react'
import { FilterBar } from '../components/FilterBar'
import { PageHeader } from '../components/PageHeader'
import { StatusTag } from '../components/StatusTag'
import { useAppStore } from '../store/AppStore'
import type { Product } from '../types'
import { includesText, nowText, uid } from '../utils/business'

type ProductForm = Omit<Product, 'id' | 'updatedAt' | 'status'> & { enabled: boolean }

export function ProductsPage() {
  const { message } = AntApp.useApp()
  const { products, setProducts } = useAppStore()
  const [keyword, setKeyword] = useState('')
  const [category, setCategory] = useState<string>()
  const [status, setStatus] = useState<string>()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)
  const [viewing, setViewing] = useState<Product | null>(null)
  const [saving, setSaving] = useState(false)
  const [form] = Form.useForm<ProductForm>()

  const filtered = useMemo(() => products.filter((item) => {
    const matchesKeyword = !keyword || [item.code, item.name, item.barcode].some((value) => includesText(value, keyword))
    return matchesKeyword && (!category || item.category === category) && (!status || item.status === status)
  }), [products, keyword, category, status])

  const openCreate = () => {
    setEditing(null)
    form.resetFields()
    form.setFieldsValue({ unit: '袋', enabled: true } as ProductForm)
    setDrawerOpen(true)
  }
  const openEdit = (record: Product) => {
    setEditing(record)
    form.setFieldsValue({ code: record.code, name: record.name, category: record.category, spec: record.spec, unit: record.unit, barcode: record.barcode, enabled: record.status === '启用' })
    setDrawerOpen(true)
  }
  const save = async () => {
    const values = await form.validateFields()
    if (products.some((item) => item.code === values.code && item.id !== editing?.id)) {
      form.setFields([{ name: 'code', errors: ['商品编码已存在'] }])
      message.error('保存失败：商品编码已存在')
      return
    }
    setSaving(true)
    window.setTimeout(() => {
      const next: Product = { ...values, id: editing?.id ?? uid('product'), status: values.enabled ? '启用' : '停用', updatedAt: nowText() }
      setProducts((items) => editing ? items.map((item) => item.id === editing.id ? next : item) : [next, ...items])
      setSaving(false)
      setDrawerOpen(false)
      message.success(editing ? '商品信息已更新' : '商品创建成功')
    }, 450)
  }
  const toggleStatus = (record: Product) => {
    const nextStatus = record.status === '启用' ? '停用' : '启用'
    setProducts((items) => items.map((item) => item.id === record.id ? { ...item, status: nextStatus, updatedAt: nowText() } : item))
    message.success(`商品已${nextStatus}`)
  }

  const columns: ColumnsType<Product> = [
    { title: '商品编码', dataIndex: 'code', width: 125, sorter: (a, b) => a.code.localeCompare(b.code) },
    { title: '商品名称', dataIndex: 'name', width: 155 },
    { title: '分类', dataIndex: 'category', width: 120 },
    { title: '规格', dataIndex: 'spec', width: 120 },
    { title: '单位', dataIndex: 'unit', width: 70 },
    { title: '条码', dataIndex: 'barcode', width: 150 },
    { title: '状态', dataIndex: 'status', width: 82, render: (value: string) => <StatusTag status={value} /> },
    { title: '更新时间', dataIndex: 'updatedAt', width: 145 },
    { title: '操作', key: 'operation', fixed: 'right', width: 180, render: (_: unknown, record) => <Space size={2} className="operation-cell"><Button type="link" icon={<EyeOutlined />} onClick={() => setViewing(record)}>查看</Button><Button type="link" onClick={() => openEdit(record)}>编辑</Button><Popconfirm title={`确认${record.status === '启用' ? '停用' : '启用'}该商品？`} description="状态变更会立即反映在模拟数据中。" onConfirm={() => toggleStatus(record)}><Button type="link" danger={record.status === '启用'}>{record.status === '启用' ? '停用' : '启用'}</Button></Popconfirm></Space> },
  ]

  return (
    <>
      <PageHeader title="商品管理" description={`共 ${products.length} 个商品档案`} breadcrumb={['基础资料', '商品管理']} action={<><Button icon={<DownloadOutlined />} onClick={() => message.success('已生成模拟导出任务')}>导出</Button><Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>新增商品</Button></>} />
      <FilterBar>
        <Input allowClear prefix={<SearchOutlined />} placeholder="商品编码、名称或条码" value={keyword} onChange={(e) => setKeyword(e.target.value)} style={{ width: 260 }} />
        <Select allowClear placeholder="商品分类" value={category} onChange={setCategory} style={{ width: 150 }} options={[...new Set(products.map((item) => item.category))].map((value) => ({ label: value, value }))} />
        <Select allowClear placeholder="状态" value={status} onChange={setStatus} style={{ width: 120 }} options={['启用', '停用'].map((value) => ({ label: value, value }))} />
        <Button onClick={() => { setKeyword(''); setCategory(undefined); setStatus(undefined) }}>重置</Button>
        <span style={{ marginLeft: 'auto', color: '#7b8784', fontSize: 12 }}>筛选结果 {filtered.length} 条</span>
      </FilterBar>
      <div className="table-panel"><Table rowKey="id" columns={columns} dataSource={filtered} scroll={{ x: 1250 }} pagination={{ pageSize: 8, showSizeChanger: true, showTotal: (total) => `共 ${total} 条` }} locale={{ emptyText: '暂无符合条件的商品' }} /></div>
      <Drawer title={editing ? '编辑商品' : '新增商品'} size={460} open={drawerOpen} destroyOnHidden onClose={() => setDrawerOpen(false)} footer={<div className="drawer-footer"><Button onClick={() => setDrawerOpen(false)}>取消</Button><Button type="primary" loading={saving} onClick={save}>保存</Button></div>}>
        <Form form={form} layout="vertical" requiredMark="optional">
          <Form.Item label="商品编码" name="code" rules={[{ required: true, message: '请输入商品编码' }, { pattern: /^[A-Z0-9-]+$/, message: '仅支持大写字母、数字和短横线' }]}><Input placeholder="例如 SKU-1008" disabled={Boolean(editing)} /></Form.Item>
          <Form.Item label="商品名称" name="name" rules={[{ required: true, message: '请输入商品名称' }]}><Input placeholder="请输入粮食或加工品名称" /></Form.Item>
          <Form.Item label="商品分类" name="category" rules={[{ required: true, message: '请选择商品分类' }]}><Select placeholder="请选择" options={['原粮', '饲料原料', '粮食加工品', '面粉', '副产品'].map((value) => ({ label: value, value }))} /></Form.Item>
          <Form.Item label="规格" name="spec" rules={[{ required: true, message: '请输入规格' }]}><Input placeholder="例如 25kg/袋" /></Form.Item>
          <Form.Item label="单位" name="unit" rules={[{ required: true, message: '请选择单位' }]}><Select options={['袋', '托', '吨', '箱'].map((value) => ({ label: value, value }))} /></Form.Item>
          <Form.Item label="条码" name="barcode" rules={[{ required: true, message: '请输入条码' }, { pattern: /^\d{13}$/, message: '请输入 13 位数字条码' }]}><Input placeholder="13 位商品条码" maxLength={13} /></Form.Item>
          <Form.Item label="启用状态" name="enabled" valuePropName="checked"><Switch checkedChildren="启用" unCheckedChildren="停用" /></Form.Item>
        </Form>
      </Drawer>
      <Modal title="商品详情" open={Boolean(viewing)} onCancel={() => setViewing(null)} footer={<Button type="primary" onClick={() => setViewing(null)}>关闭</Button>}>
        {viewing ? <Descriptions column={1} bordered size="small" items={[
          { key: '1', label: '商品编码', children: viewing.code }, { key: '2', label: '商品名称', children: viewing.name },
          { key: '3', label: '分类/规格', children: `${viewing.category} / ${viewing.spec}` }, { key: '4', label: '单位', children: viewing.unit },
          { key: '5', label: '条码', children: viewing.barcode }, { key: '6', label: '状态', children: <StatusTag status={viewing.status} /> },
          { key: '7', label: '更新时间', children: viewing.updatedAt },
        ]} /> : null}
      </Modal>
    </>
  )
}
