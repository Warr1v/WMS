import { EyeOutlined, HistoryOutlined, ReloadOutlined, SearchOutlined } from '@ant-design/icons'
import { Alert, App as AntApp, Button, Descriptions, Drawer, Input, Modal, Select, Space, Table, Tag } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { useMemo, useState } from 'react'
import { FilterBar } from '../components/FilterBar'
import { PageHeader } from '../components/PageHeader'
import { StatusTag } from '../components/StatusTag'
import { useAppStore } from '../store/AppStore'
import type { InventoryItem } from '../types'
import { includesText } from '../utils/business'

export function InventoryPage() {
  const { message } = AntApp.useApp()
  const { inventory } = useAppStore()
  const [keyword, setKeyword] = useState('')
  const [location, setLocation] = useState('')
  const [batch, setBatch] = useState('')
  const [status, setStatus] = useState<string>()
  const [viewing, setViewing] = useState<InventoryItem | null>(null)
  const [flowing, setFlowing] = useState<InventoryItem | null>(null)
  const [loading, setLoading] = useState(false)

  const filtered = useMemo(() => inventory.filter((item) => (!keyword || [item.productCode, item.productName].some((value) => includesText(value, keyword))) && (!location || includesText(item.location, location)) && (!batch || includesText(item.batch, batch)) && (!status || item.status === status)), [inventory, keyword, location, batch, status])
  const totalAvailable = inventory.reduce((sum, item) => sum + item.available, 0)
  const totalLocked = inventory.reduce((sum, item) => sum + item.locked, 0)

  const reload = () => {
    setLoading(true)
    window.setTimeout(() => { setLoading(false); message.success('库存数据已刷新') }, 500)
  }

  const columns: ColumnsType<InventoryItem> = [
    { title: '商品编码', dataIndex: 'productCode', width: 120 },
    { title: '商品名称', dataIndex: 'productName', width: 150 },
    { title: '仓库', dataIndex: 'warehouse', width: 150 },
    { title: '库区', dataIndex: 'zone', width: 100 },
    { title: '库位', dataIndex: 'location', width: 110 },
    { title: '批次', dataIndex: 'batch', width: 125 },
    { title: '可用库存', dataIndex: 'available', width: 100, align: 'right', sorter: (a, b) => a.available - b.available, render: (value: number, record) => <strong style={{ color: record.status === '低库存' ? '#b45309' : record.status === '异常' ? '#c2413b' : '#26332f' }}>{value.toLocaleString()}</strong> },
    { title: '锁定库存', dataIndex: 'locked', width: 95, align: 'right' },
    { title: '状态', dataIndex: 'status', width: 88, render: (value: string) => <StatusTag status={value} /> },
    { title: '更新时间', dataIndex: 'updatedAt', width: 145 },
    { title: '操作', fixed: 'right', width: 170, render: (_: unknown, record) => <Space size={2} className="operation-cell"><Button type="link" icon={<EyeOutlined />} onClick={() => setViewing(record)}>明细</Button><Button type="link" icon={<HistoryOutlined />} onClick={() => setFlowing(record)}>流水</Button></Space> },
  ]

  return (
    <>
      <PageHeader title="库存管理" description={`可用 ${totalAvailable.toLocaleString()}，锁定 ${totalLocked.toLocaleString()}`} breadcrumb={['库存管理']} action={<Button icon={<ReloadOutlined />} loading={loading} onClick={reload}>刷新库存</Button>} />
      {inventory.some((item) => item.status !== '正常') ? <Alert style={{ marginBottom: 12 }} type="warning" showIcon title={`当前有 ${inventory.filter((item) => item.status !== '正常').length} 项库存需要关注`} description="低库存不会阻止出库单创建，但库存分配可能失败；异常库存已禁止分配。" /> : null}
      <FilterBar>
        <Input allowClear prefix={<SearchOutlined />} placeholder="商品编码或名称" value={keyword} onChange={(e) => setKeyword(e.target.value)} style={{ width: 230 }} />
        <Input allowClear placeholder="库位编码" value={location} onChange={(e) => setLocation(e.target.value)} style={{ width: 150 }} />
        <Input allowClear placeholder="批次号" value={batch} onChange={(e) => setBatch(e.target.value)} style={{ width: 160 }} />
        <Select allowClear placeholder="库存状态" value={status} onChange={setStatus} style={{ width: 130 }} options={['正常', '低库存', '异常'].map((value) => ({ label: value, value }))} />
        <Button onClick={() => { setKeyword(''); setLocation(''); setBatch(''); setStatus(undefined) }}>重置</Button>
      </FilterBar>
      <div className="table-panel"><Table loading={loading} rowKey="id" columns={columns} dataSource={filtered} rowClassName={(record) => record.status === '异常' ? 'inventory-abnormal-row' : ''} scroll={{ x: 1330 }} pagination={{ pageSize: 8, showSizeChanger: true, showTotal: (total) => `共 ${total} 条` }} locale={{ emptyText: '暂无符合条件的库存记录' }} /></div>
      <Drawer title="库存明细" size={470} open={Boolean(viewing)} onClose={() => setViewing(null)}>
        {viewing ? <><Descriptions column={1} bordered size="small" items={[
          { key: '1', label: '商品', children: `${viewing.productCode} ${viewing.productName}` }, { key: '2', label: '仓库/库区', children: `${viewing.warehouse} / ${viewing.zone}` },
          { key: '3', label: '库位', children: viewing.location }, { key: '4', label: '批次', children: viewing.batch },
          { key: '5', label: '可用库存', children: `${viewing.available.toLocaleString()} 件` }, { key: '6', label: '锁定库存', children: `${viewing.locked.toLocaleString()} 件` },
          { key: '7', label: '安全库存', children: `${viewing.minStock.toLocaleString()} 件` }, { key: '8', label: '库存状态', children: <StatusTag status={viewing.status} /> },
        ]} /><Alert style={{ marginTop: 16 }} type={viewing.status === '正常' ? 'success' : viewing.status === '低库存' ? 'warning' : 'error'} showIcon title={viewing.status === '正常' ? '库存状态正常' : viewing.status === '低库存' ? '可用库存低于安全库存' : '该批次库存数据异常，禁止分配'} /></> : null}
      </Drawer>
      <Modal title={`库存流水 · ${flowing?.batch ?? ''}`} open={Boolean(flowing)} onCancel={() => setFlowing(null)} width={760} footer={<Button type="primary" onClick={() => setFlowing(null)}>关闭</Button>}>
        <Table size="small" pagination={false} rowKey="id" dataSource={flowing ? [
          { id: 'f1', time: '2026-07-28 10:18', type: '出库锁定', order: 'CK20260728001', change: -120, balance: flowing.available + flowing.locked, operator: '系统' },
          { id: 'f2', time: '2026-07-27 13:40', type: '入库上架', order: 'RK20260727006', change: 480, balance: flowing.available + flowing.locked + 120, operator: '赵上架' },
          { id: 'f3', time: '2026-07-26 17:12', type: '盘点调整', order: 'PD20260726004', change: -2, balance: flowing.available + flowing.locked - 360, operator: '王主管' },
        ] : []} columns={[
          { title: '时间', dataIndex: 'time', width: 145 }, { title: '业务类型', dataIndex: 'type', width: 100 }, { title: '关联单号', dataIndex: 'order', width: 145 },
          { title: '变动数量', dataIndex: 'change', width: 100, render: (value: number) => <Tag color={value > 0 ? 'success' : 'warning'}>{value > 0 ? `+${value}` : value}</Tag> }, { title: '结存', dataIndex: 'balance', width: 90 }, { title: '操作人', dataIndex: 'operator' },
        ]} />
      </Modal>
    </>
  )
}
