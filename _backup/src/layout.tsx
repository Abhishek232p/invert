import type { ReactNode } from 'react'
import { useState } from 'react'
import {
  Bars3Icon,
  BellIcon,
  ChevronDownIcon,
  CubeIcon,
  HomeIcon,
  UsersIcon,
  TruckIcon,
  DocumentChartBarIcon,
  ShoppingBagIcon,
} from '@heroicons/react/24/outline'
import { Link, NavLink, useLocation } from 'react-router-dom'

type LayoutProps = {
  children: ReactNode
}

type NavItem = {
  label: string
  icon: ReactNode
  path: string
}

const navItems: NavItem[] = [
  { label: 'Dashboard', icon: <HomeIcon className="nav-icon" />, path: '/' },
  { label: 'Products', icon: <CubeIcon className="nav-icon" />, path: '/products' },
  { label: 'Orders', icon: <ShoppingBagIcon className="nav-icon" />, path: '/orders' },
  { label: 'Suppliers', icon: <TruckIcon className="nav-icon" />, path: '/suppliers' },
  { label: 'Reports', icon: <DocumentChartBarIcon className="nav-icon" />, path: '/reports' },
  { label: 'Users', icon: <UsersIcon className="nav-icon" />, path: '/users' },
]

type Notification = {
  id: number
  message: string
  time: string
}

const mockNotifications: Notification[] = [
  { id: 1, message: 'Low stock alert for SKU-1042', time: '2 min ago' },
  { id: 2, message: 'New purchase order #PO-883 created', time: '10 min ago' },
  { id: 3, message: 'AI model retrained with latest sales data', time: '1 hr ago' },
]

export function Layout({ children }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const location = useLocation()

  const toggleSidebar = () => {
    setSidebarOpen((prev) => !prev)
  }

  const buildBreadcrumbs = () => {
    const segments = location.pathname.split('/').filter(Boolean)
    const crumbs = [
      {
        label: 'Dashboard',
        path: '/',
      },
    ]

    segments.forEach((segment, index) => {
      const path = '/' + segments.slice(0, index + 1).join('/')
      const label = segment
        .split('-')
        .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
        .join(' ')
      crumbs.push({ label, path })
    })

    return crumbs
  }

  const breadcrumbs = buildBreadcrumbs()

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : 'sidebar-collapsed'}`}>
        <div className="sidebar-header">
          <div className="logo-mark">SS</div>
          {sidebarOpen && (
            <div className="logo-text">
              <span className="logo-title">SmartStock IMS</span>
              <span className="logo-subtitle">AI Inventory</span>
            </div>
          )}
        </div>
        <nav className="sidebar-nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `nav-item ${isActive ? 'nav-item-active' : ''}`
              }
            >
              {item.icon}
              {sidebarOpen && <span className="nav-label">{item.label}</span>}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="main-panel">
        <header className="topbar">
          <button
            className="icon-button"
            onClick={toggleSidebar}
            aria-label={sidebarOpen ? 'Collapse navigation' : 'Expand navigation'}
          >
            <Bars3Icon className="icon-24" />
          </button>

          <div className="breadcrumbs" aria-label="Breadcrumb">
            {breadcrumbs.map((crumb, index) => (
              <span key={crumb.path} className="breadcrumb-item">
                {index < breadcrumbs.length - 1 ? (
                  <>
                    <Link to={crumb.path} className="breadcrumb-link">
                      {crumb.label}
                    </Link>
                    <span className="breadcrumb-separator">/</span>
                  </>
                ) : (
                  <span aria-current="page">{crumb.label}</span>
                )}
              </span>
            ))}
          </div>

          <div className="topbar-right">
            <div className="topbar-notifications">
              <button
                className="icon-button"
                aria-haspopup="true"
                aria-expanded={notificationsOpen}
                onClick={() => setNotificationsOpen((prev) => !prev)}
              >
                <BellIcon className="icon-24" />
                <span className="badge">{mockNotifications.length}</span>
              </button>
              {notificationsOpen && (
                <div className="dropdown notifications-dropdown">
                  <div className="dropdown-header">Notifications</div>
                  <ul>
                    {mockNotifications.map((n) => (
                      <li key={n.id} className="dropdown-item">
                        <div className="dropdown-item-message">{n.message}</div>
                        <div className="dropdown-item-meta">{n.time}</div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="topbar-profile">
              <button
                className="profile-button"
                aria-haspopup="true"
                aria-expanded={profileOpen}
                onClick={() => setProfileOpen((prev) => !prev)}
              >
                <div className="avatar">AK</div>
                <div className="profile-meta">
                  <span className="profile-name">Alex Kim</span>
                  <span className="profile-role">Inventory Manager</span>
                </div>
                <ChevronDownIcon className="icon-16" />
              </button>
              {profileOpen && (
                <div className="dropdown profile-dropdown">
                  <button className="dropdown-item-button">Profile</button>
                  <button className="dropdown-item-button">Settings</button>
                  <button className="dropdown-item-button">Sign out</button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="main-content">{children}</main>
      </div>
    </div>
  )
}

