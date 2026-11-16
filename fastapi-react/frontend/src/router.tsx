import { createBrowserRouter } from 'react-router'
import ErrorPage from './routes/error.tsx'
import Root, { loader as rootLoader } from './routes/root.tsx'
import Catalog, { loader as catalogLoader } from './routes/catalog.tsx'
import ProductPage, { action as productAction, loader as productLoader } from './routes/product.tsx'
import CartPage, { action as cartAction, loader as cartLoader } from './routes/cart.tsx'
import Checkout, { action as checkoutAction, loader as checkoutLoader } from './routes/checkout.tsx'
import OrderPage, { loader as orderLoader } from './routes/order.tsx'
import AdminLayout from './routes/admin/layout.tsx'
import Dashboard, { loader as dashboardLoader } from './routes/admin/dashboard.tsx'
import AdminProducts, { loader as adminProductsLoader } from './routes/admin/products.tsx'
import ProductForm, {
  action as productFormAction,
  loader as productFormLoader,
} from './routes/admin/product-form.tsx'
import AdminOrders, { loader as adminOrdersLoader } from './routes/admin/orders.tsx'
import AdminOrder, { action as adminOrderAction, loader as adminOrderLoader } from './routes/admin/order.tsx'
import Discounts, { action as discountsAction, loader as discountsLoader } from './routes/admin/discounts.tsx'
import DiscountForm, {
  action as discountFormAction,
  loader as discountFormLoader,
} from './routes/admin/discount-form.tsx'
import Outbox, { loader as outboxLoader } from './routes/admin/outbox.tsx'

export const router = createBrowserRouter([
  {
    id: 'root',
    path: '/',
    Component: Root,
    loader: rootLoader,
    ErrorBoundary: ErrorPage,
    children: [
      {
        ErrorBoundary: ErrorPage,
        children: [
          { index: true, Component: Catalog, loader: catalogLoader },
          { path: 'products/:slug', Component: ProductPage, loader: productLoader, action: productAction },
          { path: 'cart', Component: CartPage, loader: cartLoader, action: cartAction },
          { path: 'checkout', Component: Checkout, loader: checkoutLoader, action: checkoutAction },
          { path: 'orders/:number', Component: OrderPage, loader: orderLoader },
          {
            path: 'admin',
            Component: AdminLayout,
            children: [
              {
                ErrorBoundary: ErrorPage,
                children: [
                  { index: true, Component: Dashboard, loader: dashboardLoader },
                  { path: 'products', Component: AdminProducts, loader: adminProductsLoader },
                  {
                    path: 'products/new',
                    Component: ProductForm,
                    loader: productFormLoader,
                    action: productFormAction,
                  },
                  {
                    path: 'products/:id',
                    Component: ProductForm,
                    loader: productFormLoader,
                    action: productFormAction,
                  },
                  { path: 'orders', Component: AdminOrders, loader: adminOrdersLoader },
                  {
                    path: 'orders/:number',
                    Component: AdminOrder,
                    loader: adminOrderLoader,
                    action: adminOrderAction,
                  },
                  { path: 'discounts', Component: Discounts, loader: discountsLoader, action: discountsAction },
                  {
                    path: 'discounts/new',
                    Component: DiscountForm,
                    loader: discountFormLoader,
                    action: discountFormAction,
                  },
                  {
                    path: 'discounts/:id',
                    Component: DiscountForm,
                    loader: discountFormLoader,
                    action: discountFormAction,
                  },
                  { path: 'outbox', Component: Outbox, loader: outboxLoader },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
])
