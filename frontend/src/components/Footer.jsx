import { useTranslation } from 'react-i18next';

function Footer() {
  const { t } = useTranslation();
  return (
    <footer style={{
      borderTop: '1px solid var(--border)',
      padding: '2.5rem 1.5rem',
      textAlign: 'center',
      background: 'var(--paper-dark)',
    }}>
      <p style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', color: 'var(--ink-soft)', marginBottom: '0.75rem', fontSize: '1rem' }}>
        {t('app.quote')}
      </p>
      <p style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-muted)', fontSize: '0.8rem' }}>
        {t('app.footer', { year: new Date().getFullYear() })}
      </p>
    </footer>
  );
}

export default Footer;
