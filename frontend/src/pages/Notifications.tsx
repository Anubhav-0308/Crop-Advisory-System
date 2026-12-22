import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Bell, CheckCheck, Clock } from 'lucide-react';
import { notificationApi, Notification } from '../api/schemeApi';
import { useToast } from '../components/ui/Toast';

export default function Notifications() {
  const qc = useQueryClient();
  const { success } = useToast();

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: notificationApi.getAll,
  });

  const markReadMut = useMutation({
    mutationFn: (id: string) => notificationApi.markRead(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const markAllMut = useMutation({
    mutationFn: notificationApi.markAllRead,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['notifications'] }); success('All notifications marked as read'); },
  });

  const unreadCount = notifications.filter((n: Notification) => !n.is_read).length;

  const typeIcon = (type: string) => {
    const icons: Record<string, string> = { info: 'ℹ️', alert: '⚠️', success: '✅', warning: '🔔' };
    return icons[type] || '📌';
  };

  const typeBorder = (type: string, isRead: boolean) => {
    if (isRead) return '#e7e5e4';
    const colors: Record<string, string> = { info: '#2563eb', alert: '#d97706', success: '#16a34a', warning: '#dc2626' };
    return colors[type] || '#a8a29e';
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="page-title">Notifications</h1>
          <p className="page-description">
            {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button className="btn btn-secondary btn-sm" onClick={() => markAllMut.mutate()} disabled={markAllMut.isPending}>
            <CheckCheck size={14} /> Mark All Read
          </button>
        )}
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#a8a29e' }}>Loading...</div>
      ) : notifications.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon"><Bell size={28} /></div>
            <p className="empty-state-title">No notifications</p>
            <p className="empty-state-description">You're all caught up! Notifications about weather, market prices, and schemes will appear here.</p>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
          {notifications.map((n: Notification) => (
            <div
              key={n.id}
              onClick={() => !n.is_read && markReadMut.mutate(n.id)}
              style={{
                padding: '1rem 1.25rem',
                borderRadius: 12,
                background: n.is_read ? '#fafaf9' : '#fff',
                border: `1px solid ${n.is_read ? '#f5f5f4' : '#e7e5e4'}`,
                borderLeft: `4px solid ${typeBorder(n.type, n.is_read)}`,
                cursor: n.is_read ? 'default' : 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
                <div style={{ display: 'flex', gap: '0.75rem', flex: 1 }}>
                  <span style={{ fontSize: '1.25rem', flexShrink: 0 }}>{typeIcon(n.type)}</span>
                  <div>
                    <div style={{ fontWeight: n.is_read ? 500 : 700, color: '#1c1917', marginBottom: '0.25rem', fontSize: '0.9375rem' }}>
                      {n.title}
                    </div>
                    {n.message && (
                      <p style={{ fontSize: '0.875rem', color: '#78716c', lineHeight: 1.5 }}>{n.message}</p>
                    )}
                    <div style={{ fontSize: '0.75rem', color: '#a8a29e', marginTop: '0.375rem', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Clock size={11} />
                      {new Date(n.created_at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
                {!n.is_read && (
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#2563eb', marginTop: 6, flexShrink: 0 }} />
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
