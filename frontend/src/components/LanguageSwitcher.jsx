import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { LANGUAGES } from '../i18n';

// Interfeys tilini almashtiradi. Tanlov brauzerda saqlanadi (i18n.js),
// foydalanuvchi tizimga kirgan bo'lsa — profiliga ham yoziladi.
export async function saveLanguageToProfile(lng) {
  const token = localStorage.getItem('token');
  if (!token) return;
  try {
    await axios.put(
      `${import.meta.env.VITE_API_BASE_URL}/api/auth/profile`,
      { language: lng },
      { headers: { Authorization: `Bearer ${token}` } }
    );
  } catch {
    // Til baribir brauzerda saqlangan — profilga yozilmasa ham ishlayveradi
  }
}

function LanguageSwitcher({ variant = 'compact' }) {
  const { t, i18n } = useTranslation();
  const current = i18n.resolvedLanguage;

  const change = (lng) => {
    if (lng === current) return;
    i18n.changeLanguage(lng);
    saveLanguageToProfile(lng);
  };

  if (variant === 'full') {
    return (
      <div role="radiogroup" aria-label={t('nav.language')} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.6rem' }}>
        {LANGUAGES.map(l => {
          const active = l.code === current;
          return (
            <button
              key={l.code}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => change(l.code)}
              style={{
                fontFamily: 'var(--font-body)', fontSize: '0.95rem', padding: '10px 14px', borderRadius: '8px', cursor: 'pointer',
                border: `2px solid ${active ? 'var(--forest)' : 'var(--border)'}`,
                background: active ? 'var(--paper-light)' : 'transparent',
                color: active ? 'var(--forest-deep)' : 'var(--ink-soft)',
                fontWeight: active ? 600 : 400,
                display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem',
              }}
            >
              <span>{l.label}</span>
              <span style={{ fontSize: '0.75rem', opacity: 0.7 }}>{active ? '✓' : l.short}</span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <select
      value={current}
      onChange={e => change(e.target.value)}
      aria-label={t('nav.language')}
      title={t('nav.language')}
      // App.css barcha select'larga width:100% beradi — navbarda o'z kengligida qolsin
      style={{ width: 'auto', flexShrink: 0, fontFamily: 'var(--font-body)', fontSize: '0.85rem', padding: '5px 8px', border: '1px solid var(--border)', borderRadius: '6px', background: 'var(--paper-light)', color: 'var(--ink)', cursor: 'pointer' }}
    >
      {LANGUAGES.map(l => (
        <option key={l.code} value={l.code}>{l.short} · {l.label}</option>
      ))}
    </select>
  );
}

export default LanguageSwitcher;
