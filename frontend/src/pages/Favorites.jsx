import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useFavorites } from '../hooks/useFavorites';
import BackButton from '../components/BackButton';

function Favorites() {
  const { t } = useTranslation();
  const { favorites, toggleFavorite } = useFavorites();

  return (
    <div style={{ minHeight: '100vh', padding: '2rem 1.5rem' }}>
      <div className="container" style={{ maxWidth: '720px' }}>

        <nav style={{ fontFamily: 'var(--font-body)', fontSize: '0.85rem', color: 'var(--ink-muted)', marginBottom: '1.5rem' }}>
          <Link to="/" style={{ color: 'var(--ink-muted)', textDecoration: 'none' }}>{t('common.home')}</Link>
          <span style={{ margin: '0 0.5rem' }}>/</span>
          <span>{t('favorites.title')}</span>
        </nav>

        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.2rem', marginBottom: '0.5rem' }}>{t('favorites.title')}</h1>
        <p style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-muted)', fontSize: '0.9rem', marginBottom: '2rem' }}>
          {favorites.length > 0 ? t('favorites.count', { count: favorites.length }) : ''}
        </p>

        {favorites.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 0' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔖</div>
            <p style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-muted)', fontStyle: 'italic' }}>
              {t('favorites.empty')}<br />{t('favorites.emptyHint')}
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {favorites.map(text => (
              <div
                key={text._id}
                style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'var(--paper-light)', border: '1px solid var(--border-soft)', borderRadius: '10px', padding: '1rem 1.5rem' }}
              >
                <Link
                  to={`/sinf/${text.grade}/chorak/${text.quarter}/matn/${text._id}`}
                  style={{ flex: 1, textDecoration: 'none' }}
                >
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', color: 'var(--forest-deep)', marginBottom: '0.3rem' }}>
                    {text.title}
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.75rem', background: 'var(--paper-dark)', color: 'var(--ink-muted)', padding: '2px 10px', borderRadius: '20px' }}>
                      {t('common.grade', { n: text.grade })}
                    </span>
                    <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.75rem', background: 'var(--paper-dark)', color: 'var(--ink-muted)', padding: '2px 10px', borderRadius: '20px' }}>
                      {t('common.quarter', { n: text.quarter })}
                    </span>
                  </div>
                </Link>
                <button
                  onClick={() => toggleFavorite(text)}
                  title={t('favorites.remove')}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem', color: '#c0392b', padding: '4px' }}
                >
                  ♥
                </button>
              </div>
            ))}
          </div>
        )}
        <BackButton to="/" label={t('common.backHome')} />
      </div>
    </div>
  );
}

export default Favorites;
