import React from 'react';
import { Link } from 'react-router-dom';
import { Sprout, Leaf, TrendingUp, FlaskConical, ShieldCheck, Cloud, Map, ArrowRight, CheckCircle } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const samplePriceData = [
  { date: 'Sep 1', wheat: 2180, rice: 1920 },
  { date: 'Sep 5', wheat: 2210, rice: 1940 },
  { date: 'Sep 10', wheat: 2250, rice: 1960 },
  { date: 'Sep 15', wheat: 2230, rice: 1980 },
  { date: 'Sep 20', wheat: 2290, rice: 2010 },
  { date: 'Sep 25', wheat: 2320, rice: 2050 },
  { date: 'Sep 30', wheat: 2360, rice: 2090 },
];

const features = [
  { icon: Leaf, title: 'Crop Disease Detection', description: 'Upload crop images and get instant disease diagnosis with recommended treatments.' },
  { icon: TrendingUp, title: 'Market Intelligence', description: 'Track real-time mandi prices and get AI-powered price predictions for better selling decisions.' },
  { icon: FlaskConical, title: 'Fertilizer Guidance', description: 'Get soil-specific NPK recommendations optimized for your crop and growth stage.' },
  { icon: ShieldCheck, title: 'Government Schemes', description: 'Discover eligible subsidies, insurance, and credit schemes personalized to your profile.' },
  { icon: Cloud, title: 'Weather Insights', description: 'Access hyper-local weather forecasts and alerts tailored to your farm location.' },
  { icon: Map, title: 'Field Management', description: 'Track all your fields, crops, and agricultural history in one organized dashboard.' },
];

const steps = [
  { step: '01', title: 'Create Your Profile', description: 'Register and fill in your farming details — state, crops, land size, and soil type.' },
  { step: '02', title: 'Add Your Fields', description: 'Map out your agricultural fields and track each crop independently.' },
  { step: '03', title: 'Track Crops & Markets', description: 'Monitor crop health, market prices, weather, and get tailored recommendations.' },
  { step: '04', title: 'Make Better Decisions', description: 'Use data-driven insights to increase yield, reduce costs, and maximize profit.' },
];

export default function Landing() {
  return (
    <div style={{ overflowX: 'hidden' }}>
      {/* Navbar */}
      <nav className="landing-nav">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
          <div style={{
            width: 34, height: 34,
            background: 'linear-gradient(135deg, #22c55e, #15803d)',
            borderRadius: 10,
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <Sprout size={18} color="white" />
          </div>
          <span style={{ fontWeight: 700, fontSize: '1.125rem', color: '#1c1917' }}>
            Crop<span style={{ color: '#16a34a' }}>vise</span>
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <nav style={{ display: 'flex', gap: '1.75rem' }}>
            {['Features', 'How It Works', 'Market Intelligence', 'Schemes'].map(item => (
              <a key={item} href={`#${item.toLowerCase().replace(' ', '-')}`}
                style={{ fontSize: '0.875rem', color: '#57534e', fontWeight: 500, textDecoration: 'none' }}>
                {item}
              </a>
            ))}
          </nav>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Link to="/login" className="btn btn-secondary btn-sm">Login</Link>
            <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero-section" id="home">
        <div className="hero-content">
          <div>
            <div className="hero-badge">
              <Sprout size={14} />
              Smart Agriculture Platform
            </div>
            <h1 className="hero-title">
              Smart Decisions for<br />
              <span className="highlight">Better Farming</span>
            </h1>
            <p className="hero-subtitle">
              Cropvise helps Indian farmers manage their crops, monitor market prices, discover government schemes, and get actionable agricultural insights — all in one platform.
            </p>
            <div className="hero-actions">
              <Link to="/register" className="btn btn-primary btn-lg">
                Get Started Free <ArrowRight size={18} />
              </Link>
              <a href="#features" className="btn btn-outline btn-lg">
                Explore Features
              </a>
            </div>
            <div style={{ marginTop: '2rem', display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
              {['Crop Disease Analysis', 'Market Price Tracking', 'Gov. Scheme Finder'].map(f => (
                <div key={f} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8125rem', color: '#57534e' }}>
                  <CheckCircle size={15} color="#16a34a" />
                  {f}
                </div>
              ))}
            </div>
          </div>

          {/* Hero Visual */}
          <div style={{
            background: '#fff',
            borderRadius: 20,
            padding: '1.5rem',
            boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
            border: '1px solid #e7e5e4',
          }}>
            <div style={{ marginBottom: '1rem' }}>
              <p style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#57534e', marginBottom: 4 }}>
                Market Price Trend — Wheat & Rice (₹/quintal)
              </p>
              <p style={{ fontSize: '0.75rem', color: '#a8a29e' }}>September 2026</p>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={samplePriceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f4" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#a8a29e' }} />
                <YAxis tick={{ fontSize: 11, fill: '#a8a29e' }} />
                <Tooltip
                  contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e7e5e4' }}
                  formatter={(value: number) => [`₹${value}`, '']}
                />
                <Line type="monotone" dataKey="wheat" stroke="#16a34a" strokeWidth={2.5} dot={false} name="Wheat" />
                <Line type="monotone" dataKey="rice" stroke="#f59e0b" strokeWidth={2.5} dot={false} name="Rice" />
              </LineChart>
            </ResponsiveContainer>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '0.75rem' }}>
              {[{label: 'Wheat', color: '#16a34a', value: '₹2,360'}, {label: 'Rice', color: '#f59e0b', value: '₹2,090'}].map(d => (
                <div key={d.label} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8125rem' }}>
                  <div style={{ width: 10, height: 10, borderRadius: 50, background: d.color }} />
                  <span style={{ color: '#57534e' }}>{d.label}:</span>
                  <span style={{ fontWeight: 600, color: '#1c1917' }}>{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="feature-section" id="features">
        <div className="section-header">
          <div className="section-label">Platform Features</div>
          <h2 className="section-title">Everything You Need to Farm Smarter</h2>
          <p className="section-description">
            From disease detection to market analytics, Cropvise provides comprehensive tools designed specifically for Indian farmers.
          </p>
        </div>
        <div className="features-grid">
          {features.map((f) => (
            <div key={f.title} className="feature-card">
              <div className="feature-icon">
                <f.icon size={22} />
              </div>
              <h3 className="feature-title">{f.title}</h3>
              <p className="feature-description">{f.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section style={{ padding: '5rem 2rem', background: '#fafaf9' }} id="how-it-works">
        <div className="section-header">
          <div className="section-label">How It Works</div>
          <h2 className="section-title">Start in Minutes</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', maxWidth: 1100, margin: '0 auto' }}>
          {steps.map((s, i) => (
            <div key={s.step} style={{ textAlign: 'center', padding: '1.5rem 1rem' }}>
              <div style={{
                width: 56, height: 56,
                borderRadius: '50%',
                background: i === 0 ? 'linear-gradient(135deg, #22c55e, #15803d)' : '#fff',
                border: '2px solid',
                borderColor: i === 0 ? 'transparent' : '#e7e5e4',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 1rem',
                fontSize: '1.125rem', fontWeight: 700,
                color: i === 0 ? 'white' : '#78716c',
              }}>
                {s.step}
              </div>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#1c1917', marginBottom: '0.5rem' }}>{s.title}</h3>
              <p style={{ fontSize: '0.875rem', color: '#78716c', lineHeight: 1.6 }}>{s.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{
        padding: '5rem 2rem',
        background: 'linear-gradient(135deg, #166534 0%, #15803d 100%)',
        textAlign: 'center',
      }}>
        <h2 style={{ fontSize: '2rem', fontWeight: 700, color: '#fff', marginBottom: '1rem', letterSpacing: '-0.03em' }}>
          Ready to Transform Your Farming?
        </h2>
        <p style={{ color: '#bbf7d0', fontSize: '1rem', marginBottom: '2rem' }}>
          Join thousands of farmers making smarter decisions with Cropvise.
        </p>
        <Link to="/register" className="btn btn-lg" style={{
          background: '#fff',
          color: '#166534',
          fontWeight: 600,
        }}>
          Start for Free <ArrowRight size={18} />
        </Link>
      </section>

      {/* Footer */}
      <footer style={{
        background: '#1c1917',
        color: '#a8a29e',
        padding: '2rem',
        textAlign: 'center',
        fontSize: '0.875rem',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          <div style={{
            width: 28, height: 28,
            background: 'linear-gradient(135deg, #22c55e, #15803d)',
            borderRadius: 8,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Sprout size={15} color="white" />
          </div>
          <span style={{ fontWeight: 700, color: '#fff', fontSize: '1rem' }}>Cropvise</span>
        </div>
        <p style={{ marginBottom: '0.5rem' }}>Smart Decisions for Better Farming</p>
        <p style={{ color: '#57534e' }}>© 2026 Cropvise. All rights reserved.</p>
      </footer>
    </div>
  );
}
