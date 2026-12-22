import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Sprout, Leaf, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useToast } from '../../components/ui/Toast';
import LanguageSwitcher from '../../components/LanguageSwitcher';

interface RegisterForm {
  name: string;
  phone: string;
  email?: string;
  password: string;
  confirmPassword: string;
}

export default function Register() {
  const { register: authRegister } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { success, error } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const registerSchema = useMemo(
    () =>
      z
        .object({
          name: z.string().min(2, t('nameValidation')),
          phone: z
            .string()
            .min(10, t('phoneValidation'))
            .max(10, t('phoneValidation')),
          email: z.string().email(t('emailValidation')).optional().or(z.literal('')),
          password: z.string().min(6, t('passwordValidation')),
          confirmPassword: z.string(),
        })
        .refine((d) => d.password === d.confirmPassword, {
          message: t('passwordsMismatch'),
          path: ['confirmPassword'],
        }),
    [t]
  );

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterForm) => {
    setIsLoading(true);
    try {
      await authRegister(data.name, data.phone, data.password, data.email);
      success(t('registerSuccess'));
      navigate('/dashboard');
    } catch (err: any) {
      error(err?.response?.data?.message || err?.response?.data?.detail || err?.message || t('registerFailed'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-panel">
        <div className="auth-card">
          <div style={{ marginBottom: '1.25rem' }}>
            <LanguageSwitcher />
          </div>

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
            <h1 className="auth-title">{t('createAccountTitle')}</h1>
            <p className="auth-subtitle">{t('createAccountSubtitle')}</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit(onSubmit)}>
            <div className="form-group">
              <label className="form-label">{t('fullName')}</label>
              <input {...register('name')} placeholder="Rajesh Kumar" className={`form-input ${errors.name ? 'error' : ''}`} />
              {errors.name && <span className="form-error">{errors.name.message}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">{t('mobileNumber')}</label>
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
              <label className="form-label">{t('emailAddress')} <span style={{ color: '#a8a29e' }}>{t('optional')}</span></label>
              <input {...register('email')} type="email" placeholder="rajesh@example.com" className={`form-input ${errors.email ? 'error' : ''}`} />
              {errors.email && <span className="form-error">{errors.email.message}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">{t('password')}</label>
              <div style={{ position: 'relative' }}>
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  placeholder={t('passwordPlaceholder')}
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
              <label className="form-label">{t('confirmPassword')}</label>
              <input {...register('confirmPassword')} type="password" placeholder={t('confirmPasswordPlaceholder')}
                className={`form-input ${errors.confirmPassword ? 'error' : ''}`} />
              {errors.confirmPassword && <span className="form-error">{errors.confirmPassword.message}</span>}
            </div>

            <button type="submit" className="btn btn-primary w-full" disabled={isLoading}
              style={{ marginTop: '0.5rem', justifyContent: 'center', padding: '0.625rem' }}>
              {isLoading ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.5)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                  {t('creatingAccount')}
                </span>
              ) : t('createAccountBtn')}
            </button>
          </form>

          <div className="auth-footer">
            {t('haveAccount')} <Link to="/login">{t('signInLink')}</Link>
          </div>
        </div>
      </div>

      <div className="auth-side-panel">
        <Leaf size={64} color="rgba(255,255,255,0.2)" style={{ marginBottom: '2rem' }} />
        <h2 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '1rem', letterSpacing: '-0.03em' }}>
          {t('registerSideTitle')}
        </h2>
        <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.9375rem', lineHeight: 1.7, maxWidth: 360 }}>
          {t('registerSideDescription')}
        </p>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
