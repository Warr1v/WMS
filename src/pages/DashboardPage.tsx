import { AlertOutlined, CheckCircleOutlined, DatabaseOutlined, InboxOutlined, ReloadOutlined, ScanOutlined, SwapOutlined } from '@ant-design/icons'
import { App as AntApp, Button, DatePicker, Space, Table, Tag, Tooltip } from 'antd'
import ReactECharts from 'echarts-for-react'
import { activitySeed } from '../data/mock'
import { PageHeader } from '../components/PageHeader'
import { useAppStore } from '../store/AppStore'

const trendOption = {
  animation: false,
  tooltip: { trigger: 'axis' },
  grid: { left: 48, right: 22, top: 42, bottom: 34 },
  legend: { top: 8, right: 8, itemWidth: 12, itemHeight: 8, textStyle: { color: '#65736f', fontSize: 12 } },
  xAxis: { type: 'category', data: ['07-22', '07-23', '07-24', '07-25', '07-26', '07-27', '07-28'], boundaryGap: false, axisLine: { lineStyle: { color: '#dfe5e3' } }, axisLabel: { color: '#788581' } },
  yAxis: { type: 'value', name: '托', nameTextStyle: { color: '#89938f' }, splitLine: { lineStyle: { color: '#edf0ef' } }, axisLabel: { color: '#788581' } },
  series: [
    { name: '库存总量', type: 'line', smooth: true, symbolSize: 6, data: [2860, 2920, 2885, 3050, 3120, 3190, 3234], lineStyle: { width: 2, color: '#0b6655' }, itemStyle: { color: '#0b6655' }, areaStyle: { color: 'rgba(11,102,85,.08)' } },
    { name: '锁定库存', type: 'line', smooth: true, symbolSize: 5, data: [210, 180, 260, 240, 310, 350, 386], lineStyle: { width: 2, color: '#d97706' }, itemStyle: { color: '#d97706' } },
  ],
}

const flowOption = {
  animation: false,
  tooltip: { trigger: 'axis' },
  grid: { left: 44, right: 18, top: 34, bottom: 34 },
  legend: { top: 4, right: 8, itemWidth: 12, itemHeight: 8, textStyle: { color: '#65736f', fontSize: 12 } },
  xAxis: { type: 'category', data: ['07-22', '07-23', '07-24', '07-25', '07-26', '07-27', '07-28'], axisLine: { lineStyle: { color: '#dfe5e3' } }, axisLabel: { color: '#788581' } },
  yAxis: { type: 'value', splitLine: { lineStyle: { color: '#edf0ef' } }, axisLabel: { color: '#788581' } },
  series: [
    { name: '入库', type: 'bar', barWidth: 12, data: [8, 12, 9, 15, 11, 18, 12], itemStyle: { color: '#0b6655', borderRadius: [2, 2, 0, 0] } },
    { name: '出库', type: 'bar', barWidth: 12, data: [6, 10, 13, 9, 14, 16, 9], itemStyle: { color: '#e1a12b', borderRadius: [2, 2, 0, 0] } },
  ],
}

export function DashboardPage() {
  const { message } = AntApp.useApp()
  const { inventory, inboundOrders, outboundOrders } = useAppStore()
  const totalStock = inventory.reduce((sum, item) => sum + item.available + item.locked, 0)
  const warnings = inventory.filter((item) => item.status !== '正常').length
  const tasks = [
    { label: '待收货', sub: '需要完成到货验收', count: inboundOrders.filter((item) => item.status === '待收货').length, icon: <InboxOutlined /> },
    { label: '待上架', sub: '已收货等待分配库位', count: inboundOrders.filter((item) => item.status === '待上架').length, icon: <DatabaseOutlined /> },
    { label: '待拣货', sub: '已分配库存的出库任务', count: outboundOrders.filter((item) => item.status === '待拣货').length, icon: <ScanOutlined /> },
    { label: '待复核', sub: '拣货完成等待复核', count: outboundOrders.filter((item) => item.status === '待复核').length, icon: <CheckCircleOutlined /> },
  ]
  const metrics = [
    { title: '今日入库单数', value: inboundOrders.filter((item) => item.createdAt.startsWith('2026-07-28')).length, unit: '单', trend: '较昨日 +2', icon: <InboxOutlined /> },
    { title: '今日出库单数', value: outboundOrders.filter((item) => item.createdAt.startsWith('2026-07-28')).length, unit: '单', trend: '较昨日 +1', icon: <SwapOutlined /> },
    { title: '当前库存量', value: totalStock.toLocaleString(), unit: '件/托', trend: '可用库存 88%', icon: <DatabaseOutlined /> },
    { title: '库存预警数', value: warnings, unit: '项', trend: '需及时处理', icon: <AlertOutlined />, warning: true },
  ]

  return (
    <>
      <PageHeader title="工作台" description="今日仓储作业概览" action={<Space><DatePicker.RangePicker allowClear={false} /><Tooltip title="刷新数据"><Button icon={<ReloadOutlined />} onClick={() => message.success('工作台数据已刷新')} /></Tooltip></Space>} />
      <div className="metric-grid">
        {metrics.map((item) => <div className={`metric-card${item.warning ? ' warning' : ''}`} key={item.title}><div className="metric-card-top"><span>{item.title}</span><span className="metric-icon">{item.icon}</span></div><div className="metric-value">{item.value}<small>{item.unit}</small><span className="metric-trend">{item.trend}</span></div></div>)}
      </div>
      <div className="dashboard-grid">
        <section className="section-panel"><div className="panel-title"><span>库存趋势</span><span style={{ color: '#87928f', fontSize: 12, fontWeight: 400 }}>近 7 日</span></div><div className="chart-wrap"><ReactECharts option={trendOption} style={{ height: '100%' }} /></div></section>
        <section className="section-panel"><div className="panel-title"><span>待办任务</span><Button type="link" size="small">查看全部</Button></div><div className="task-list">{tasks.map((task) => <div className="task-row" key={task.label}><span className="task-icon">{task.icon}</span><div className="task-copy"><strong>{task.label}</strong><small>{task.sub}</small></div><span className="task-count">{task.count}</span></div>)}</div></section>
      </div>
      <div className="dashboard-bottom">
        <section className="section-panel"><div className="panel-title"><span>最近出入库动态</span><Button type="link" size="small">查看记录</Button></div><Table size="small" pagination={false} dataSource={activitySeed} columns={[
          { title: '时间', dataIndex: 'time', width: 70 },
          { title: '类型', dataIndex: 'type', width: 72, render: (value) => <Tag color={value === '预警' ? 'warning' : value === '入库' ? 'processing' : 'success'}>{value}</Tag> },
          { title: '单号/编码', dataIndex: 'orderNo', width: 145 },
          { title: '动态内容', dataIndex: 'content', ellipsis: true },
          { title: '操作人', dataIndex: 'operator', width: 90 },
        ]} /></section>
        <section className="section-panel"><div className="panel-title"><span>出入库统计</span><span style={{ color: '#87928f', fontSize: 12, fontWeight: 400 }}>单位：单</span></div><div className="chart-wrap"><ReactECharts option={flowOption} style={{ height: '100%' }} /></div></section>
      </div>
    </>
  )
}
