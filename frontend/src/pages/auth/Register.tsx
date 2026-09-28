import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Sprout, Leaf, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../components/ui/Toast';

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().min(10, 'Enter a valid 10-digit mobile number').max(10, 'Enter a valid 10-digit mobile number'),
  email: z.string().email('Enter a valid email').optional().or(z.literal('')),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

type RegisterForm = z.infer<typeof registerSchema>;

export default function Register() {
  const { register: authRegister } = useAuth();
  const navigate = useNavigate();
  const { success, error } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterForm) => {
    setIsLoading(true);
    try {
      await authRegister(data.name, data.phone, data.password, data.email);
      success('Account created! Welcome to Cropvise.');
      navigate('/dashboard');
    } catch (err: any) {
      error(err?.response?.data?.detail || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-panel">
        <div className="auth-card">
          <div className="auth-header">
            <div className="auth-logo">
              <div style={{
                width: 40, height: 40,
                background: 'linear-gradient(135deg, #22c55e, #15803d)',
                borderRadius: 12,
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <Sprout size={22} color="white" />
              </div>
              <span style={{ fontSize: '1.25rem', fontWeight: 700, color: '#1c1917' }}>
                Crop<span style={{ color: '#16a34a' }}>vise</span>
              </span>
            </div>
            <h1 className="auth-title">Create your account</h1>
            <p className="auth-subtitle">Join Cropvise and farm smarter</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit(onSubmit)}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input {...register('name')} placeholder="Rajesh Kumar" className={`form-input ${errors.name ? 'error' : ''}`} />
              {errors.name && <span className="form-error">{errors.name.message}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Mobile Number</label>
              <input
                {...register('phone')}
                type="tel"
                placeholder="9876543210"
                className={`form-input ${errors.phone ? 'error' : ''}`}
                maxLength={10}
              />
              {errors.phone && <span className="form-error">{errors.phone.message}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Email Address <span style={{ color: '#a8a29e' }}>(optional)</span></label>
              <input {...register('email')} type="email" placeholder="rajesh@example.com" className={`form-input ${errors.email ? 'error' : ''}`} />
              {errors.email && <span className="form-error">{errors.email.message}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Minimum 6 characters"
                  className={`form-input ${errors.password ? 'error' : ''}`}
                  style={{ paddingRight: '2.5rem' }}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#a8a29e', display: 'flex' }}>
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <span className="form-error">{errors.password.message}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <input {...register('confirmPassword')} type="password" placeholder="Repeat password"
                className={`form-input ${errors.confirmPassword ? 'error' : ''}`} />
              {errors.confirmPassword && <span className="form-error">{errors.confirmPassword.message}</span>}
            </div>

            <button type="submit" className="btn btn-primary w-full" disabled={isLoading}
              style={{ marginTop: '0.5rem', justifyContent: 'center', padding: '0.625rem' }}>
              {isLoading ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.5)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                  Creating account...
                </span>
              ) : 'Create Account'}
            </button>
          </form>

          <div className="auth-footer">
            Already have an account? <Link to="/login">Sign in</Link>
          </div>
        </div>
      </div>

      <div className="auth-side-panel">
        <Leaf size={64} color="rgba(255,255,255,0.2)" style={{ marginBottom: '2rem' }} />
        <h2 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '1rem', letterSpacing: '-0.03em' }}>
          Everything a Farmer Needs
        </h2>
        <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.9375rem', lineHeight: 1.7, maxWidth: 360 }}>
          Cropvise gives you access to disease detection, market intelligence, fertilizer guidance, and government scheme discovery — all in one place.
        </p>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
