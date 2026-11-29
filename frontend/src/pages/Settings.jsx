import { useTranslation } from 'react-i18next';
import BackButton from '../components/BackButton';
import LanguageSwitcher from '../components/LanguageSwitcher';

function Settings() {
  const { t } = useTranslation();
  return (
    <div style={{ minHeight: '100vh', padding: '3rem 1.5rem' }}>
      <div className="container" style={{ maxWidth: '560px' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.2rem', marginBottom: '0.5rem' }}>
          {t('settings.title')}
        </h1>
        <p style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-muted)', marginBottom: '2.5rem' }}>
          {t('settings.subtitle')}
        </p>

        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', marginBottom: '0.4rem' }}>
            {t('settings.languageTitle')}
          </h2>
          <p style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-muted)', fontSize: '0.85rem', marginBottom: '1rem' }}>
            {t('settings.languageHint')}
          </p>
          <LanguageSwitcher variant="full" />
        </div>

        <div className="card">
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', marginBottom: '0.75rem' }}>
            {t('settings.about')}
          </h2>
          <p style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-soft)', fontSize: '0.95rem', lineHeight: 1.8 }}>
            <strong>{t('app.title')}</strong> — {t('app.description')}
          </p>
          <p style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-muted)', fontSize: '0.82rem', marginTop: '1rem' }}>
            © 2026 {t('app.title')}
          </p>
        </div>
        <BackButton to="/" label={t('common.backHome')} />
      </div>
    </div>
  );
}

export default Settings;
