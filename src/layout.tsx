import type { ReactNode } from 'react'
import { useState, useEffect } from 'react'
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
  XMarkIcon,
  UserCircleIcon,
  ArrowRightOnRectangleIcon
} from '@heroicons/react/24/outline'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'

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

export function Layout({ children }: LayoutProps) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false) // For mobile off-canvas
  const [desktopSidebarCollapsed, setDesktopSidebarCollapsed] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const location = useLocation()

  // Close mobile sidebar on route change
  useEffect(() => {
    setSidebarOpen(false)
  }, [location.pathname])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="app-shell">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="sidebar-overlay" 
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Navigation */}
      <aside 
        className={`sidebar ${sidebarOpen ? 'sidebar-mobile-open' : ''} ${desktopSidebarCollapsed ? 'sidebar-desktop-collapsed' : ''}`}
      >
        <div className="sidebar-header">
          <div className="logo-mark">SS</div>
          {(!desktopSidebarCollapsed || sidebarOpen) && (
            <div className="logo-text">
              <span className="logo-title">SmartStock</span>
              <span className="logo-subtitle">IMS</span>
            </div>
          )}
          {sidebarOpen && (
            <button 
              className="icon-button mobile-close-btn"
              onClick={() => setSidebarOpen(false)}
            >
              <XMarkIcon className="icon-24" />
            </button>
          )}
        </div>

        <nav className="sidebar-nav">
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
              {(!desktopSidebarCollapsed || sidebarOpen) && <span className="nav-label">{item.label}</span>}
            </NavLink>
          ))}
          
          <div className="sidebar-divider" />
          
          {/* Mobile Only Links */}
          <div className="mobile-only-links">
             <NavLink to="/profile" className={({ isActive }) => `nav-item ${isActive ? 'nav-item-active' : ''}`}>
               <UserCircleIcon className="nav-icon" />
               <span className="nav-label">Profile</span>
             </NavLink>
             <button onClick={handleLogout} className="nav-item">
               <ArrowRightOnRectangleIcon className="nav-icon" />
               <span className="nav-label">Logout</span>
             </button>
          </div>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="main-panel">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button hamburger-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Bars3Icon className="icon-24" />
            </button>
            <button
              className="icon-button desktop-collapse-btn"
              onClick={() => setDesktopSidebarCollapsed(!desktopSidebarCollapsed)}
              aria-label="Toggle sidebar"
            >
              <Bars3Icon className="icon-24" />
            </button>
            <h1 className="page-title-mobile">SmartStock</h1>
          </div>

          {/* Desktop Top Nav Tabs */}
          <div className="topbar-right desktop-tabs">
            <Link to="/" className={`nav-tab ${location.pathname === '/' ? 'active' : ''}`}>Home</Link>
            <Link to="/profile" className={`nav-tab ${location.pathname === '/profile' ? 'active' : ''}`}>Profile</Link>
            <button onClick={handleLogout} className="nav-tab logout-btn">Logout</button>
            
            {user && (
              <div className="user-profile-preview">
                <img src={user.avatar} alt={user.name} className="avatar-sm" />
              </div>
            )}
          </div>
        </header>

        <main className="main-content">
          {children}
        </main>
      </div>
    </div>
  )
}
