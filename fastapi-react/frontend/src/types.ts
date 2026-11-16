export type Category = {
  slug: string
  name: string
}

export type Product = {
  slug: string
  name: string
  description: string
  emoji: string
  price: number
  stock: number
  category: Category
}

export type AdminProduct = Product & {
  id: number
  active: boolean
}

export type CartLine = {
  product: Product
  quantity: number
  total: number
}

export type Totals = {
  discount_code: string | null
  subtotal: number
  discount: number
  shipping: number
  total: number
}

export type Cart = Totals & {
  lines: CartLine[]
  item_count: number
  notices: string[]
}

export const ORDER_STATUSES = ['paid', 'shipped', 'delivered', 'cancelled'] as const

export type OrderStatus = (typeof ORDER_STATUSES)[number]

export type OrderSummary = {
  number: string
  name: string
  email: string
  total: number
  status: OrderStatus
  created_at: string
}

export type OrderLine = {
  product_name: string
  unit_price: number
  quantity: number
  total: number
}

export type Order = OrderSummary &
  Totals & {
    address_line: string
    city: string
    postal_code: string
    country: string
    lines: OrderLine[]
  }

export type AdminOrder = Order & {
  next_statuses: OrderStatus[]
}

export type Discount = {
  id: number
  code: string
  percent_off: number | null
  amount_off: number | null
  minimum_subtotal: number
  active: boolean
}

export type Email = {
  id: number
  to: string
  subject: string
  body: string
  created_at: string
}

export type Dashboard = {
  today_orders: number
  today_revenue: number
  last_30_days_revenue: number
  latest_orders: OrderSummary[]
  low_stock: AdminProduct[]
}
