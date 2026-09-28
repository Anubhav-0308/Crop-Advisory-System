import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Cloud, Wind, Droplets, Eye, Sun, Umbrella } from 'lucide-react';
import { weatherApi, WeatherData, WeatherDay } from '../api/schemeApi';
import { useQuery as farmerQuery } from '@tanstack/react-query';
import { farmerApi } from '../api/farmerApi';

const weatherIcons: Record<string, string> = {
  sunny: '☀️', 'partly cloudy': '⛅', cloudy: '☁️',
  rainy: '🌧️', 'light rain': '🌦️', thunderstorm: '⛈️', foggy: '🌫️',
};

export default function Weather() {
  const { data: profile } = useQuery({ queryKey: ['profile'], queryFn: farmerApi.getProfile });
  const location = (profile as any)?.state || 'Punjab';

  const { data: weather, isLoading, refetch } = useQuery({
    queryKey: ['weather', location],
    queryFn: () => weatherApi.getCurrent(location),
    staleTime: 10 * 60 * 1000,
  });

  if (isLoading) return <div style={{ padding: '2rem', color: '#78716c' }}>Loading weather data...</div>;
  if (!weather) return <div style={{ color: '#dc2626' }}>Failed to load weather data.</div>;

  const w = weather as WeatherData;

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="page-title">Weather Forecast</h1>
          <p className="page-description">Current conditions and 5-day forecast for {w.location}</p>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={() => refetch()}>Refresh</button>
      </div>

      {/* Current Weather Hero */}
      <div className="card" style={{
        marginBottom: '1.25rem',
        background: 'linear-gradient(135deg, #1d4ed8 0%, #2563eb 40%, #60a5fa 100%)',
        color: 'white',
        border: 'none',
        padding: '2rem',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem' }}>
          <div>
            <div style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,0.7)', marginBottom: '0.25rem' }}>📍 {w.location}</div>
            <div style={{ fontSize: '5rem', fontWeight: 800, lineHeight: 1 }}>{w.temperature}°</div>
            <div style={{ fontSize: '1.25rem', color: 'rgba(255,255,255,0.9)', marginTop: '0.25rem' }}>{w.condition}</div>
            <div style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,0.7)', marginTop: '0.25rem' }}>Feels like {w.feels_like}°C</div>
          </div>
          <div style={{ fontSize: '6rem', lineHeight: 1 }}>
            {weatherIcons[w.condition?.toLowerCase()] || '🌤️'}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginTop: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.2)', paddingTop: '1.5rem' }}>
          {[
            { icon: Droplets, label: 'Humidity', value: `${w.humidity}%` },
            { icon: Wind, label: 'Wind', value: `${w.wind_speed} km/h ${w.wind_direction}` },
            { icon: Umbrella, label: 'Rainfall', value: `${w.rainfall} mm` },
            { icon: Sun, label: 'UV Index', value: w.uv_index },
          ].map(item => (
            <div key={item.label} style={{ textAlign: 'center' }}>
              <item.icon size={20} color="rgba(255,255,255,0.7)" style={{ margin: '0 auto 0.375rem', display: 'block' }} />
              <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.7)' }}>{item.label}</div>
              <div style={{ fontWeight: 700, fontSize: '0.9375rem', marginTop: '0.125rem' }}>{item.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 5-Day Forecast */}
      {w.forecast && w.forecast.length > 0 && (
        <div className="card" style={{ marginBottom: '1.25rem' }}>
          <div className="card-title" style={{ marginBottom: '1rem' }}>5-Day Forecast</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '0.75rem' }}>
            {w.forecast.map((day: WeatherDay) => (
              <div key={day.date} style={{
                textAlign: 'center',
                padding: '1rem 0.5rem',
                borderRadius: 10,
                background: '#f5f5f4',
                border: '1px solid #e7e5e4',
              }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#78716c', marginBottom: '0.5rem' }}>
                  {new Date(day.date).toLocaleDateString('en-IN', { weekday: 'short' })}
                </div>
                <div style={{ fontSize: '2rem', margin: '0.375rem 0' }}>
                  {weatherIcons[day.condition?.toLowerCase()] || '🌤️'}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#a8a29e', marginBottom: '0.25rem' }}>{day.condition}</div>
                <div style={{ fontWeight: 700, color: '#1c1917', fontSize: '0.9375rem' }}>{day.max_temp}°</div>
                <div style={{ color: '#a8a29e', fontSize: '0.8125rem' }}>{day.min_temp}°</div>
                {day.rainfall > 0 && (
                  <div style={{ fontSize: '0.6875rem', color: '#2563eb', marginTop: '0.375rem', fontWeight: 500 }}>
                    💧{day.rainfall}mm
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Agricultural Advisory */}
      <div className="card" style={{ background: '#fafaf9' }}>
        <div className="card-title" style={{ marginBottom: '1rem' }}>🌾 Agricultural Advisory</div>
        <div className="grid-2">
          {[
            {
              title: 'Irrigation Guidance',
              advice: w.rainfall > 5
                ? 'Rain is forecast. Reduce irrigation to prevent waterlogging.'
                : w.temperature > 35
                ? 'High temperature detected. Increase irrigation frequency.'
                : 'Normal irrigation schedule recommended.',
              icon: '💧', bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af',
            },
            {
              title: 'Pesticide Application',
              advice: w.humidity > 70
                ? 'High humidity — risk of fungal diseases. Monitor crops closely and consider preventive spray.'
                : 'Humidity levels normal. Regular monitoring sufficient.',
              icon: '🌿', bg: '#f0fdf4', border: '#bbf7d0', text: '#166534',
            },
            {
              title: 'Harvesting Conditions',
              advice: w.condition?.toLowerCase().includes('rain')
                ? 'Rain expected. Avoid harvesting for the next 24-48 hours if possible.'
                : 'Weather suitable for harvesting operations.',
              icon: '🌾', bg: '#fffbeb', border: '#fde68a', text: '#92400e',
            },
            {
              title: 'Soil Conditions',
              advice: w.rainfall > 10
                ? 'Heavy rain expected. Ensure proper drainage in fields.'
                : 'Soil conditions are favorable for field operations.',
              icon: '🌱', bg: '#fdf4ff', border: '#e9d5ff', text: '#6b21a8',
            },
          ].map(item => (
            <div key={item.title} style={{ padding: '1rem', background: item.bg, border: `1px solid ${item.border}`, borderRadius: 10 }}>
              <div style={{ fontSize: '0.875rem', fontWeight: 700, color: item.text, marginBottom: '0.375rem' }}>
                {item.icon} {item.title}
              </div>
              <p style={{ fontSize: '0.8125rem', color: item.text, lineHeight: 1.6, opacity: 0.9 }}>{item.advice}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
