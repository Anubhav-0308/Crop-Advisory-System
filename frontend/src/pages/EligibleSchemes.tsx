import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ShieldCheck, CheckCircle, ExternalLink, ChevronRight, Star } from 'lucide-react';
import { schemeApi, Scheme } from '../api/schemeApi';

export default function EligibleSchemes() {
  const { data: schemes = [], isLoading } = useQuery({
    queryKey: ['eligible-schemes'],
    queryFn: schemeApi.getEligibleSchemes,
  });

  const catColor: Record<string, string> = {
    Subsidy: 'badge-green', Insurance: 'badge-blue', Credit: 'badge-amber',
    Infrastructure: 'badge-purple', Training: 'badge-gray',
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">My Eligible Schemes</h1>
        <p className="page-description">Government schemes you qualify for based on your farmer profile</p>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#a8a29e' }}>Checking eligibility...</div>
      ) : (
        <>
          <div className="card" style={{ marginBottom: '1.25rem', background: '#f0fdf4', border: '1px solid #bbf7d0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <CheckCircle size={24} color="#16a34a" />
              <div>
                <div style={{ fontWeight: 700, color: '#15803d', fontSize: '1rem' }}>
                  {schemes.length} schemes match your profile
                </div>
                <div style={{ fontSize: '0.8125rem', color: '#166534' }}>
                  Based on your state, land size, crop, and gender. Keep your profile updated for accurate matches.
                </div>
              </div>
            </div>
          </div>

          {schemes.length === 0 ? (
            <div className="card">
              <div className="empty-state">
                <div className="empty-state-icon"><ShieldCheck size={28} /></div>
                <p className="empty-state-title">No eligible schemes found</p>
                <p className="empty-state-description">Complete your farmer profile to discover eligible government benefits</p>
                <Link to="/profile" className="btn btn-primary">Update Profile</Link>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              {schemes.map((s: Scheme, i: number) => (
                <div key={s.id} className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
                        {i < 3 && <Star size={14} color="#d97706" fill="#d97706" />}
                        <Link to={`/schemes/${s.id}`} style={{ fontSize: '0.9375rem', fontWeight: 700, color: '#1c1917', textDecoration: 'none' }}>
                          {s.name}
                        </Link>
                        {s.category && <span className={`badge ${catColor[s.category] || 'badge-gray'}`}>{s.category}</span>}
                        {!s.state && <span className="badge badge-blue">National</span>}
                      </div>
                      {s.benefits && (
                        <div style={{ padding: '0.5rem 0.75rem', background: '#f0fdf4', borderRadius: 6, fontSize: '0.8125rem', color: '#15803d', fontWeight: 500, marginBottom: '0.5rem' }}>
                          💰 {s.benefits}
                        </div>
                      )}
                      {s.documents_required && (
                        <p style={{ fontSize: '0.8125rem', color: '#78716c' }}>
                          <strong>Documents: </strong>{s.documents_required}
                        </p>
                      )}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flexShrink: 0 }}>
                      <Link to={`/schemes/${s.id}`} className="btn btn-sm btn-secondary">
                        Details <ChevronRight size={14} />
                      </Link>
                      {s.official_url && (
                        <a href={s.official_url} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-primary">
                          Apply <ExternalLink size={12} />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
