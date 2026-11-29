import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { useProgress } from '../hooks/useProgress';
import { ROMAN } from '../i18n';

const QUARTERS = [1, 2, 3, 4];

function GradePage({ user }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage;
  const { grade } = useParams();
  const navigate = useNavigate();
  const { isRead } = useProgress();
  const [texts, setTexts] = useState([]);
  const [activeQuarter, setActiveQuarter] = useState(1);
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  useEffect(() => {
    axios
      .get(`${API_BASE_URL}/api/texts`, { params: { grade, language: lang } })
      .then(res => setTexts(res.data))
      .catch(err => console.error(err));
  }, [grade, lang, API_BASE_URL]);

  const filtered = texts.filter(text => text.quarter === activeQuarter);

  return (
    <div style={{ minHeight: '100vh', padding: '2rem 1.5rem' }}>
      <div className="container">

        {/* Breadcrumb */}
        <nav style={{ fontFamily: 'var(--font-body)', fontSize: '0.85rem', color: 'var(--ink-muted)', marginBottom: '1.5rem' }}>
          <Link to="/" style={{ color: 'var(--ink-muted)', textDecoration: 'none' }}>{t('common.home')}</Link>
          <span style={{ margin: '0 0.5rem' }}>/</span>
          <span>{t('common.grade', { n: grade })}</span>
        </nav>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', marginBottom: '0.25rem' }}>
              {t('common.grade', { n: grade })}
            </h1>
            <p style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-muted)', fontSize: '0.9rem' }}>
              {t('grade.subtitle')}
            </p>
          </div>
          {user?.role === 'admin' && (
            <Link to="/admin" style={{
              fontFamily: 'var(--font-body)',
              background: 'var(--forest)',
              color: 'white',
              padding: '10px 20px',
              borderRadius: '8px',
              textDecoration: 'none',
              fontSize: '0.9rem',
              fontWeight: 500,
            }}>
              {t('grade.addText')}
            </Link>
          )}
        </div>

        {/* Quarter tabs */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', borderBottom: '2px solid var(--border)', paddingBottom: '0' }}>
          {QUARTERS.map(q => (
            <button
              key={q}
              onClick={() => setActiveQuarter(q)}
              style={{
                fontFamily: 'var(--font-body)',
                background: 'none',
                border: 'none',
                padding: '10px 20px',
                cursor: 'pointer',
                fontSize: '0.9rem',
                color: activeQuarter === q ? 'var(--forest-deep)' : 'var(--ink-muted)',
                fontWeight: activeQuarter === q ? 600 : 400,
                borderBottom: activeQuarter === q ? '2px solid var(--forest-deep)' : '2px solid transparent',
                marginBottom: '-2px',
                transition: 'color 0.2s',
              }}
            >
              {t('common.quarterTab', { roman: ROMAN[q - 1], n: q })}
              <span style={{ marginLeft: '6px', fontSize: '0.75rem', color: 'var(--ink-muted)' }}>
                {texts.filter(text => text.quarter === q).length}
              </span>
            </button>
          ))}
        </div>

        {/* Text list */}
        {filtered.length === 0 ? (
          <p style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-muted)', textAlign: 'center', padding: '3rem 0', fontStyle: 'italic' }}>
            {t('grade.empty')}
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {filtered.map((text, index) => (
              <Link
                key={text._id}
                to={`/sinf/${grade}/chorak/${activeQuarter}/matn/${text._id}`}
                style={{ textDecoration: 'none' }}
              >
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1.25rem',
                  background: 'var(--paper-light)',
                  border: '1px solid var(--border-soft)',
                  borderRadius: '10px',
                  padding: '1rem 1.5rem',
                  transition: 'transform 0.15s, box-shadow 0.15s',
                }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateX(4px)'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(42,38,32,0.1)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}
                >
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', color: isRead(text._id) ? 'var(--forest)' : 'var(--ink-muted)', minWidth: '2rem', textAlign: 'center' }}>
                    {isRead(text._id) ? '✓' : index + 1}
                  </span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', color: 'var(--forest-deep)', marginBottom: '0.2rem' }}>
                      {text.title}
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.75rem', background: 'var(--paper-dark)', color: 'var(--ink-muted)', padding: '2px 10px', borderRadius: '20px' }}>
                        {t('common.quarter', { n: activeQuarter })}
                      </span>
                      {text.questions?.length > 0 && (
                        <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.75rem', background: 'var(--paper-dark)', color: 'var(--ink-muted)', padding: '2px 10px', borderRadius: '20px' }}>
                          {t('common.questionsCount', { count: text.questions.length })}
                        </span>
                      )}
                      {text.difficulty && (
                        <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.75rem', padding: '2px 10px', borderRadius: '20px', background: text.difficulty === 'easy' ? '#dcfce7' : text.difficulty === 'hard' ? '#fee2e2' : '#fef9c3', color: text.difficulty === 'easy' ? '#16a34a' : text.difficulty === 'hard' ? '#dc2626' : '#ca8a04' }}>
                          {t(`difficulty.${['easy', 'hard'].includes(text.difficulty) ? text.difficulty : 'medium'}`)}
                        </span>
                      )}
                    </div>
                  </div>
                  <span style={{ color: 'var(--ink-muted)', fontSize: '1.2rem' }}>→</span>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Back */}
        <div style={{ marginTop: '3rem' }}>
          <button
            onClick={() => navigate('/')}
            style={{ fontFamily: 'var(--font-body)', background: 'none', border: '1px solid var(--border)', padding: '8px 20px', borderRadius: '8px', cursor: 'pointer', color: 'var(--ink-soft)', fontSize: '0.9rem' }}
          >
            ← {t('common.backHome')}
          </button>
        </div>
      </div>
    </div>
  );
}

export default GradePage;
