import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ExternalLink, FileText, ShieldCheck, CheckCircle } from 'lucide-react';
import { schemeApi, Scheme } from '../api/schemeApi';

export default function SchemeDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: scheme, isLoading } = useQuery({
    queryKey: ['scheme', id],
    queryFn: () => schemeApi.getScheme(id as string),
  });

  if (isLoading) return <div style={{ padding: '2rem', color: '#78716c' }}>Loading scheme...</div>;
  if (!scheme) return <div style={{ color: '#dc2626' }}>Scheme not found.</div>;

  const sections = [
    { title: '✅ Eligibility', content: scheme.eligibility },
    { title: '💰 Benefits', content: scheme.benefits },
    { title: '📄 Documents Required', content: scheme.documents_required },
    { title: '📝 How to Apply', content: scheme.application_process },
  ];

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/schemes" className="btn btn-sm btn-secondary" style={{ marginBottom: '1rem', display: 'inline-flex' }}>
          <ArrowLeft size={14} /> Back to Schemes
        </Link>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 className="page-title">{scheme.name}</h1>
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
              {scheme.category && <span className="badge badge-green">{scheme.category}</span>}
              {!scheme.state && <span className="badge badge-blue">National Scheme</span>}
              {scheme.state && <span className="badge badge-purple">{scheme.state} State Scheme</span>}
              {scheme.is_active && <span className="badge badge-green"><CheckCircle size={11} style={{ display: 'inline', marginRight: 3 }} />Active</span>}
            </div>
          </div>
          {scheme.official_url && (
            <a href={scheme.official_url} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
              Apply Online <ExternalLink size={16} />
            </a>
          )}
        </div>
      </div>

      {scheme.description && (
        <div className="card" style={{ marginBottom: '1.25rem' }}>
          <p style={{ fontSize: '0.9375rem', color: '#44403c', lineHeight: 1.7 }}>{scheme.description}</p>
        </div>
      )}

      <div className="grid-2" style={{ gap: '1.25rem' }}>
        {sections.map(s => s.content ? (
          <div key={s.title} className="card">
            <div style={{ fontSize: '0.9375rem', fontWeight: 700, color: '#1c1917', marginBottom: '0.75rem' }}>{s.title}</div>
            <p style={{ fontSize: '0.875rem', color: '#57534e', lineHeight: 1.7 }}>{s.content}</p>
          </div>
        ) : null)}
      </div>

      <div className="card" style={{ marginTop: '1.25rem', background: '#f0fdf4', border: '1px solid #bbf7d0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ fontWeight: 700, color: '#15803d', marginBottom: '0.25rem' }}>Ready to Apply?</div>
            <p style={{ fontSize: '0.875rem', color: '#166534' }}>Visit the official portal or your nearest Krishi Vigyan Kendra / CSC center.</p>
          </div>
          {scheme.official_url && (
            <a href={scheme.official_url} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
              Official Website <ExternalLink size={16} />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
