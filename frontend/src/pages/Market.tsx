import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { TrendingUp, TrendingDown, Minus, RefreshCw } from 'lucide-react';
import { marketApi, MandiPrice } from '../api/marketApi';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Link } from 'react-router-dom';

export default function Market() {
  const [selectedCommodity, setSelectedCommodity] = useState<number | null>(null);
  const [selectedMandi, setSelectedMandi] = useState<number | null>(null);

  const { data: commodities = [] } = useQuery({ queryKey: ['commodities'], queryFn: marketApi.getCommodities });
  const { data: mandis = [] } = useQuery({ queryKey: ['mandis'], queryFn: () => marketApi.getMandis() });

  const { data: prices = [], isLoading: pricesLoading } = useQuery({
    queryKey: ['prices', selectedCommodity, selectedMandi],
    queryFn: () => marketApi.getPrices({ commodity_id: selectedCommodity ?? undefined, mandi_id: selectedMandi ?? undefined }),
  });

  const { data: history = [], isLoading: histLoading } = useQuery({
    queryKey: ['price-history', selectedCommodity, selectedMandi],
    queryFn: () => selectedCommodity && selectedMandi
      ? marketApi.getHistory(selectedCommodity, selectedMandi, 30)
      : Promise.resolve([]),
    enabled: !!(selectedCommodity && selectedMandi),
  });

  const { data: prediction } = useQuery({
    queryKey: ['prediction', selectedCommodity, selectedMandi],
    queryFn: () => selectedCommodity && selectedMandi
      ? marketApi.getPrediction(selectedCommodity, selectedMandi)
      : null,
    enabled: !!(selectedCommodity && selectedMandi),
  });

  const trendIcon = (trend?: string) => {
    if (trend === 'up') return <TrendingUp size={16} color="#dc2626" />;
    if (trend === 'down') return <TrendingDown size={16} color="#16a34a" />;
    return <Minus size={16} color="#78716c" />;
  };

  const chartData = history.map((p: MandiPrice) => ({
    date: new Date(p.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
    price: p.modal_price,
  })).reverse();

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="page-title">Market Intelligence</h1>
          <p className="page-description">Track mandi prices, trends, and AI-powered price predictions</p>
        </div>
        <Link to="/market/opportunity" className="btn btn-primary"><TrendingUp size={16} /> Find Best Mandi</Link>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div className="form-group" style={{ flex: 1, minWidth: 200 }}>
            <label className="form-label">Commodity</label>
            <select className="form-select" value={selectedCommodity ?? ''} onChange={e => setSelectedCommodity(e.target.value ? Number(e.target.value) : null)}>
              <option value="">All commodities</option>
              {commodities.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="form-group" style={{ flex: 1, minWidth: 200 }}>
            <label className="form-label">Mandi</label>
            <select className="form-select" value={selectedMandi ?? ''} onChange={e => setSelectedMandi(e.target.value ? Number(e.target.value) : null)}>
              <option value="">All mandis</option>
              {mandis.map((m: any) => <option key={m.id} value={m.id}>{m.name} ({m.state})</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Price Prediction Card */}
      {prediction && (
        <div className="card" style={{ marginBottom: '1.25rem', background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)', border: '1px solid #bbf7d0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#15803d', marginBottom: '0.25rem' }}>
                🤖 AI Price Prediction
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#1c1917' }}>
                ₹{prediction.predicted_price?.toFixed(0)}<span style={{ fontSize: '0.875rem', color: '#78716c', fontWeight: 400 }}>/quintal</span>
              </div>
              <div style={{ fontSize: '0.8125rem', color: '#57534e', marginTop: '0.25rem' }}>
                {prediction.commodity_name} at {prediction.mandi_name}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'flex-end' }}>
                {trendIcon(prediction.trend)}
                <span style={{ fontWeight: 700, fontSize: '1.125rem', color: prediction.trend === 'up' ? '#dc2626' : prediction.trend === 'down' ? '#16a34a' : '#78716c' }}>
                  {prediction.trend_percent > 0 ? '+' : ''}{prediction.trend_percent?.toFixed(1)}%
                </span>
              </div>
              <div style={{ fontSize: '0.75rem', color: '#78716c', marginTop: '0.25rem' }}>Confidence: {((prediction.confidence || 0) * 100).toFixed(0)}%</div>
            </div>
          </div>
        </div>
      )}

      <div className="grid-2" style={{ gap: '1.25rem' }}>
        {/* Price History Chart */}
        {selectedCommodity && selectedMandi && (
          <div className="card" style={{ gridColumn: '1 / -1' }}>
            <div className="card-title" style={{ marginBottom: '1rem' }}>
              30-Day Price History — {commodities.find((c: any) => c.id === selectedCommodity)?.name}
            </div>
            {histLoading ? (
              <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#a8a29e' }}>
                <RefreshCw size={20} style={{ animation: 'spin 1s linear infinite' }} />
              </div>
            ) : chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f4" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#a8a29e' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#a8a29e' }} tickFormatter={(v) => `₹${v}`} />
                  <Tooltip formatter={(v: number) => [`₹${v.toFixed(0)}`, 'Modal Price']} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                  <Line type="monotone" dataKey="price" stroke="#16a34a" strokeWidth={2.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p style={{ textAlign: 'center', color: '#a8a29e', padding: '2rem' }}>No history data available</p>
            )}
          </div>
        )}

        {/* Prices Table */}
        <div className="card" style={{ gridColumn: selectedCommodity && selectedMandi ? '1 / -1' : undefined }}>
          <div className="card-title" style={{ marginBottom: '1rem' }}>Current Prices</div>
          {pricesLoading ? (
            <p style={{ textAlign: 'center', color: '#a8a29e', padding: '1rem' }}>Loading prices...</p>
          ) : prices.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#a8a29e', padding: '2rem' }}>No price data found for the selected filters</p>
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Commodity</th>
                    <th>Mandi</th>
                    <th>State</th>
                    <th>Min Price</th>
                    <th>Max Price</th>
                    <th>Modal Price</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {prices.slice(0, 30).map((p: MandiPrice) => (
                    <tr key={p.id}>
                      <td style={{ fontWeight: 600 }}>{p.commodity_name}</td>
                      <td>{p.mandi_name}</td>
                      <td><span className="badge badge-gray">{p.mandi_name?.split(' ')[0]}</span></td>
                      <td>₹{p.min_price?.toFixed(0)}</td>
                      <td>₹{p.max_price?.toFixed(0)}</td>
                      <td style={{ fontWeight: 700, color: '#16a34a' }}>₹{p.modal_price?.toFixed(0)}</td>
                      <td style={{ color: '#a8a29e', fontSize: '0.8125rem' }}>{new Date(p.date).toLocaleDateString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
