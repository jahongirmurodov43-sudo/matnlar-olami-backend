import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { useProgress } from '../hooks/useProgress';
import { languageMeta } from '../i18n';

const API = import.meta.env.VITE_API_BASE_URL;
const hdrs = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });

function Assignments({ user }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage;
  const navigate = useNavigate();
  const { isRead } = useProgress();
  const isTeacher = user?.role === 'teacher' || user?.role === 'admin';

  const [tab, setTab] = useState(isTeacher ? 'teaching' : 'mine');
  const [mine, setMine] = useState([]);
  const [teaching, setTeaching] = useState([]);
  const [classes, setClasses] = useState([]);
  const [texts, setTexts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Create form (teacher)
  const [form, setForm] = useState({ title: '', classId: '', textIds: [], deadline: '', note: '' });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    fetchAll();
  }, [user, lang]);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [mineRes, teachRes, classRes, textRes] = await Promise.all([
        axios.get(`${API}/api/assignments/mine`, { headers: hdrs() }),
        axios.get(`${API}/api/assignments/teaching`, { headers: hdrs() }),
        axios.get(`${API}/api/classes/mine`, { headers: hdrs() }),
        // O'qituvchi joriy interfeys tilidagi matnlardan topshiriq tuzadi
        axios.get(`${API}/api/texts`, { params: { language: lang } }),
      ]);
      setMine(mineRes.data);
      setTeaching(teachRes.data);
      setClasses(classRes.data.teaching || []);
      setTexts(textRes.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const createAssignment = async (e) => {
    e.preventDefault();
    if (!form.title || !form.classId || form.textIds.length === 0) {
      alert(t('assignments.validation'));
      return;
    }
    setCreating(true);
    try {
      await axios.post(`${API}/api/assignments`, {
        title: form.title, classId: form.classId,
        texts: form.textIds, deadline: form.deadline || undefined, note: form.note,
      }, { headers: hdrs() });
      setForm({ title: '', classId: '', textIds: [], deadline: '', note: '' });
      fetchAll();
      setTab('teaching');
    } catch (err) { alert(err.response?.data?.message || err.message); }
    finally { setCreating(false); }
  };

  const deleteAssignment = async (id) => {
    if (!confirm(t('assignments.confirmDelete'))) return;
    try { await axios.delete(`${API}/api/assignments/${id}`, { headers: hdrs() }); fetchAll(); }
    catch (err) { alert(err.response?.data?.message || err.message); }
  };

  const toggleText = (id) => {
    setForm(f => ({ ...f, textIds: f.textIds.includes(id) ? f.textIds.filter(x => x !== id) : [...f.textIds, id] }));
  };

  const inp = { fontFamily: 'var(--font-body)', padding: '10px 14px', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '0.95rem', background: 'var(--paper-light)', color: 'var(--ink)', width: '100%', boxSizing: 'border-box', outline: 'none' };
  const isOverdue = (dl) => dl && new Date(dl) < new Date();
  const daysLeft = (dl) => { if (!dl) return null; return Math.ceil((new Date(dl) - new Date()) / (1000*60*60*24)); };

  if (loading) return <div style={{ textAlign: 'center', padding: '5rem', fontFamily: 'var(--font-body)', color: 'var(--ink-muted)' }}>{t('common.loading')}</div>;

  // ============ TEACHER VIEW ============
  if (isTeacher) return (
    <div style={{ minHeight: '100vh', padding: '2rem 1.5rem' }}>
      <div className="container" style={{ maxWidth: '780px' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', marginBottom: '0.3rem' }}>{t('assignments.teacherTitle')}</h1>
        <p style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-muted)', fontSize: '0.9rem', marginBottom: '2rem' }}>
          {t('assignments.teacherSubtitle')}
        </p>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '2px solid var(--border)', marginBottom: '2rem' }}>
          {[
            { id: 'teaching', label: t('assignments.myTab', { count: teaching.length }) },
            { id: 'create', label: t('assignments.newTab') },
          ].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{ fontFamily: 'var(--font-body)', background: 'none', border: 'none', padding: '10px 20px', cursor: 'pointer', fontSize: '0.9rem', color: tab === t.id ? 'var(--forest-deep)' : 'var(--ink-muted)', fontWeight: tab === t.id ? 600 : 400, borderBottom: tab === t.id ? '2px solid var(--forest-deep)' : '2px solid transparent', marginBottom: '-2px' }}>
              {t.label}
            </button>
          ))}
        </div>

        {/* My given assignments */}
        {tab === 'teaching' && (
          teaching.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '4rem 2rem', fontFamily: 'var(--font-body)', color: 'var(--ink-muted)' }}>
              <p style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>📭</p>
              <p style={{ marginBottom: '1.25rem' }}>
                {classes.length === 0
                  ? t('assignments.createClassFirst')
                  : t('assignments.noneYet')}
              </p>
              {classes.length === 0 ? (
                <button onClick={() => navigate('/sinflar')} style={{ fontFamily: 'var(--font-body)', background: 'var(--forest)', color: 'white', border: 'none', padding: '11px 28px', borderRadius: '8px', cursor: 'pointer', fontWeight: 500 }}>
                  {t('assignments.createClass')}
                </button>
              ) : (
                <button onClick={() => setTab('create')} style={{ fontFamily: 'var(--font-body)', background: 'var(--forest)', color: 'white', border: 'none', padding: '11px 28px', borderRadius: '8px', cursor: 'pointer', fontWeight: 500 }}>
                  {t('assignments.give')}
                </button>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {teaching.map(a => (
                <div key={a._id} style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', background: 'var(--paper-light)', border: '1px solid var(--border-soft)', borderRadius: '10px', padding: '1rem 1.5rem', flexWrap: 'wrap' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', color: 'var(--forest-deep)', marginBottom: '0.2rem' }}>{a.title}</div>
                    <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                      {a.classId?.name} • {t('common.textsCount', { count: a.texts?.length || 0 })}
                      {a.deadline && ` • ${new Date(a.deadline).toLocaleDateString(languageMeta(lang).date)}`}
                    </div>
                    {a.note && <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.78rem', color: 'var(--ink-soft)', marginTop: '3px', fontStyle: 'italic' }}>📝 {a.note}</div>}
                  </div>
                  <button onClick={() => deleteAssignment(a._id)} style={{ fontFamily: 'var(--font-body)', background: 'none', border: '1px solid #e8b4b4', padding: '5px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '0.78rem', color: '#c0392b' }}>{t('common.delete')}</button>
                </div>
              ))}
            </div>
          )
        )}

        {/* Create assignment */}
        {tab === 'create' && (
          classes.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', fontFamily: 'var(--font-body)', color: 'var(--ink-muted)' }}>
              <p style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>🏫</p>
              <p style={{ marginBottom: '1.25rem' }}>{t('assignments.needClass')}</p>
              <button onClick={() => navigate('/sinflar')} style={{ fontFamily: 'var(--font-body)', background: 'var(--forest)', color: 'white', border: 'none', padding: '11px 28px', borderRadius: '8px', cursor: 'pointer', fontWeight: 500 }}>
                {t('assignments.createClass')}
              </button>
            </div>
          ) : (
            <form onSubmit={createAssignment} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '600px' }}>
              <input style={inp} placeholder={t('assignments.titlePlaceholder')} value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
              <select style={inp} value={form.classId} onChange={e => setForm({ ...form, classId: e.target.value })} required>
                <option value="">{t('assignments.chooseClass')}</option>
                {classes.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
              <input style={inp} type="date" value={form.deadline} onChange={e => setForm({ ...form, deadline: e.target.value })} />
              <textarea style={{ ...inp, height: '70px', resize: 'vertical' }} placeholder={t('assignments.notePlaceholder')} value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} />

              <div>
                <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.88rem', color: 'var(--ink-soft)', marginBottom: '0.5rem', fontWeight: 600 }}>
                  {t('assignments.chooseTexts', { count: form.textIds.length })}
                </p>
                <div style={{ maxHeight: '240px', overflowY: 'auto', border: '1px solid var(--border)', borderRadius: '8px', padding: '0.5rem' }}>
                  {[1,2,3,4].map(g => {
                    const gradeTexts = texts.filter(text => text.grade === g);
                    if (!gradeTexts.length) return null;
                    return (
                      <div key={g}>
                        <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.78rem', color: 'var(--ink-muted)', fontWeight: 600, padding: '4px 8px', marginBottom: '2px' }}>{t('common.grade', { n: g })}</p>
                        {gradeTexts.map(text => (
                          <label key={text._id} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 8px', borderRadius: '6px', cursor: 'pointer', background: form.textIds.includes(text._id) ? '#eafaf1' : 'transparent' }}>
                            <input type="checkbox" checked={form.textIds.includes(text._id)} onChange={() => toggleText(text._id)} style={{ accentColor: 'var(--forest)' }} />
                            <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.88rem', color: 'var(--ink)' }}>{text.title}</span>
                            <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.74rem', color: 'var(--ink-muted)', marginLeft: 'auto' }}>{t('common.quarter', { n: text.quarter })}</span>
                          </label>
                        ))}
                      </div>
                    );
                  })}
                </div>
              </div>

              <button type="submit" disabled={creating} style={{ fontFamily: 'var(--font-body)', background: 'var(--forest)', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', cursor: creating ? 'not-allowed' : 'pointer', fontSize: '1rem', fontWeight: 500, opacity: creating ? 0.7 : 1 }}>
                {creating ? t('common.saving') : t('assignments.submit')}
              </button>
            </form>
          )
        )}

        <div style={{ marginTop: '3rem' }}>
          <button onClick={() => navigate('/')} style={{ fontFamily: 'var(--font-body)', background: 'none', border: '1px solid var(--border)', padding: '8px 20px', borderRadius: '8px', cursor: 'pointer', color: 'var(--ink-soft)', fontSize: '0.9rem' }}>← {t('common.backHome')}</button>
        </div>
      </div>
    </div>
  );

  // ============ STUDENT VIEW ============
  return (
    <div style={{ minHeight: '100vh', padding: '2rem 1.5rem' }}>
      <div className="container" style={{ maxWidth: '720px' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', marginBottom: '0.3rem' }}>{t('assignments.studentTitle')}</h1>
        <p style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-muted)', fontSize: '0.9rem', marginBottom: '2rem' }}>
          {t('assignments.studentSubtitle')}
        </p>

        {mine.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 2rem', fontFamily: 'var(--font-body)', color: 'var(--ink-muted)' }}>
            <p style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>✅</p>
            <p style={{ marginBottom: '1.25rem' }}>
              {t('assignments.empty')}<br />
              {t('assignments.emptyHint')}
            </p>
            <Link to="/sinflar" style={{ display: 'inline-block', fontFamily: 'var(--font-body)', background: 'var(--forest)', color: 'white', textDecoration: 'none', padding: '11px 28px', borderRadius: '8px', fontWeight: 500 }}>
              {t('assignments.joinClass')}
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {mine.map(a => {
              const dl = daysLeft(a.deadline);
              const over = isOverdue(a.deadline);
              const completedCount = a.texts?.filter(tx => isRead(tx._id)).length || 0;
              const total = a.texts?.length || 0;
              const pct = total ? Math.round((completedCount / total) * 100) : 0;
              return (
                <div key={a._id} style={{ background: 'var(--paper-light)', border: `1px solid ${over ? '#e8b4b4' : 'var(--border-soft)'}`, borderRadius: '12px', padding: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
                    <div>
                      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', color: 'var(--forest-deep)', marginBottom: '0.2rem' }}>{a.title}</h3>
                      <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                        {a.classId?.name}
                        {a.deadline && (
                          <span style={{ marginLeft: '0.75rem', color: over ? '#c0392b' : dl <= 2 ? '#e67e22' : 'inherit', fontWeight: over || dl <= 2 ? 600 : 400 }}>
                            {over ? t('assignments.overdue') : dl === 0 ? t('assignments.today') : t('assignments.daysLeft', { count: dl })}
                          </span>
                        )}
                      </div>
                    </div>
                    <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.82rem', padding: '4px 12px', borderRadius: '20px', background: pct === 100 ? '#eafaf1' : '#fff9e6', color: pct === 100 ? '#155724' : '#856404', fontWeight: 600 }}>
                      {pct === 100 ? t('assignments.done') : `${completedCount}/${total}`}
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div style={{ height: '6px', background: 'var(--border)', borderRadius: '3px', marginBottom: '0.75rem', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: pct === 100 ? '#27ae60' : 'var(--forest)', borderRadius: '3px', transition: 'width 0.4s' }} />
                  </div>

                  {a.note && <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.82rem', color: 'var(--ink-soft)', marginBottom: '0.75rem', fontStyle: 'italic' }}>📝 {a.note}</p>}

                  {/* Texts */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    {a.texts?.map(tx => (
                      <Link key={tx._id} to={`/sinf/${tx.grade}/chorak/${tx.quarter}/matn/${tx._id}`} style={{ textDecoration: 'none' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '9px 12px', background: isRead(tx._id) ? '#eafaf1' : 'var(--paper-dark)', borderRadius: '8px', border: `1px solid ${isRead(tx._id) ? '#b7dfcb' : 'var(--border-soft)'}`, transition: 'transform 0.1s' }}
                          onMouseEnter={e => e.currentTarget.style.transform = 'translateX(3px)'}
                          onMouseLeave={e => e.currentTarget.style.transform = ''}
                        >
                          <span style={{ fontSize: '1.1rem' }}>{isRead(tx._id) ? '✅' : '📖'}</span>
                          <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.9rem', color: 'var(--forest-deep)', flex: 1 }}>{tx.title}</span>
                          <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.75rem', color: 'var(--ink-muted)' }}>{t('common.grade', { n: tx.grade })}</span>
                          {!isRead(tx._id) && <span style={{ fontSize: '0.75rem', color: 'var(--forest)', fontFamily: 'var(--font-body)' }}>{t('assignments.read')}</span>}
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div style={{ marginTop: '3rem' }}>
          <button onClick={() => navigate('/')} style={{ fontFamily: 'var(--font-body)', background: 'none', border: '1px solid var(--border)', padding: '8px 20px', borderRadius: '8px', cursor: 'pointer', color: 'var(--ink-soft)', fontSize: '0.9rem' }}>← {t('common.backHome')}</button>
        </div>
      </div>
    </div>
  );
}

export default Assignments;
