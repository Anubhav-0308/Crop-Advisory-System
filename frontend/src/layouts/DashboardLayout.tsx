import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Sprout, FlaskConical, TrendingUp, ShieldCheck,
  Cloud, Bell, User, LogOut, ChevronRight, Leaf, Map, Menu, X,
  Wheat, Settings
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { notificationApi } from '../api/schemeApi';

const navItems = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'My Fields', to: '/fields', icon: Map },
  { label: 'Crop Health', to: '/crop-health', icon: Leaf },
  { label: 'Fertilizer', to: '/fertilizer', icon: FlaskConical },
  { label: 'Market Prices', to: '/market', icon: TrendingUp },
  { label: 'Market Opportunity', to: '/market/opportunity', icon: Wheat },
  { label: 'Gov. Schemes', to: '/schemes', icon: ShieldCheck },
  { label: 'Weather', to: '/weather', icon: Cloud },
  { label: 'Notifications', to: '/notifications', icon: Bell },
];

const adminItems = [
  { label: 'Admin Panel', to: '/admin', icon: Settings },
  { label: 'Users', to: '/admin/users', icon: User },
  { label: 'Schemes Admin', to: '/admin/schemes', icon: ShieldCheck },
];

export default function DashboardLayout() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { data: notifications } = useQuery({
    queryKey: ['notifications-count'],
    queryFn: notificationApi.getAll,
    refetchInterval: 60000,
  });

  const unreadCount = notifications?.filter((n) => !n.is_read).length ?? 0;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  return (
    <div className="app-layout">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
            zIndex: 99, display: 'none'
          }}
          className="mobile-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">
            <Sprout size={20} color="white" />
          </div>
          <div className="sidebar-logo-text">
            Crop<span>vise</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Main Menu</div>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/dashboard'}
              className={({ isActive }) => `sidebar-nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <item.icon size={18} className="nav-icon" />
              {item.label}
              {item.to === '/notifications' && unreadCount > 0 && (
                <span style={{
                  marginLeft: 'auto',
                  background: '#ef4444',
                  color: 'white',
                  fontSize: '0.6875rem',
                  fontWeight: 700,
                  borderRadius: 999,
                  padding: '1px 7px',
                }}>
                  {unreadCount}
                </span>
              )}
            </NavLink>
          ))}

          {isAdmin && (
            <>
              <div className="sidebar-section-label" style={{ marginTop: '1rem' }}>Admin</div>
              {adminItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/admin'}
                  className={({ isActive }) => `sidebar-nav-item ${isActive ? 'active' : ''}`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <item.icon size={18} className="nav-icon" />
                  {item.label}
                </NavLink>
              ))}
            </>
          )}

          <div className="sidebar-section-label" style={{ marginTop: '1rem' }}>Account</div>
          <NavLink to="/profile" className={({ isActive }) => `sidebar-nav-item ${isActive ? 'active' : ''}`} onClick={() => setSidebarOpen(false)}>
            <User size={18} className="nav-icon" />
            Profile
          </NavLink>
          <button className="sidebar-nav-item" style={{ border: 'none', width: '100%' }} onClick={handleLogout}>
            <LogOut size={18} className="nav-icon" />
            Logout
          </button>
        </nav>

        {/* User Footer */}
        <div className="sidebar-user">
          <div className="user-avatar" style={{ padding: 0, overflow: 'hidden' }}>
            {user?.avatar_url ? (
              <img 
                src={user.avatar_url.startsWith('http') ? user.avatar_url : `${import.meta.env.VITE_API_BASE_URL?.replace('/api/v1', '') || 'http://localhost:8000'}${user.avatar_url}`} 
                alt="Avatar" 
                style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
              />
            ) : (
              initials
            )}
          </div>
          <div className="user-info">
            <div className="user-name">{user?.name}</div>
            <div className="user-role">{user?.role}</div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="main-content">
        {/* Topbar */}
        <header className="topbar">
          <button
            className="btn-icon"
            style={{ display: 'none' }}
            id="mobile-menu-btn"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="topbar-title">
            {/* Dynamic title based on current route is handled per page */}
          </div>
          <div className="topbar-actions">
            <NavLink to="/notifications" className="btn-icon relative">
              <Bell size={18} />
              {unreadCount > 0 && <span className="notification-dot" />}
            </NavLink>
            <NavLink to="/profile" className="user-avatar" style={{ textDecoration: 'none', fontSize: '0.875rem', padding: 0, overflow: 'hidden' }}>
              {user?.avatar_url ? (
                <img 
                  src={user.avatar_url.startsWith('http') ? user.avatar_url : `${import.meta.env.VITE_API_BASE_URL?.replace('/api/v1', '') || 'http://localhost:8000'}${user.avatar_url}`} 
                  alt="Avatar" 
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                />
              ) : (
                initials
              )}
            </NavLink>
          </div>
        </header>

        {/* Page Content */}
        <main className="page-content">
          <Outlet />
        </main>
      </div>

      <style>{`
        @media (max-width: 768px) {
          #mobile-menu-btn { display: flex !important; }
          .mobile-overlay { display: block !important; }
        }
      `}</style>
    </div>
  );
}
