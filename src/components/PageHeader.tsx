import { Breadcrumb, Button, Space } from 'antd'
import type { ReactNode } from 'react'

interface PageHeaderProps {
  title: string
  description?: string
  action?: ReactNode
  breadcrumb?: string[]
}

export function PageHeader({ title, description, action, breadcrumb = [] }: PageHeaderProps) {
  return (
    <div className="page-heading">
      <div>
        <Breadcrumb items={[{ title: '首页' }, ...breadcrumb.map((item) => ({ title: item }))]} />
        <div className="page-title-row">
          <h1>{title}</h1>
          {description ? <span className="page-description">{description}</span> : null}
        </div>
      </div>
      <Space wrap>{action ?? <Button style={{ visibility: 'hidden' }}>占位</Button>}</Space>
    </div>
  )
}
