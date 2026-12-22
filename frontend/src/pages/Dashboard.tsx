import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Map, Leaf, TrendingUp, ShieldCheck, Cloud,
  Bell, ArrowRight, Sprout, AlertTriangle
} from 'lucide-react';
import { dashboardApi } from '../api/schemeApi';
import { PageSkeleton } from '../components/ui/Skeleton';
import { useLanguage } from '../contexts/LanguageContext';

export default function Dashboard() {
  const { t } = useLanguage();
  const { data, isLoading, error } = useQuery({
    queryKey: ['dashboard'],
    queryFn: dashboardApi.getDashboard,
  });

  if (isLoading) return <PageSkeleton />;
  if (error) return <div style={{ color: '#dc2626' }}>Failed to load dashboard. Please refresh.</div>;

  const stats = [
    { label: t('statTotalFields'), value: data.total_fields, icon: Map, color: 'green', sub: `${data.active_fields} active` },
    { label: t('statTotalLand'), value: `${data.total_land_acres.toFixed(1)} acres`, icon: Sprout, color: 'amber', sub: 'cultivated area' },
    { label: t('statCurrentCrops'), value: data.current_crops.length, icon: Leaf, color: 'blue', sub: data.current_crops.slice(0, 2).join(', ') || 'none' },
    { label: t('statSchemes'), value: data.available_schemes, icon: ShieldCheck, color: 'purple', sub: 'Check eligibility' },
  ];

  const weather = data.weather;

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <h1 className="page-title">{t('goodMorning')}, {data.farmer_name?.split(' ')[0]}! 👋</h1>
        <p className="page-description">{t('dashboardSubtitle')}</p>
      </div>

      {/* Stats Grid */}
      <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
        {stats.map((s) => (
          <div key={s.label} className="stat-card">
            <div className={`stat-card-icon ${s.color}`}>
              <s.icon size={22} />
            </div>
            <div className="stat-card-value">{s.value}</div>
            <div className="stat-card-label">{s.label}</div>
            <div className="text-xs text-gray" style={{ marginTop: '0.25rem' }}>{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ marginBottom: '1.5rem', gap: '1.25rem' }}>
        {/* Weather Card */}
        {weather && (
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">
                  <Cloud size={16} style={{ display: 'inline', marginRight: 6, color: '#2563eb' }} />
                  Weather — {weather.location}
                </div>
                <div className="card-subtitle">Current conditions</div>
              </div>
              <Link to="/weather" className="btn btn-sm btn-secondary">Full Forecast</Link>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '1.5rem', marginBottom: '1rem' }}>
              <div>
                <div style={{ fontSize: '3rem', fontWeight: 700, lineHeight: 1, color: '#1c1917' }}>
                  {weather.temperature}°C
                </div>
                <div style={{ fontSize: '0.875rem', color: '#78716c', marginTop: '0.25rem' }}>{weather.condition}</div>
                <div style={{ fontSize: '0.75rem', color: '#a8a29e', marginTop: '0.125rem' }}>Feels like {weather.feels_like}°C</div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem 1.5rem' }}>
                {[
                  { label: 'Humidity', value: `${weather.humidity}%` },
                  { label: 'Wind', value: `${weather.wind_speed} km/h` },
                  { label: 'Rainfall', value: `${weather.rainfall} mm` },
                  { label: 'UV Index', value: weather.uv_index },
                ].map(w => (
                  <div key={w.label}>
                    <div style={{ fontSize: '0.6875rem', color: '#a8a29e', fontWeight: 500 }}>{w.label}</div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#44403c' }}>{w.value}</div>
                  </div>
                ))}
              </div>
            </div>
            {/* 5-day Forecast Mini */}
            {weather.forecast && (
              <div style={{ display: 'flex', gap: '0.5rem', borderTop: '1px solid #f5f5f4', paddingTop: '0.875rem', overflow: 'hidden' }}>
                {weather.forecast.slice(0, 5).map((day: any) => (
                  <div key={day.date} style={{ flex: 1, textAlign: 'center', minWidth: 0 }}>
                    <div style={{ fontSize: '0.625rem', color: '#a8a29e', fontWeight: 500, marginBottom: 4 }}>
                      {new Date(day.date).toLocaleDateString('en-IN', { weekday: 'short' })}
                    </div>
                    <div style={{ fontSize: '1rem', marginBottom: 4 }}>{day.icon}</div>
                    <div style={{ fontSize: '0.6875rem', fontWeight: 600, color: '#1c1917' }}>{day.max_temp}°</div>
                    <div style={{ fontSize: '0.6875rem', color: '#a8a29e' }}>{day.min_temp}°</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Market Prices */}
        {data.latest_prices?.length > 0 && (
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">
                  <TrendingUp size={16} style={{ display: 'inline', marginRight: 6, color: '#16a34a' }} />
                  {t('todaysPrices')}
                </div>
                <div className="card-subtitle">Mandi modal prices</div>
              </div>
              <Link to="/market" className="btn btn-sm btn-secondary">All Prices</Link>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
              {data.latest_prices.map((p: any, i: number) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '0.625rem 0.75rem',
                  background: '#fafaf9',
                  borderRadius: 8,
                }}>
                  <div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#1c1917' }}>{p.commodity_name || p.commodity}</div>
                    <div style={{ fontSize: '0.75rem', color: '#a8a29e' }}>{p.mandi_name || p.mandi}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: '#16a34a' }}>₹{p.modal_price?.toFixed(0)}</div>
                    <div style={{ fontSize: '0.625rem', color: '#a8a29e' }}>per quintal</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="grid-2" style={{ gap: '1.25rem' }}>
        {/* Recent Disease Analyses */}
        <div className="card">
          <div className="card-header">
            <div>
                <div className="card-title">
                <Leaf size={16} style={{ display: 'inline', marginRight: 6, color: '#16a34a' }} />
                {t('diseaseAnalyses')}
              </div>
              <div className="card-subtitle">Recent crop health scans</div>
            </div>
            <Link to="/crop-health" className="btn btn-sm btn-secondary">New Scan</Link>
          </div>
          {data.recent_disease_analyses?.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem 1rem' }}>
              <div className="empty-state-icon"><Leaf size={28} /></div>
              <p className="empty-state-title">No analyses yet</p>
              <p className="empty-state-description">Upload a crop image to detect diseases</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
              {data.recent_disease_analyses?.map((a: any) => (
                <div key={a.id} style={{
                  display: 'flex', alignItems: 'center', gap: '0.75rem',
                  padding: '0.625rem 0.75rem',
                  background: '#fafaf9',
                  borderRadius: 8,
                }}>
                  <div style={{
                    width: 36, height: 36,
                    borderRadius: 8,
                    background: a.severity === 'High' ? '#fee2e2' : a.severity === 'None' ? '#dcfce7' : '#fef3c7',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <AlertTriangle size={18} color={a.severity === 'High' ? '#dc2626' : a.severity === 'None' ? '#16a34a' : '#d97706'} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#1c1917' }}>{a.crop}</div>
                    <div className="truncate" style={{ fontSize: '0.75rem', color: '#78716c' }}>{a.predicted_disease}</div>
                  </div>
                  <span className={`badge badge-${a.severity === 'High' ? 'red' : a.severity === 'None' ? 'green' : 'amber'}`}>
                    {a.severity}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Notifications */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">
                <Bell size={16} style={{ display: 'inline', marginRight: 6, color: '#f59e0b' }} />
                {t('navNotifications')}
              </div>
              {data.unread_notifications > 0 && (
                <span className="badge badge-red">{data.unread_notifications} new</span>
              )}
            </div>
            <Link to="/notifications" className="btn btn-sm btn-secondary">All</Link>
          </div>
          {data.recent_notifications?.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem 1rem' }}>
              <div className="empty-state-icon"><Bell size={28} /></div>
              <p className="empty-state-title">No notifications</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {data.recent_notifications?.map((n: any) => (
                <div key={n.id} style={{
                  padding: '0.625rem 0.75rem',
                  borderRadius: 8,
                  background: n.is_read ? '#fafaf9' : '#f0fdf4',
                  borderLeft: `3px solid ${n.is_read ? '#e7e5e4' : '#22c55e'}`,
                }}>
                  <div style={{ fontSize: '0.8125rem', fontWeight: n.is_read ? 500 : 600, color: '#1c1917' }}>
                    {n.title}
                  </div>
                  <div style={{ fontSize: '0.6875rem', color: '#a8a29e', marginTop: 2 }}>
                    {new Date(n.created_at).toLocaleDateString('en-IN')}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card" style={{ marginTop: '1.25rem' }}>
        <div className="card-header">
          <div className="card-title">{t('quickActions')}</div>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          {[
            { label: t('actionAnalyzeCrop'), to: '/crop-health', icon: Leaf, color: '#16a34a' },
            { label: t('actionCheckMarket'), to: '/market', icon: TrendingUp, color: '#2563eb' },
            { label: t('actionAddField'), to: '/fields/new', icon: Map, color: '#7c3aed' },
            { label: t('actionFindSchemes'), to: '/schemes/eligible', icon: ShieldCheck, color: '#d97706' },
            { label: t('navWeather'), to: '/weather', icon: Cloud, color: '#0891b2' },
          ].map(action => (
            <Link key={action.to} to={action.to} className="btn btn-secondary" style={{ gap: '0.5rem' }}>
              <action.icon size={16} color={action.color} />
              {action.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
