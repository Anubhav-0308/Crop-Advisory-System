import React from 'react';
import { Globe } from 'lucide-react';
import { LANGUAGES } from '../i18n/translations';
import { useLanguage } from '../contexts/LanguageContext';

interface LanguageSwitcherProps {
  compact?: boolean;
}

export default function LanguageSwitcher({ compact = false }: LanguageSwitcherProps) {
  const { language, setLanguage } = useLanguage();

  return (
    <div
      role="group"
      aria-label="Language selector"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: compact ? 'flex-end' : 'center',
        gap: '0.375rem',
        flexWrap: 'wrap',
      }}
    >
      <Globe size={compact ? 14 : 15} color="#78716c" style={{ marginRight: '0.125rem' }} />
      {LANGUAGES.map((lang) => {
        const active = language === lang.code;
        return (
          <button
            key={lang.code}
            type="button"
            onClick={() => setLanguage(lang.code)}
            aria-pressed={active}
            style={{
              padding: compact ? '0.25rem 0.5rem' : '0.3125rem 0.625rem',
              borderRadius: '9999px',
              border: `1px solid ${active ? '#16a34a' : '#e7e5e4'}`,
              background: active ? '#16a34a' : '#fafaf9',
              color: active ? '#ffffff' : '#57534e',
              fontSize: compact ? '0.75rem' : '0.78rem',
              fontWeight: active ? 600 : 500,
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              lineHeight: 1.2,
            }}
          >
            {lang.nativeName}
          </button>
        );
      })}
    </div>
  );
}
