import type {
  InboundOrder,
  InventoryItem,
  LocationItem,
  OutboundOrder,
  Product,
  RoleItem,
  StocktakeTask,
  UserItem,
} from '../types'

export const productsSeed: Product[] = [
  { id: 'p1', code: 'SKU-1001', name: '一级大豆粕', category: '饲料原料', spec: '50kg/袋', unit: '袋', barcode: '6901001000018', status: '启用', updatedAt: '2026-07-28 09:20' },
  { id: 'p2', code: 'SKU-1002', name: '食用玉米淀粉', category: '粮食加工品', spec: '25kg/袋', unit: '袋', barcode: '6901001000025', status: '启用', updatedAt: '2026-07-28 08:43' },
  { id: 'p3', code: 'SKU-1003', name: '高筋小麦粉', category: '面粉', spec: '25kg/袋', unit: '袋', barcode: '6901001000032', status: '启用', updatedAt: '2026-07-27 16:15' },
  { id: 'p4', code: 'SKU-1004', name: '脱皮豆粕', category: '饲料原料', spec: '40kg/袋', unit: '袋', barcode: '6901001000049', status: '启用', updatedAt: '2026-07-27 14:28' },
  { id: 'p5', code: 'SKU-1005', name: '小麦麸皮', category: '副产品', spec: '30kg/袋', unit: '袋', barcode: '6901001000056', status: '启用', updatedAt: '2026-07-26 11:06' },
  { id: 'p6', code: 'SKU-1006', name: '精选黄玉米', category: '原粮', spec: '1000kg/托', unit: '托', barcode: '6901001000063', status: '启用', updatedAt: '2026-07-25 17:35' },
  { id: 'p7', code: 'SKU-1007', name: '次粉', category: '副产品', spec: '40kg/袋', unit: '袋', barcode: '6901001000070', status: '停用', updatedAt: '2026-07-24 10:12' },
]

export const inventorySeed: InventoryItem[] = [
  { id: 'i1', productCode: 'SKU-1001', productName: '一级大豆粕', warehouse: '青岛宝佳中心仓', zone: '原料A区', location: 'A01-02-03', batch: 'DJ25072801', available: 1260, locked: 120, minStock: 500, status: '正常', updatedAt: '2026-07-28 10:20' },
  { id: 'i2', productCode: 'SKU-1002', productName: '食用玉米淀粉', warehouse: '青岛宝佳中心仓', zone: '成品B区', location: 'B02-01-06', batch: 'DF25072603', available: 180, locked: 40, minStock: 300, status: '低库存', updatedAt: '2026-07-28 09:42' },
  { id: 'i3', productCode: 'SKU-1003', productName: '高筋小麦粉', warehouse: '青岛宝佳中心仓', zone: '成品B区', location: 'B01-03-02', batch: 'MF25072702', available: 860, locked: 160, minStock: 300, status: '正常', updatedAt: '2026-07-28 09:05' },
  { id: 'i4', productCode: 'SKU-1004', productName: '脱皮豆粕', warehouse: '青岛宝佳中心仓', zone: '原料A区', location: 'A03-02-01', batch: 'DP25072405', available: 0, locked: 60, minStock: 200, status: '异常', updatedAt: '2026-07-28 08:56' },
  { id: 'i5', productCode: 'SKU-1005', productName: '小麦麸皮', warehouse: '青岛宝佳中心仓', zone: '副产C区', location: 'C01-01-04', batch: 'FP25072301', available: 510, locked: 0, minStock: 150, status: '正常', updatedAt: '2026-07-27 17:21' },
  { id: 'i6', productCode: 'SKU-1006', productName: '精选黄玉米', warehouse: '青岛宝佳中心仓', zone: '原粮D区', location: 'D01-04-08', batch: 'YM25072108', available: 38, locked: 6, minStock: 20, status: '正常', updatedAt: '2026-07-27 15:08' },
]

export const inboundSeed: InboundOrder[] = [
  { id: 'in1', orderNo: 'RK20260728001', supplier: '青岛海润粮油有限公司', expectedAt: '2026-07-28 13:30', status: '待收货', quantity: 600, lines: [{ productCode: 'SKU-1001', productName: '一级大豆粕', quantity: 600, unit: '袋' }], remark: '到货后优先检验水分指标', createdAt: '2026-07-28 08:20', logs: [{ time: '2026-07-28 08:20', operator: '王主管', action: '创建入库单' }, { time: '2026-07-28 08:35', operator: '王主管', action: '提交收货', remark: '车辆鲁B·73K28' }] },
  { id: 'in2', orderNo: 'RK20260728002', supplier: '潍坊丰源淀粉有限公司', expectedAt: '2026-07-28 15:00', status: '待上架', quantity: 320, lines: [{ productCode: 'SKU-1002', productName: '食用玉米淀粉', quantity: 320, unit: '袋' }], remark: '码垛高度不超过1.6米', createdAt: '2026-07-28 09:12', logs: [{ time: '2026-07-28 09:12', operator: '李收货', action: '创建入库单' }, { time: '2026-07-28 10:02', operator: '李收货', action: '确认收货', remark: '实收320袋' }] },
  { id: 'in3', orderNo: 'RK20260727006', supplier: '山东鲁麦面业集团', expectedAt: '2026-07-27 11:00', status: '已完成', quantity: 480, lines: [{ productCode: 'SKU-1003', productName: '高筋小麦粉', quantity: 480, unit: '袋' }], remark: '', createdAt: '2026-07-27 08:10', logs: [{ time: '2026-07-27 08:10', operator: '王主管', action: '创建入库单' }, { time: '2026-07-27 11:25', operator: '李收货', action: '确认收货' }, { time: '2026-07-27 13:40', operator: '赵上架', action: '确认上架', remark: '上架至B01区' }] },
  { id: 'in4', orderNo: 'RK20260728003', supplier: '日照谷丰贸易有限公司', expectedAt: '2026-07-29 09:00', status: '草稿', quantity: 80, lines: [{ productCode: 'SKU-1006', productName: '精选黄玉米', quantity: 80, unit: '托' }], remark: '等待供应商确认车次', createdAt: '2026-07-28 10:05', logs: [{ time: '2026-07-28 10:05', operator: '王主管', action: '创建草稿' }] },
]

export const outboundSeed: OutboundOrder[] = [
  { id: 'out1', orderNo: 'CK20260728001', customer: '青岛益牧饲料有限公司', address: '青岛市即墨区蓝村街道工业园', status: '待拣货', quantity: 240, lines: [{ productCode: 'SKU-1001', productName: '一级大豆粕', quantity: 240, unit: '袋' }], remark: '下午四点前装车', createdAt: '2026-07-28 08:45', logs: [{ time: '2026-07-28 08:45', operator: '王主管', action: '创建出库单' }, { time: '2026-07-28 09:10', operator: '系统', action: '完成库存分配', remark: 'A01-02-03 锁定240袋' }] },
  { id: 'out2', orderNo: 'CK20260728002', customer: '烟台麦香食品有限公司', address: '烟台市福山区福新路88号', status: '待复核', quantity: 180, lines: [{ productCode: 'SKU-1003', productName: '高筋小麦粉', quantity: 180, unit: '袋' }], remark: '随货附检验报告', createdAt: '2026-07-28 09:15', logs: [{ time: '2026-07-28 09:15', operator: '王主管', action: '创建出库单' }, { time: '2026-07-28 09:22', operator: '系统', action: '完成库存分配' }, { time: '2026-07-28 10:18', operator: '张拣货', action: '确认拣货' }] },
  { id: 'out3', orderNo: 'CK20260727008', customer: '临沂丰禾粮贸有限公司', address: '临沂市兰山区临西十路仓储园', status: '已出库', quantity: 300, lines: [{ productCode: 'SKU-1002', productName: '食用玉米淀粉', quantity: 300, unit: '袋' }], remark: '', createdAt: '2026-07-27 10:30', logs: [{ time: '2026-07-27 10:30', operator: '王主管', action: '创建出库单' }, { time: '2026-07-27 15:45', operator: '刘复核', action: '确认出库', remark: '车牌鲁Q·1F928' }] },
  { id: 'out4', orderNo: 'CK20260728003', customer: '青岛佳禾食品有限公司', address: '青岛市城阳区春阳路216号', status: '待分配', quantity: 120, lines: [{ productCode: 'SKU-1002', productName: '食用玉米淀粉', quantity: 120, unit: '袋' }], remark: '库存偏低，请主管确认', createdAt: '2026-07-28 10:10', logs: [{ time: '2026-07-28 10:10', operator: '王主管', action: '创建出库单' }] },
]

export const locationsSeed: LocationItem[] = [
  { id: 'l1', warehouse: '青岛宝佳中心仓', zone: '原料A区', code: 'A01-02-03', type: '托盘位', capacity: 1600, used: 1380, status: '可用' },
  { id: 'l2', warehouse: '青岛宝佳中心仓', zone: '原料A区', code: 'A03-02-01', type: '托盘位', capacity: 1200, used: 1200, status: '已满' },
  { id: 'l3', warehouse: '青岛宝佳中心仓', zone: '成品B区', code: 'B01-03-02', type: '拣选位', capacity: 1200, used: 1020, status: '可用' },
  { id: 'l4', warehouse: '青岛宝佳中心仓', zone: '成品B区', code: 'B02-01-06', type: '托盘位', capacity: 800, used: 220, status: '可用' },
  { id: 'l5', warehouse: '青岛宝佳中心仓', zone: '副产C区', code: 'C01-01-04', type: '托盘位', capacity: 900, used: 510, status: '可用' },
  { id: 'l6', warehouse: '青岛宝佳中心仓', zone: '异常品区', code: 'E01-01-01', type: '不合格品位', capacity: 200, used: 60, status: '冻结' },
]

export const stocktakesSeed: StocktakeTask[] = [
  { id: 's1', taskNo: 'PD20260728001', scope: '原料A区', assignee: '陈盘点', status: '盘点中', bookQty: 2460, actualQty: 2458, difference: -2, reason: '两袋破损待报废', deadline: '2026-07-28 18:00' },
  { id: 's2', taskNo: 'PD20260728002', scope: '成品B区', assignee: '孙盘点', status: '待盘点', bookQty: 1680, deadline: '2026-07-29 12:00' },
  { id: 's3', taskNo: 'PD20260727003', scope: '副产C区', assignee: '陈盘点', status: '待审核', bookQty: 510, actualQty: 508, difference: -2, reason: '装卸损耗', deadline: '2026-07-28 10:00' },
  { id: 's4', taskNo: 'PD20260726004', scope: '原粮D区', assignee: '孙盘点', status: '已完成', bookQty: 44, actualQty: 44, difference: 0, reason: '无差异', deadline: '2026-07-27 16:00' },
]

export const usersSeed: UserItem[] = [
  { id: 'u1', account: 'admin', name: '王主管', phone: '138****6601', role: '系统管理员', status: '启用', lastLogin: '2026-07-28 10:26' },
  { id: 'u2', account: 'receiver.li', name: '李收货', phone: '139****1208', role: '收货员', status: '启用', lastLogin: '2026-07-28 09:58' },
  { id: 'u3', account: 'picker.zhang', name: '张拣货', phone: '137****4420', role: '拣货员', status: '启用', lastLogin: '2026-07-28 10:15' },
  { id: 'u4', account: 'counter.chen', name: '陈盘点', phone: '136****7319', role: '盘点员', status: '启用', lastLogin: '2026-07-28 08:42' },
  { id: 'u5', account: 'supervisor.zhao', name: '赵主管', phone: '135****9921', role: '仓库主管', status: '停用', lastLogin: '2026-07-22 16:35' },
]

export const rolesSeed: RoleItem[] = [
  { id: 'r1', name: '系统管理员', userCount: 1, menus: ['全部菜单'], actions: ['全部操作', '用户与角色配置', '系统参数配置'] },
  { id: 'r2', name: '仓库主管', userCount: 2, menus: ['工作台', '商品管理', '库存管理', '入库管理', '出库管理', '库位管理', '盘点管理'], actions: ['新增与编辑', '审核', '取消单据', '库存调整'] },
  { id: 'r3', name: '收货员', userCount: 4, menus: ['工作台', '商品管理', '库存管理', '入库管理', '库位管理'], actions: ['查看', '确认收货', '确认上架'] },
  { id: 'r4', name: '拣货员', userCount: 6, menus: ['工作台', '库存管理', '出库管理', '库位管理'], actions: ['查看', '确认拣货', '复核出库'] },
  { id: 'r5', name: '盘点员', userCount: 3, menus: ['工作台', '库存管理', '库位管理', '盘点管理'], actions: ['查看', '录入实盘数', '提交盘点结果'] },
]

export const activitySeed = [
  { key: 'a1', time: '10:18', type: '出库', orderNo: 'CK20260728002', content: '张拣货完成高筋小麦粉 180 袋拣货', operator: '张拣货' },
  { key: 'a2', time: '10:02', type: '入库', orderNo: 'RK20260728002', content: '食用玉米淀粉实收 320 袋，等待上架', operator: '李收货' },
  { key: 'a3', time: '09:42', type: '预警', orderNo: 'SKU-1002', content: '食用玉米淀粉可用库存低于安全库存', operator: '系统' },
  { key: 'a4', time: '09:10', type: '出库', orderNo: 'CK20260728001', content: '完成库存分配，锁定 A01-02-03 库存', operator: '系统' },
  { key: 'a5', time: '08:35', type: '入库', orderNo: 'RK20260728001', content: '一级大豆粕供应车辆已登记到仓', operator: '王主管' },
]
