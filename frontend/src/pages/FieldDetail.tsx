import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Map, Wheat, Droplets, Calendar, Trash2, Edit } from 'lucide-react';
import { farmerApi } from '../api/farmerApi';
import { useToast } from '../components/ui/Toast';

export default function FieldDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { success, error } = useToast();

  const { data: field, isLoading } = useQuery({
    queryKey: ['field', id],
    queryFn: () => farmerApi.getField(id as string),
  });

  const deleteMut = useMutation({
    mutationFn: () => farmerApi.deleteField(id as string),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['fields'] }); success('Field deleted.'); navigate('/fields'); },
    onError: () => error('Failed to delete field.'),
  });

  if (isLoading) return <div style={{ padding: '2rem', color: '#78716c' }}>Loading...</div>;
  if (!field) return <div style={{ color: '#dc2626' }}>Field not found.</div>;

  const info = [
    { label: 'Crop', value: field.crop || '—', icon: Wheat },
    { label: 'Area', value: field.acreage ? `${field.acreage} acres` : '—', icon: Map },
    { label: 'Soil Type', value: field.soil_type || '—', icon: null },
    { label: 'Irrigation', value: field.irrigation_type || '—', icon: Droplets },
    { label: 'Planting Date', value: field.planting_date ? new Date(field.planting_date).toLocaleDateString('en-IN') : '—', icon: Calendar },
    { label: 'Status', value: field.status, icon: null },
    { label: 'Coordinates', value: (field.latitude && field.longitude) ? `${field.latitude.toFixed(3)}, ${field.longitude.toFixed(3)}` : '—', icon: null },
    { label: 'Added On', value: new Date(field.created_at).toLocaleDateString('en-IN'), icon: null },
  ];

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/fields" className="btn btn-sm btn-secondary" style={{ marginBottom: '1rem', display: 'inline-flex' }}>
          <ArrowLeft size={14} /> Back to Fields
        </Link>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 className="page-title">{field.field_name}</h1>
            <p className="page-description">{field.crop ? `Currently growing ${field.crop}` : 'No crop assigned'}</p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Link to={`/fields/new?edit=${id}`} className="btn btn-secondary btn-sm"><Edit size={14} /> Edit</Link>
            <button onClick={() => { if (window.confirm('Delete this field?')) deleteMut.mutate(); }} className="btn btn-danger btn-sm">
              <Trash2 size={14} /> Delete
            </button>
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ gap: '1.25rem' }}>
        <div className="card">
          <div className="card-title" style={{ marginBottom: '1rem' }}>Field Information</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {info.map(item => (
              <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.625rem 0', borderBottom: '1px solid #f5f5f4' }}>
                <span style={{ fontSize: '0.875rem', color: '#78716c' }}>{item.label}</span>
                <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#1c1917', textTransform: item.label === 'Status' ? 'capitalize' : 'none' }}>
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="card">
            <div className="card-title" style={{ marginBottom: '0.75rem' }}>Quick Actions</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <Link to={`/crop-health?field=${id}`} className="btn btn-secondary" style={{ justifyContent: 'flex-start' }}>
                🌱 Analyze Crop Health
              </Link>
              <Link to={`/fertilizer?field=${id}`} className="btn btn-secondary" style={{ justifyContent: 'flex-start' }}>
                🧪 Get Fertilizer Recommendation
              </Link>
              <Link to="/weather" className="btn btn-secondary" style={{ justifyContent: 'flex-start' }}>
                🌤️ Check Weather Forecast
              </Link>
            </div>
          </div>
          {field.latitude && field.longitude && (
            <div className="card">
              <div className="card-title" style={{ marginBottom: '0.75rem' }}>Location</div>
              <div style={{ background: '#f0fdf4', borderRadius: 8, padding: '1rem', textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>📍</div>
                <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#1c1917' }}>
                  {field.latitude.toFixed(4)}°N, {field.longitude.toFixed(4)}°E
                </div>
                <div style={{ fontSize: '0.75rem', color: '#78716c', marginTop: '0.25rem' }}>GPS Coordinates</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
