import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { ShieldCheck, ExternalLink } from 'lucide-react';
import apiClient from '../../api/apiClient';

const fetchSchemes = () => apiClient.get('/admin/schemes').then(r => r.data.data);

export default function AdminSchemes() {
  const { data: schemes = [], isLoading } = useQuery({ queryKey: ['admin-schemes'], queryFn: fetchSchemes });

  const catColor: Record<string, string> = {
    Subsidy: 'badge-green', Insurance: 'badge-blue', Credit: 'badge-amber',
    Infrastructure: 'badge-purple', Training: 'badge-gray',
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Schemes Management</h1>
        <p className="page-description">{schemes.length} government schemes in database</p>
      </div>
      <div className="card">
        {isLoading ? <p style={{ textAlign: 'center', padding: '2rem', color: '#a8a29e' }}>Loading...</p> : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr><th>Name</th><th>Category</th><th>Scope</th><th>Status</th><th>Link</th></tr>
              </thead>
              <tbody>
                {schemes.map((s: any) => (
                  <tr key={s.id}>
                    <td style={{ fontWeight: 600, maxWidth: 280 }}>
                      <div className="truncate">{s.name}</div>
                    </td>
                    <td><span className={`badge ${catColor[s.category] || 'badge-gray'}`}>{s.category}</span></td>
                    <td><span className={`badge ${s.state ? 'badge-purple' : 'badge-blue'}`}>{s.state || 'National'}</span></td>
                    <td><span className={`badge ${s.is_active ? 'badge-green' : 'badge-red'}`}>{s.is_active ? 'Active' : 'Inactive'}</span></td>
                    <td>
                      {s.official_url && (
                        <a href={s.official_url} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-outline" style={{ padding: '0.25rem 0.5rem' }}>
                          <ExternalLink size={12} />
                        </a>
                      )}
                    </td>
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
