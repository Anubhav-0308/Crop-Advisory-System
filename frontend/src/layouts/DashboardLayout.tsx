import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Sprout, FlaskConical, TrendingUp, ShieldCheck,
  Cloud, Bell, User, LogOut, ChevronRight, Leaf, Map, Menu, X,
  Wheat, Settings
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useQuery } from '@tanstack/react-query';
import { notificationApi } from '../api/schemeApi';
import LanguageSwitcher from '../components/LanguageSwitcher';
import { TranslationKey } from '../i18n/translations';

const navItems: { labelKey: TranslationKey; to: string; icon: any }[] = [
  { labelKey: 'navDashboard', to: '/dashboard', icon: LayoutDashboard },
  { labelKey: 'navFields', to: '/fields', icon: Map },
  { labelKey: 'navCropHealth', to: '/crop-health', icon: Leaf },
  { labelKey: 'navFertilizer', to: '/fertilizer', icon: FlaskConical },
  { labelKey: 'navMarket', to: '/market', icon: TrendingUp },
  { labelKey: 'navMarketOpp', to: '/market/opportunity', icon: Wheat },
  { labelKey: 'navSchemes', to: '/schemes', icon: ShieldCheck },
  { labelKey: 'navWeather', to: '/weather', icon: Cloud },
  { labelKey: 'navNotifications', to: '/notifications', icon: Bell },
];

const adminItems: { labelKey: TranslationKey; to: string; icon: any }[] = [
  { labelKey: 'navAdminPanel', to: '/admin', icon: Settings },
  { labelKey: 'navUsers', to: '/admin/users', icon: User },
  { labelKey: 'navSchemesAdmin', to: '/admin/schemes', icon: ShieldCheck },
];

export default function DashboardLayout() {
  const { user, logout, isAdmin } = useAuth();
  const { t } = useLanguage();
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
          <div className="sidebar-section-label">{t('mainMenu')}</div>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/dashboard'}
              className={({ isActive }) => `sidebar-nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <item.icon size={18} className="nav-icon" />
              {t(item.labelKey)}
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
              <div className="sidebar-section-label" style={{ marginTop: '1rem' }}>{t('adminMenu')}</div>
              {adminItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/admin'}
                  className={({ isActive }) => `sidebar-nav-item ${isActive ? 'active' : ''}`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <item.icon size={18} className="nav-icon" />
                  {t(item.labelKey)}
                </NavLink>
              ))}
            </>
          )}

          <div className="sidebar-section-label" style={{ marginTop: '1rem' }}>{t('accountMenu')}</div>
          <NavLink to="/profile" className={({ isActive }) => `sidebar-nav-item ${isActive ? 'active' : ''}`} onClick={() => setSidebarOpen(false)}>
            <User size={18} className="nav-icon" />
            {t('navProfile')}
          </NavLink>
          <button className="sidebar-nav-item" style={{ border: 'none', width: '100%' }} onClick={handleLogout}>
            <LogOut size={18} className="nav-icon" />
            {t('logout')}
          </button>
        </nav>

        {/* User Footer */}
        <div className="sidebar-user">
          <div className="user-avatar" style={{ padding: 0, overflow: 'hidden' }}>
            {user?.avatar_url ? (
              <img 
                src={user.avatar_url.startsWith('http') ? user.avatar_url : `${import.meta.env.VITE_API_BASE_URL?.replace('/api/v1', '') || 'http://localhost:5000'}${user.avatar_url}`} 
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
            <LanguageSwitcher compact />
            <NavLink to="/notifications" className="btn-icon relative">
              <Bell size={18} />
              {unreadCount > 0 && <span className="notification-dot" />}
            </NavLink>
            <NavLink to="/profile" className="user-avatar" style={{ textDecoration: 'none', fontSize: '0.875rem', padding: 0, overflow: 'hidden' }}>
              {user?.avatar_url ? (
                <img 
                  src={user.avatar_url.startsWith('http') ? user.avatar_url : `${import.meta.env.VITE_API_BASE_URL?.replace('/api/v1', '') || 'http://localhost:5000'}${user.avatar_url}`} 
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
