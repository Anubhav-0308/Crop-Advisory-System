import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Users, UserX } from 'lucide-react';
import apiClient from '../../api/apiClient';

const fetchUsers = () => apiClient.get('/admin/users').then(r => r.data.data);

export default function AdminUsers() {
  const { data: users = [], isLoading } = useQuery({ queryKey: ['admin-users'], queryFn: fetchUsers });

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">User Management</h1>
        <p className="page-description">{users.length} registered users</p>
      </div>
      <div className="card">
        {isLoading ? <p style={{ textAlign: 'center', padding: '2rem', color: '#a8a29e' }}>Loading...</p> : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Status</th><th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u: any) => (
                  <tr key={u.id}>
                    <td style={{ color: '#a8a29e', fontSize: '0.8125rem' }}>#{u.id}</td>
                    <td style={{ fontWeight: 600 }}>{u.name}</td>
                    <td style={{ color: '#78716c' }}>{u.email}</td>
                    <td style={{ color: '#78716c' }}>{u.phone || '—'}</td>
                    <td><span className={`badge ${u.role === 'admin' ? 'badge-purple' : 'badge-blue'}`}>{u.role}</span></td>
                    <td><span className={`badge ${u.is_active ? 'badge-green' : 'badge-red'}`}>{u.is_active ? 'Active' : 'Inactive'}</span></td>
                    <td style={{ color: '#a8a29e', fontSize: '0.8125rem' }}>{new Date(u.created_at).toLocaleDateString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
