import { Tag } from 'antd'

const statusColors: Record<string, string> = {
  启用: 'success', 停用: 'default', 正常: 'success', 低库存: 'warning', 异常: 'error',
  草稿: 'default', 待收货: 'processing', 待上架: 'warning', 已完成: 'success', 已取消: 'default',
  待分配: 'processing', 待拣货: 'warning', 待复核: 'cyan', 已出库: 'success',
  可用: 'success', 已满: 'warning', 冻结: 'error', 维护中: 'default',
  待盘点: 'default', 盘点中: 'processing', 待审核: 'warning',
}

export function StatusTag({ status }: { status: string }) {
  return <Tag color={statusColors[status] ?? 'default'}>{status}</Tag>
}
