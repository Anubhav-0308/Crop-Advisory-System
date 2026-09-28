import React, { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { TrendingUp, MapPin, ArrowLeft, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { marketApi, MandiOpportunity } from '../api/marketApi';
import { useToast } from '../components/ui/Toast';
import { useQuery as rq } from '@tanstack/react-query';

export default function MarketOpportunity() {
  const { error } = useToast();
  const [result, setResult] = useState<any>(null);
  const [form, setForm] = useState({ commodity_id: '', quantity_quintals: '', origin_lat: '30.9010', origin_lon: '75.8573' });

  const { data: commodities = [] } = useQuery({ queryKey: ['commodities'], queryFn: marketApi.getCommodities });

  const calcMut = useMutation({
    mutationFn: () => {
      if (!form.commodity_id || !form.quantity_quintals) throw new Error('Please fill all required fields');
      return marketApi.calculateOpportunity({
        commodity_id: parseInt(form.commodity_id),
        quantity_quintals: parseFloat(form.quantity_quintals),
        origin_lat: parseFloat(form.origin_lat),
        origin_lon: parseFloat(form.origin_lon),
      });
    },
    onSuccess: setResult,
    onError: (err: any) => error(err?.response?.data?.detail || err.message || 'Failed to calculate'),
  });

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/market" className="btn btn-sm btn-secondary" style={{ marginBottom: '1rem', display: 'inline-flex' }}>
          <ArrowLeft size={14} /> Back to Market
        </Link>
        <h1 className="page-title">Market Opportunity Finder</h1>
        <p className="page-description">Find the best mandi to sell your crop with maximum net return</p>
      </div>

      <div className="grid-2" style={{ gap: '1.5rem' }}>
        <div className="card" style={{ height: 'fit-content' }}>
          <div className="card-title" style={{ marginBottom: '1rem' }}>Your Produce Details</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
            <div className="form-group">
              <label className="form-label">Commodity *</label>
              <select className="form-select" value={form.commodity_id} onChange={e => setForm(p => ({...p, commodity_id: e.target.value}))}>
                <option value="">Select commodity...</option>
                {commodities.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Quantity (quintals) *</label>
              <input type="number" min="0.1" step="0.1" className="form-input" value={form.quantity_quintals} onChange={e => setForm(p => ({...p, quantity_quintals: e.target.value}))} placeholder="e.g. 50" />
            </div>
            <div style={{ padding: '0.75rem', background: '#f5f5f4', borderRadius: 8 }}>
              <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#57534e', marginBottom: '0.5rem' }}>📍 Your Farm Location</div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Latitude</label>
                  <input type="number" step="0.0001" className="form-input" value={form.origin_lat} onChange={e => setForm(p => ({...p, origin_lat: e.target.value}))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Longitude</label>
                  <input type="number" step="0.0001" className="form-input" value={form.origin_lon} onChange={e => setForm(p => ({...p, origin_lon: e.target.value}))} />
                </div>
              </div>
            </div>
            <button className="btn btn-primary" onClick={() => calcMut.mutate()} disabled={calcMut.isPending} style={{ justifyContent: 'center' }}>
              {calcMut.isPending ? 'Calculating...' : <><TrendingUp size={16} /> Find Best Mandi</>}
            </button>
          </div>
        </div>

        <div>
          {result ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {/* Recommendation Banner */}
              <div className="card" style={{ background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)', border: '1px solid #bbf7d0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <Star size={18} color="#d97706" fill="#d97706" />
                  <span style={{ fontWeight: 700, color: '#15803d', fontSize: '0.9375rem' }}>Best Option: {result.recommended_mandi}</span>
                </div>
                <p style={{ fontSize: '0.875rem', color: '#166534', lineHeight: 1.6 }}>{result.recommendation_reason}</p>
              </div>

              {/* Opportunities List */}
              <div className="card">
                <div className="card-title" style={{ marginBottom: '1rem' }}>All Mandis ({result.opportunities?.length})</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                  {result.opportunities?.map((opp: MandiOpportunity) => (
                    <div key={opp.mandi_id} style={{
                      padding: '0.875rem',
                      borderRadius: 10,
                      border: `1.5px solid ${opp.is_recommended ? '#22c55e' : '#e7e5e4'}`,
                      background: opp.is_recommended ? '#f0fdf4' : '#fafaf9',
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          {opp.is_recommended && <Star size={14} color="#d97706" fill="#d97706" />}
                          <span style={{ fontWeight: 700, color: '#1c1917' }}>{opp.mandi_name}</span>
                        </div>
                        <span className={`badge ${opp.is_recommended ? 'badge-green' : 'badge-gray'}`}>
                          {opp.is_recommended ? 'Best' : `${opp.distance_km} km`}
                        </span>
                      </div>
                      <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.8125rem', flexWrap: 'wrap' }}>
                        <div><span style={{ color: '#78716c' }}>Price: </span><strong>₹{opp.modal_price?.toFixed(0)}</strong></div>
                        <div><span style={{ color: '#78716c' }}>Revenue: </span><strong style={{ color: '#16a34a' }}>₹{opp.estimated_revenue?.toLocaleString('en-IN', {maximumFractionDigits: 0})}</strong></div>
                        <div><span style={{ color: '#78716c' }}>Transport: </span><strong style={{ color: '#dc2626' }}>-₹{opp.transport_cost?.toLocaleString('en-IN', {maximumFractionDigits: 0})}</strong></div>
                        <div><span style={{ color: '#78716c' }}>Net: </span><strong style={{ color: opp.is_recommended ? '#16a34a' : '#44403c' }}>₹{opp.net_revenue?.toLocaleString('en-IN', {maximumFractionDigits: 0})}</strong></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="card">
              <div className="empty-state">
                <div className="empty-state-icon"><MapPin size={28} /></div>
                <p className="empty-state-title">No results yet</p>
                <p className="empty-state-description">Fill in your produce details to find the most profitable mandi</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
