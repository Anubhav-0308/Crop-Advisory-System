import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { FlaskConical, Leaf, Clock } from 'lucide-react';
import { fertilizerApi, FertilizerRecommendation } from '../api/diseaseApi';
import { farmerApi } from '../api/farmerApi';
import { useToast } from '../components/ui/Toast';

const CROPS = ['Wheat', 'Rice', 'Maize', 'Cotton', 'Groundnut', 'Mustard', 'Tomato', 'Potato', 'Onion', 'Chili', 'Sugarcane', 'Soybean'];
const SOILS = ['Loamy', 'Clay', 'Sandy', 'Sandy Loam', 'Clay Loam', 'Black', 'Red', 'Silt Loam'];
const STAGES = ['Sowing/Pre-sowing', 'Germination', 'Vegetative', 'Flowering', 'Fruiting', 'Grain Filling', 'Maturity'];

export default function Fertilizer() {
  const { success, error } = useToast();
  const [result, setResult] = useState<FertilizerRecommendation | null>(null);
  const [form, setForm] = useState({ crop: '', soil_type: '', growth_stage: '', field_id: '' });

  const { data: fields = [] } = useQuery({ queryKey: ['fields'], queryFn: farmerApi.getFields });
  const { data: history = [], refetch: refetchHistory } = useQuery({ queryKey: ['fertilizer-history'], queryFn: fertilizerApi.getHistory });

  const recommendMut = useMutation({
    mutationFn: () => {
      if (!form.crop || !form.soil_type || !form.growth_stage) throw new Error('Please fill all required fields');
      return fertilizerApi.recommend({
        crop: form.crop, soil_type: form.soil_type, growth_stage: form.growth_stage,
        field_id: form.field_id ? parseInt(form.field_id) : undefined,
      });
    },
    onSuccess: (data) => { setResult(data); refetchHistory(); success('Recommendation generated!'); },
    onError: (err: any) => error(err.message || 'Failed to get recommendation.'),
  });

  const npkBar = (value: number, max: number, color: string) => (
    <div style={{ flex: 1 }}>
      <div style={{ height: 8, background: '#e7e5e4', borderRadius: 4, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${Math.min((value / max) * 100, 100)}%`, background: color, borderRadius: 4, transition: 'width 0.5s ease' }} />
      </div>
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Fertilizer Recommendations</h1>
        <p className="page-description">Get NPK recommendations tailored to your crop, soil, and growth stage</p>
      </div>

      <div className="grid-2" style={{ gap: '1.5rem' }}>
        {/* Form */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="card">
            <div className="card-title" style={{ marginBottom: '1rem' }}>Get Recommendation</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              <div className="form-group">
                <label className="form-label">Crop *</label>
                <select className="form-select" value={form.crop} onChange={e => setForm(p => ({...p, crop: e.target.value}))}>
                  <option value="">Select crop...</option>
                  {CROPS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Soil Type *</label>
                <select className="form-select" value={form.soil_type} onChange={e => setForm(p => ({...p, soil_type: e.target.value}))}>
                  <option value="">Select soil type...</option>
                  {SOILS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Growth Stage *</label>
                <select className="form-select" value={form.growth_stage} onChange={e => setForm(p => ({...p, growth_stage: e.target.value}))}>
                  <option value="">Select stage...</option>
                  {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Field <span style={{ color: '#a8a29e' }}>(optional)</span></label>
                <select className="form-select" value={form.field_id} onChange={e => setForm(p => ({...p, field_id: e.target.value}))}>
                  <option value="">Select field...</option>
                  {fields.map((f: any) => <option key={f.id} value={f.id}>{f.field_name}</option>)}
                </select>
              </div>
              <button className="btn btn-primary" onClick={() => recommendMut.mutate()} disabled={recommendMut.isPending} style={{ justifyContent: 'center' }}>
                {recommendMut.isPending ? 'Generating...' : <><FlaskConical size={16} /> Get Recommendation</>}
              </button>
            </div>
          </div>

          <div className="card" style={{ background: '#fffbeb', border: '1px solid #fde68a' }}>
            <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#92400e', marginBottom: '0.5rem' }}>🌱 Application Tips</div>
            <ul style={{ fontSize: '0.8125rem', color: '#78350f', lineHeight: 1.8, paddingLeft: '1rem', margin: 0 }}>
              <li>Apply urea (N) in 2-3 splits for best results</li>
              <li>DAP provides both Phosphorus and Nitrogen</li>
              <li>Potash improves crop quality and disease resistance</li>
              <li>Soil test before applying for highest accuracy</li>
            </ul>
          </div>
        </div>

        {/* Results */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {result ? (
            <div className="card">
              <div className="card-title" style={{ marginBottom: '1rem' }}>NPK Recommendation</div>
              <div style={{ display: 'flex', justifyContent: 'space-around', marginBottom: '1.25rem' }}>
                {[
                  { label: 'Nitrogen (N)', value: result.nitrogen, unit: 'kg/acre', color: '#16a34a', bg: '#dcfce7' },
                  { label: 'Phosphorus (P)', value: result.phosphorus, unit: 'kg/acre', color: '#d97706', bg: '#fef3c7' },
                  { label: 'Potassium (K)', value: result.potassium, unit: 'kg/acre', color: '#2563eb', bg: '#dbeafe' },
                ].map(npk => (
                  <div key={npk.label} style={{ textAlign: 'center', padding: '1rem', borderRadius: 12, background: npk.bg, flex: 1, margin: '0 0.25rem' }}>
                    <div style={{ fontSize: '1.75rem', fontWeight: 800, color: npk.color }}>{npk.value}</div>
                    <div style={{ fontSize: '0.6875rem', color: npk.color, fontWeight: 500 }}>{npk.unit}</div>
                    <div style={{ fontSize: '0.75rem', color: '#57534e', marginTop: '0.25rem', fontWeight: 600 }}>{npk.label}</div>
                  </div>
                ))}
              </div>

              {/* Bars */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem', marginBottom: '1rem' }}>
                {[
                  { label: 'N', value: result.nitrogen || 0, max: 100, color: '#16a34a' },
                  { label: 'P', value: result.phosphorus || 0, max: 80, color: '#d97706' },
                  { label: 'K', value: result.potassium || 0, max: 80, color: '#2563eb' },
                ].map(bar => (
                  <div key={bar.label} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span style={{ fontSize: '0.8125rem', fontWeight: 700, width: 16, color: bar.color }}>{bar.label}</span>
                    {npkBar(bar.value, bar.max, bar.color)}
                    <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#44403c', width: 36, textAlign: 'right' }}>{bar.value}</span>
                  </div>
                ))}
              </div>

              {result.recommendation && (
                <div style={{ padding: '0.875rem', background: '#f0fdf4', borderRadius: 8, borderLeft: '3px solid #22c55e' }}>
                  <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#15803d', marginBottom: '0.375rem' }}>📋 Application Guide</div>
                  <p style={{ fontSize: '0.875rem', color: '#166534', lineHeight: 1.6 }}>{result.recommendation}</p>
                </div>
              )}
            </div>
          ) : (
            <div className="card">
              <div className="empty-state">
                <div className="empty-state-icon"><FlaskConical size={28} /></div>
                <p className="empty-state-title">No recommendation yet</p>
                <p className="empty-state-description">Fill in your crop details to get NPK recommendations</p>
              </div>
            </div>
          )}

          {/* History */}
          <div className="card">
            <div className="card-title" style={{ marginBottom: '0.875rem' }}>Recent Recommendations</div>
            {history.length === 0 ? (
              <p style={{ fontSize: '0.8125rem', color: '#a8a29e', textAlign: 'center', padding: '1rem' }}>No recommendations yet</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: 300, overflowY: 'auto' }}>
                {history.map((h: FertilizerRecommendation) => (
                  <div key={h.id} style={{ padding: '0.75rem', borderRadius: 8, background: '#fafaf9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>{h.crop} — {h.growth_stage}</div>
                      <div style={{ fontSize: '0.75rem', color: '#a8a29e', display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                        <Clock size={10} /> {new Date(h.created_at).toLocaleDateString('en-IN')}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.8125rem', fontWeight: 600 }}>
                      <span style={{ color: '#16a34a' }}>N:{h.nitrogen}</span>
                      <span style={{ color: '#d97706' }}>P:{h.phosphorus}</span>
                      <span style={{ color: '#2563eb' }}>K:{h.potassium}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
