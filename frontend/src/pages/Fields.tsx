import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Map, Plus, Trash2, Edit, Wheat, Droplets, Eye } from 'lucide-react';
import { farmerApi, Field } from '../api/farmerApi';
import { useToast } from '../components/ui/Toast';
import { PageSkeleton } from '../components/ui/Skeleton';

export default function Fields() {
  const qc = useQueryClient();
  const { success, error } = useToast();
  const { data: fields = [], isLoading } = useQuery({ queryKey: ['fields'], queryFn: farmerApi.getFields });

  const deleteMut = useMutation({
    mutationFn: (id: string) => farmerApi.deleteField(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['fields'] }); success('Field deleted.'); },
    onError: () => error('Failed to delete field.'),
  });

  if (isLoading) return <PageSkeleton />;

  const statusColor = (s: string) => {
    if (s === 'active') return 'badge-green';
    if (s === 'fallow') return 'badge-amber';
    if (s === 'harvested') return 'badge-blue';
    return 'badge-gray';
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="page-title">My Fields</h1>
          <p className="page-description">Manage your agricultural land and crop information</p>
        </div>
        <Link to="/fields/new" className="btn btn-primary">
          <Plus size={16} /> Add Field
        </Link>
      </div>

      {fields.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon"><Map size={28} /></div>
            <p className="empty-state-title">No fields yet</p>
            <p className="empty-state-description">Add your first agricultural field to start tracking your crops and soil health.</p>
            <Link to="/fields/new" className="btn btn-primary"><Plus size={16} /> Add Your First Field</Link>
          </div>
        </div>
      ) : (
        <div className="grid-3">
          {fields.map((f: Field) => (
            <div key={f.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 10,
                  background: '#f0fdf4',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Map size={22} color="#16a34a" />
                </div>
                <span className={`badge ${statusColor(f.status)}`}>{f.status}</span>
              </div>

              <div>
                <div style={{ fontSize: '1rem', fontWeight: 700, color: '#1c1917' }}>{f.field_name}</div>
                {f.acreage && <div style={{ fontSize: '0.8125rem', color: '#78716c' }}>{f.acreage} acres</div>}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                {f.crop && (
                  <div style={{ display: 'flex', gap: '0.5rem', fontSize: '0.8125rem', color: '#57534e', alignItems: 'center' }}>
                    <Wheat size={14} color="#16a34a" />
                    <span>{f.crop}</span>
                  </div>
                )}
                {f.soil_type && (
                  <div style={{ display: 'flex', gap: '0.5rem', fontSize: '0.8125rem', color: '#57534e', alignItems: 'center' }}>
                    <span style={{ width: 14, textAlign: 'center', fontSize: '0.75rem' }}>🌱</span>
                    <span>{f.soil_type} soil</span>
                  </div>
                )}
                {f.irrigation_type && (
                  <div style={{ display: 'flex', gap: '0.5rem', fontSize: '0.8125rem', color: '#57534e', alignItems: 'center' }}>
                    <Droplets size={14} color="#2563eb" />
                    <span>{f.irrigation_type}</span>
                  </div>
                )}
              </div>

              {f.planting_date && (
                <div style={{ fontSize: '0.75rem', color: '#a8a29e' }}>
                  Planted: {new Date(f.planting_date).toLocaleDateString('en-IN')}
                </div>
              )}

              <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto', paddingTop: '0.5rem', borderTop: '1px solid #f5f5f4' }}>
                <Link to={`/fields/${f.id}`} className="btn btn-sm btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>
                  <Eye size={14} /> View
                </Link>
                <button onClick={() => {
                  if (window.confirm(`Delete "${f.field_name}"?`)) deleteMut.mutate(f.id);
                }} className="btn btn-sm btn-danger">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {fields.length > 0 && (
        <div className="card" style={{ marginTop: '1rem', padding: '0.875rem 1.25rem' }}>
          <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
            <div><span style={{ fontSize: '0.8125rem', color: '#78716c' }}>Total Fields: </span><strong>{fields.length}</strong></div>
            <div><span style={{ fontSize: '0.8125rem', color: '#78716c' }}>Total Area: </span><strong>{fields.reduce((s, f) => s + (f.acreage || 0), 0).toFixed(1)} acres</strong></div>
            <div><span style={{ fontSize: '0.8125rem', color: '#78716c' }}>Active: </span><strong>{fields.filter(f => f.status === 'active').length}</strong></div>
            <div><span style={{ fontSize: '0.8125rem', color: '#78716c' }}>Crops: </span><strong>{[...new Set(fields.filter(f => f.crop).map(f => f.crop))].join(', ') || 'None'}</strong></div>
          </div>
        </div>
      )}
    </div>
  );
}
