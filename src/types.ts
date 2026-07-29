export type EnabledStatus = '启用' | '停用'

export interface Product {
  id: string
  code: string
  name: string
  category: string
  spec: string
  unit: string
  barcode: string
  status: EnabledStatus
  updatedAt: string
}

export interface InventoryItem {
  id: string
  productCode: string
  productName: string
  warehouse: string
  zone: string
  location: string
  batch: string
  available: number
  locked: number
  minStock: number
  status: '正常' | '低库存' | '异常'
  updatedAt: string
}

export type InboundStatus = '草稿' | '待收货' | '待上架' | '已完成' | '已取消'
export type OutboundStatus = '草稿' | '待分配' | '待拣货' | '待复核' | '已出库' | '已取消'

export interface OrderLine {
  productCode: string
  productName: string
  quantity: number
  unit: string
}

export interface OperationLog {
  time: string
  operator: string
  action: string
  remark?: string
}

export interface InboundOrder {
  id: string
  orderNo: string
  supplier: string
  expectedAt: string
  status: InboundStatus
  quantity: number
  lines: OrderLine[]
  remark: string
  createdAt: string
  logs: OperationLog[]
}

export interface OutboundOrder {
  id: string
  orderNo: string
  customer: string
  address: string
  status: OutboundStatus
  quantity: number
  lines: OrderLine[]
  remark: string
  createdAt: string
  logs: OperationLog[]
}

export interface LocationItem {
  id: string
  warehouse: string
  zone: string
  code: string
  type: '托盘位' | '拣选位' | '暂存位' | '不合格品位'
  capacity: number
  used: number
  status: '可用' | '已满' | '冻结' | '维护中'
}

export interface StocktakeTask {
  id: string
  taskNo: string
  scope: string
  assignee: string
  status: '待盘点' | '盘点中' | '待审核' | '已完成'
  bookQty: number
  actualQty?: number
  difference?: number
  reason?: string
  deadline: string
}

export type RoleName = '系统管理员' | '仓库主管' | '收货员' | '拣货员' | '盘点员'

export interface UserItem {
  id: string
  account: string
  name: string
  phone: string
  role: RoleName
  status: EnabledStatus
  lastLogin: string
}

export interface RoleItem {
  id: string
  name: RoleName
  userCount: number
  menus: string[]
  actions: string[]
}
