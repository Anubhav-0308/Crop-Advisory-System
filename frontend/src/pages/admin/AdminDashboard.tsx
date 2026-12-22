import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Users, Map, Leaf, ShieldCheck } from 'lucide-react';
import apiClient from '../../api/apiClient';

const fetchAdminDashboard = () => apiClient.get('/admin/dashboard').then(r => r.data.data);

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({ queryKey: ['admin-dashboard'], queryFn: fetchAdminDashboard });

  if (isLoading) return <div style={{ padding: '2rem', color: '#78716c' }}>Loading...</div>;

  const stats = [
    { label: 'Total Farmers', value: data?.total_farmers ?? '—', icon: Users, color: 'green' },
    { label: 'Total Fields', value: data?.total_fields ?? '—', icon: Map, color: 'amber' },
    { label: 'Disease Analyses', value: data?.total_disease_analyses ?? '—', icon: Leaf, color: 'blue' },
    { label: 'Active Schemes', value: data?.total_schemes ?? '—', icon: ShieldCheck, color: 'purple' },
  ];

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Admin Dashboard</h1>
        <p className="page-description">Platform overview and system health</p>
      </div>

      <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
        {stats.map(s => (
          <div key={s.label} className="stat-card">
            <div className={`stat-card-icon ${s.color}`}><s.icon size={22} /></div>
            <div className="stat-card-value">{s.value}</div>
            <div className="stat-card-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ gap: '1.25rem' }}>
        <div className="card">
          <div className="card-title" style={{ marginBottom: '1rem' }}>Quick Links</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {[
              { label: '👥 Manage Users', to: '/admin/users' },
              { label: '🏛️ Manage Schemes', to: '/admin/schemes' },
              { label: '📊 Market Data', to: '/market' },
            ].map(link => (
              <Link key={link.to} to={link.to} className="btn btn-secondary" style={{ justifyContent: 'flex-start' }}>{link.label}</Link>
            ))}
          </div>
        </div>
        <div className="card" style={{ background: '#f0fdf4', border: '1px solid #bbf7d0' }}>
          <div className="card-title" style={{ marginBottom: '0.75rem', color: '#15803d' }}>System Status</div>
          {['API Server', 'Database', 'Mock AI Services'].map(svc => (
            <div key={svc} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #dcfce7' }}>
              <span style={{ fontSize: '0.875rem', color: '#166534' }}>{svc}</span>
              <span className="badge badge-green">✅ Operational</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
