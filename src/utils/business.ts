import dayjs from 'dayjs'

export function uid(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

export function nowText() {
  return dayjs().format('YYYY-MM-DD HH:mm')
}

export function orderNo(prefix: string) {
  return `${prefix}${dayjs().format('YYYYMMDD')}${String(Date.now()).slice(-3)}`
}

export const includesText = (value: unknown, keyword: string) =>
  String(value ?? '').toLowerCase().includes(keyword.trim().toLowerCase())
