import { NavLink, Outlet } from 'react-router'

const SECTIONS = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/products', label: 'Products', end: false },
  { to: '/admin/orders', label: 'Orders', end: false },
  { to: '/admin/discounts', label: 'Discounts', end: false },
  { to: '/admin/outbox', label: 'Outbox', end: false },
]

export default function AdminLayout() {
  return (
    <div className="admin">
      <nav className="admin-nav">
        {SECTIONS.map((section) => (
          <NavLink key={section.to} to={section.to} end={section.end}>
            {section.label}
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </div>
  )
}
