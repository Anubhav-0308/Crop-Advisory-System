import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ShieldCheck, Search, ExternalLink, ChevronRight } from 'lucide-react';
import { schemeApi, Scheme } from '../api/schemeApi';

const CATEGORIES = ['All', 'Subsidy', 'Insurance', 'Credit', 'Infrastructure', 'Training'];

export default function Schemes() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const { data: schemes = [], isLoading } = useQuery({
    queryKey: ['schemes', category, search],
    queryFn: () => schemeApi.getSchemes({
      category: category !== 'All' ? category : undefined,
      search: search || undefined,
    }),
  });

  const catColor: Record<string, string> = {
    Subsidy: 'badge-green', Insurance: 'badge-blue', Credit: 'badge-amber',
    Infrastructure: 'badge-purple', Training: 'badge-gray',
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">Government Schemes</h1>
          <p className="page-description">Discover subsidies, insurance, and credit schemes for Indian farmers</p>
        </div>
        <Link to="/schemes/eligible" className="btn btn-primary"><ShieldCheck size={16} /> My Eligible Schemes</Link>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
            <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#a8a29e' }} />
            <input
              className="form-input"
              style={{ paddingLeft: '2.25rem' }}
              placeholder="Search schemes..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {CATEGORIES.map(c => (
              <button key={c} onClick={() => setCategory(c)}
                className={`btn btn-sm ${category === c ? 'btn-primary' : 'btn-secondary'}`}>
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#a8a29e' }}>Loading schemes...</div>
      ) : schemes.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon"><ShieldCheck size={28} /></div>
            <p className="empty-state-title">No schemes found</p>
            <p className="empty-state-description">Try adjusting your search or filters</p>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
          {schemes.map((s: Scheme) => (
            <div key={s.id} className="card" style={{ transition: 'box-shadow 0.2s', cursor: 'pointer' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
                    <Link to={`/schemes/${s.id}`} style={{ fontSize: '1rem', fontWeight: 700, color: '#1c1917', textDecoration: 'none' }}>
                      {s.name}
                    </Link>
                    {s.category && <span className={`badge ${catColor[s.category] || 'badge-gray'}`}>{s.category}</span>}
                    {!s.state && <span className="badge badge-blue">National</span>}
                    {s.state && <span className="badge badge-purple">{s.state}</span>}
                  </div>
                  <p style={{ fontSize: '0.875rem', color: '#78716c', lineHeight: 1.6, marginBottom: '0.75rem' }}>
                    {s.description?.slice(0, 180)}{(s.description?.length || 0) > 180 ? '...' : ''}
                  </p>
                  {s.benefits && (
                    <div style={{ padding: '0.5rem 0.75rem', background: '#f0fdf4', borderRadius: 6, fontSize: '0.8125rem', color: '#15803d', fontWeight: 500 }}>
                      💰 {s.benefits?.slice(0, 120)}{(s.benefits?.length || 0) > 120 ? '...' : ''}
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flexShrink: 0 }}>
                  <Link to={`/schemes/${s.id}`} className="btn btn-sm btn-secondary">
                    Details <ChevronRight size={14} />
                  </Link>
                  {s.official_url && (
                    <a href={s.official_url} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-outline">
                      Apply <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
