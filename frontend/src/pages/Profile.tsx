import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { User, Save, Phone, Mail } from 'lucide-react';
import { farmerApi, FarmerProfile } from '../api/farmerApi';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../components/ui/Toast';

const STATES = ['Andhra Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'];
const SOILS = ['Loamy', 'Clay', 'Sandy', 'Sandy Loam', 'Clay Loam', 'Black', 'Red', 'Silt Loam'];
const CROPS = ['Wheat', 'Rice', 'Maize', 'Cotton', 'Groundnut', 'Mustard', 'Sugarcane', 'Tomato', 'Onion', 'Potato', 'Chili', 'Soybean'];
const IRRIGATION = ['Canal', 'Drip', 'Sprinkler', 'Borewell', 'Rainfed', 'Flood'];

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const qc = useQueryClient();
  const { success, error } = useToast();
  const [saving, setSaving] = useState(false);

  const { data: profile, isLoading } = useQuery({ queryKey: ['profile'], queryFn: farmerApi.getProfile });

  const [form, setForm] = useState<Partial<FarmerProfile>>({});
  const [userForm, setUserForm] = useState({ 
    name: user?.name || '', 
    phone: user?.phone || '', 
    email: user?.email || '' 
  });
  
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const updateProfile = useMutation({
    mutationFn: async () => {
      setSaving(true);
      await farmerApi.updateProfile({
        ...form,
        full_name: userForm.name,
        phone: userForm.phone,
        email: userForm.email
      });
      await refreshUser();
      qc.invalidateQueries({ queryKey: ['profile'] });
    },
    onSuccess: () => { success('Profile updated successfully!'); setSaving(false); },
    onError: () => { error('Failed to update profile.'); setSaving(false); },
  });

  React.useEffect(() => {
    if (profile) {
      setForm({
        state: profile.state, district: profile.district, village: profile.village,
        land_size: profile.land_size, soil_type: profile.soil_type,
        primary_crop: profile.primary_crop, irrigation_type: profile.irrigation_type,
        gender: profile.gender, date_of_birth: profile.date_of_birth,
      });
    }
  }, [profile]);

  React.useEffect(() => {
    if (user) {
      setUserForm({ name: user.name || '', phone: user.phone || '', email: user.email || '' });
    }
  }, [user]);

  if (isLoading) return <div style={{ padding: '2rem', color: '#78716c' }}>Loading profile...</div>;

  const initials = user?.name ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : 'U';

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      try {
        setUploadingAvatar(true);
        await farmerApi.uploadAvatar(e.target.files[0]);
        await refreshUser();
        qc.invalidateQueries({ queryKey: ['profile'] });
        success('Avatar updated successfully!');
      } catch (err) {
        error('Failed to update avatar');
      } finally {
        setUploadingAvatar(false);
      }
    }
  };

  const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';
  const backendUrl = apiBase.replace('/api/v1', '');

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">My Profile</h1>
        <p className="page-description">Manage your account and farming details</p>
      </div>

      <div className="grid-2" style={{ gap: '1.5rem', alignItems: 'flex-start' }}>
        {/* Account Info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="card">
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: '1px solid #f5f5f4' }}>
              <label style={{ cursor: uploadingAvatar ? 'not-allowed' : 'pointer', position: 'relative' }}>
                <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleAvatarChange} disabled={uploadingAvatar} />
                {user?.avatar_url ? (
                  <img 
                    src={user.avatar_url.startsWith('http') ? user.avatar_url : `${backendUrl}${user.avatar_url}`} 
                    alt="Avatar" 
                    style={{ width: 72, height: 72, borderRadius: '50%', objectFit: 'cover', marginBottom: '0.875rem', opacity: uploadingAvatar ? 0.5 : 1 }} 
                  />
                ) : (
                  <div style={{
                    width: 72, height: 72, borderRadius: '50%',
                    background: 'linear-gradient(135deg, #22c55e, #15803d)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '1.5rem', fontWeight: 700, color: 'white', marginBottom: '0.875rem',
                    opacity: uploadingAvatar ? 0.5 : 1
                  }}>{initials}</div>
                )}
              </label>
              <div style={{ fontWeight: 700, fontSize: '1.125rem', color: '#1c1917' }}>{user?.name}</div>
              <div style={{ fontSize: '0.8125rem', color: '#a8a29e', textTransform: 'capitalize' }}>{user?.role}</div>
            </div>

            <div className="card-title" style={{ marginBottom: '1rem' }}>Account Information</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="form-input" value={userForm.name} onChange={e => setUserForm(p => ({...p, name: e.target.value}))} />
              </div>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={15} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#a8a29e' }} />
                  <input className="form-input" value={userForm.email} onChange={e => setUserForm(p => ({...p, email: e.target.value}))} placeholder="Enter your email" style={{ paddingLeft: '2.25rem' }} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input className="form-input" value={userForm.phone} onChange={e => setUserForm(p => ({...p, phone: e.target.value}))} placeholder="9876543210" />
              </div>
            </div>
          </div>
        </div>

        {/* Farmer Profile */}
        <div className="card">
          <div className="card-title" style={{ marginBottom: '1rem' }}>Farmer Profile</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">State</label>
                <select className="form-select" value={form.state || ''} onChange={e => setForm(p => ({...p, state: e.target.value}))}>
                  <option value="">Select state...</option>
                  {STATES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">District</label>
                <input className="form-input" value={form.district || ''} onChange={e => setForm(p => ({...p, district: e.target.value}))} placeholder="e.g. Amritsar" />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Village</label>
              <input className="form-input" value={form.village || ''} onChange={e => setForm(p => ({...p, village: e.target.value}))} placeholder="e.g. Jandiala Guru" />
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Gender</label>
                <select className="form-select" value={form.gender || ''} onChange={e => setForm(p => ({...p, gender: e.target.value}))}>
                  <option value="">Select...</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Date of Birth</label>
                <input type="date" className="form-input" value={form.date_of_birth?.split('T')[0] || ''} onChange={e => setForm(p => ({...p, date_of_birth: e.target.value}))} />
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Total Land (acres)</label>
                <input type="number" step="0.1" className="form-input" value={form.land_size || ''} onChange={e => setForm(p => ({...p, land_size: parseFloat(e.target.value) || undefined}))} placeholder="e.g. 5.5" />
              </div>
              <div className="form-group">
                <label className="form-label">Primary Crop</label>
                <select className="form-select" value={form.primary_crop || ''} onChange={e => setForm(p => ({...p, primary_crop: e.target.value}))}>
                  <option value="">Select crop...</option>
                  {CROPS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Soil Type</label>
                <select className="form-select" value={form.soil_type || ''} onChange={e => setForm(p => ({...p, soil_type: e.target.value}))}>
                  <option value="">Select soil...</option>
                  {SOILS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Irrigation Type</label>
                <select className="form-select" value={form.irrigation_type || ''} onChange={e => setForm(p => ({...p, irrigation_type: e.target.value}))}>
                  <option value="">Select...</option>
                  {IRRIGATION.map(i => <option key={i} value={i}>{i}</option>)}
                </select>
              </div>
            </div>

            <button className="btn btn-primary" onClick={() => updateProfile.mutate()} disabled={saving} style={{ justifyContent: 'center', marginTop: '0.5rem' }}>
              {saving ? 'Saving...' : <><Save size={16} /> Save Profile</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
