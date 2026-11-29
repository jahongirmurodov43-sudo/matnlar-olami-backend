import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useTranslation, Trans } from 'react-i18next';
import BackButton from '../components/BackButton';
import { LANGUAGES, LANGUAGE_CODES, isSupportedLanguage, languageMeta } from '../i18n';

const inputStyle = {
  fontFamily: 'var(--font-body)',
  padding: '10px 14px',
  border: '1px solid var(--border)',
  borderRadius: '8px',
  fontSize: '0.95rem',
  background: 'var(--paper-light)',
  color: 'var(--ink)',
  width: '100%',
  boxSizing: 'border-box',
};

const emptyCreator = { name: '', role: '', bio: '', avatar: '', order: 0 };
const emptyText = (language) => ({ title: '', content: '', grade: 1, quarter: 1, language, difficulty: 'medium', questions: [{ question: '', answer: '', options: [] }] });

// Kichik til belgisi: "UZ", "RU", "EN", "QQ"
function LangBadge({ code }) {
  return (
    <span title={languageMeta(code).label} style={{ fontFamily: 'var(--font-body)', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.05em', background: 'var(--paper-dark)', color: 'var(--forest-deep)', border: '1px solid var(--border)', padding: '1px 7px', borderRadius: '10px' }}>
      {languageMeta(code).short}
    </span>
  );
}

function Admin({ user }) {
  const { t, i18n } = useTranslation();
  const uiLang = i18n.resolvedLanguage;
  const navigate = useNavigate();
  const [texts, setTexts] = useState([]);
  const [activeTab, setActiveTab] = useState('stats');
  // Yangi matn tili sukut bo'yicha joriy interfeys tili
  const [form, setForm] = useState(() => emptyText(uiLang));
  const [submitting, setSubmitting] = useState(false);
  const [listLang, setListLang] = useState('all');
  const [importLang, setImportLang] = useState(uiLang);
  const [importText, setImportText] = useState('');
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);

  const [users, setUsers] = useState([]);
  const [topReaders, setTopReaders] = useState([]);

  const fetchTopReaders = async () => {
    const token = localStorage.getItem('token');
    try {
      // Fetch all users then get their progress counts
      const usersRes = await axios.get(`${API_BASE_URL}/api/users`, { headers: { Authorization: `Bearer ${token}` } });
      const counts = await Promise.all(
        usersRes.data.slice(0, 10).map(u =>
          axios.get(`${API_BASE_URL}/api/progress/user/${u._id}`, { headers: { Authorization: `Bearer ${token}` } })
            .then(r => ({ name: u.name, count: r.data.length }))
            .catch(() => ({ name: u.name, count: 0 }))
        )
      );
      setTopReaders(counts.sort((a, b) => b.count - a.count).filter(r => r.count > 0));
    } catch {}
  };

  const fetchUsers = async () => {
    const token = localStorage.getItem('token');
    try { const res = await axios.get(`${API_BASE_URL}/api/users`, { headers: { Authorization: `Bearer ${token}` } }); setUsers(res.data); }
    catch (err) { console.error(err); }
  };

  const changeRole = async (id, role) => {
    const token = localStorage.getItem('token');
    try {
      await axios.patch(`${API_BASE_URL}/api/users/${id}/role`, { role }, { headers: { Authorization: `Bearer ${token}` } });
      fetchUsers();
    } catch (err) { alert(err.response?.data?.message || err.message); }
  };

  const deleteUser = async (id) => {
    if (!confirm(t('admin.confirmDeleteUser'))) return;
    const token = localStorage.getItem('token');
    try {
      await axios.delete(`${API_BASE_URL}/api/users/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      fetchUsers();
    } catch (err) { alert(err.response?.data?.message || err.message); }
  };

  const [creators, setCreators] = useState([]);
  const [creatorForm, setCreatorForm] = useState(emptyCreator);
  const [editingCreator, setEditingCreator] = useState(null);
  const [savingCreator, setSavingCreator] = useState(false);

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  useEffect(() => {
    if (!user || user.role !== 'admin') { navigate('/login', { replace: true }); return; }
    fetchTexts();
    fetchCreators();
    fetchUsers();
    fetchTopReaders();
  }, [user, navigate]);

  const fetchCreators = async () => {
    try { const res = await axios.get(`${API_BASE_URL}/api/creators`); setCreators(res.data); }
    catch (err) { console.error(err); }
  };

  const handleCreatorSubmit = async (e) => {
    e.preventDefault();
    setSavingCreator(true);
    const token = localStorage.getItem('token');
    try {
      if (editingCreator) {
        await axios.put(`${API_BASE_URL}/api/creators/${editingCreator}`, creatorForm, { headers: { Authorization: `Bearer ${token}` } });
      } else {
        await axios.post(`${API_BASE_URL}/api/creators`, creatorForm, { headers: { Authorization: `Bearer ${token}` } });
      }
      setCreatorForm(emptyCreator);
      setEditingCreator(null);
      fetchCreators();
    } catch (err) {
      alert(t('common.errorPrefix', { message: err.response?.data?.message || err.message }));
    } finally {
      setSavingCreator(false);
    }
  };

  const startEditCreator = (c) => {
    setCreatorForm({ name: c.name, role: c.role, bio: c.bio || '', avatar: c.avatar || '', order: c.order || 0 });
    setEditingCreator(c._id);
  };

  const deleteCreator = async (id) => {
    if (!confirm(t('common.confirmDelete'))) return;
    const token = localStorage.getItem('token');
    try {
      await axios.delete(`${API_BASE_URL}/api/creators/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      fetchCreators();
    } catch (err) {
      alert(t('common.errorPrefix', { message: err.message }));
    }
  };

  const fetchTexts = async () => {
    try { const res = await axios.get(`${API_BASE_URL}/api/texts`); setTexts(res.data); }
    catch (err) { console.error(err); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const token = localStorage.getItem('token');
    try {
      await axios.post(`${API_BASE_URL}/api/texts`, form, { headers: { Authorization: `Bearer ${token}` } });
      fetchTexts();
      // Keyingi matn ham shu tilda bo'lishi ehtimoli katta — tilni saqlab qolamiz
      setForm(emptyText(form.language));
      setListLang(form.language);
      setActiveTab('list');
    } catch (err) {
      alert(t('common.errorPrefix', { message: err.response?.data?.message || err.message }));
    } finally {
      setSubmitting(false);
    }
  };

  const updateQ = (i, field, val) => setForm(f => ({ ...f, questions: f.questions.map((q, idx) => idx === i ? { ...q, [field]: val } : q) }));
  const toggleMC = (i) => setForm(f => ({
    ...f,
    questions: f.questions.map((q, idx) => idx === i
      ? { ...q, options: q.options?.length > 0 ? [] : ['', '', '', ''] }
      : q)
  }));
  const updateOption = (qi, oi, val) => setForm(f => ({
    ...f,
    questions: f.questions.map((q, idx) => idx === qi
      ? { ...q, options: q.options.map((o, oidx) => oidx === oi ? val : o) }
      : q)
  }));

  const loadImportFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => { setImportText(ev.target.result); setImportResult(null); };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleImport = async () => {
    let data;
    try {
      data = JSON.parse(importText);
    } catch {
      setImportResult({ error: t('admin.importInvalidJson') });
      return;
    }
    if (!Array.isArray(data)) {
      setImportResult({ error: t('admin.importNotArray') });
      return;
    }
    if (data.length === 0) {
      setImportResult({ error: t('admin.importEmpty') });
      return;
    }

    setImporting(true);
    setImportResult(null);
    const token = localStorage.getItem('token');
    const errors = [];
    let ok = 0;

    for (let i = 0; i < data.length; i++) {
      const item = data[i];
      const n = i + 1;
      if (!item.title) { errors.push(t('admin.importMissingTitle', { n })); continue; }
      if (!item.content) { errors.push(t('admin.importMissingContent', { n, title: item.title })); continue; }
      if (!item.grade || item.grade < 1 || item.grade > 4) { errors.push(t('admin.importBadGrade', { n, title: item.title })); continue; }
      if (!item.quarter || item.quarter < 1 || item.quarter > 4) { errors.push(t('admin.importBadQuarter', { n, title: item.title })); continue; }
      if (item.language !== undefined && !isSupportedLanguage(item.language)) {
        errors.push(t('admin.importBadLanguage', { n, title: item.title, list: LANGUAGE_CODES.join(', ') }));
        continue;
      }
      try {
        // "language" ko'rsatilmagan bo'lsa, tanlangan import tili ishlatiladi
        await axios.post(`${API_BASE_URL}/api/texts`, { ...item, language: item.language || importLang }, { headers: { Authorization: `Bearer ${token}` } });
        ok++;
      } catch (err) {
        errors.push(`#${n} "${item.title}": ${err.response?.data?.message || err.message}`);
      }
    }

    setImportResult({ ok, errors });
    if (ok > 0) fetchTexts();
    setImporting(false);
  };

  const totalTexts = texts.length;
  const byGrade = [1, 2, 3, 4].map(g => ({ grade: g, count: texts.filter(t => t.grade === g).length }));
  const byQuarter = [1, 2, 3, 4].map(q => ({ quarter: q, count: texts.filter(t => t.quarter === q).length }));
  const withQuestions = texts.filter(t => t.questions?.length > 0).length;
  const byLanguage = LANGUAGES.map(l => ({ ...l, count: texts.filter(text => (text.language || 'uz') === l.code).length }));
  const listedTexts = listLang === 'all' ? texts : texts.filter(text => (text.language || 'uz') === listLang);

  const tabs = [
    { id: 'stats', label: t('admin.tabStats') },
    { id: 'add', label: t('admin.tabAdd') },
    { id: 'import', label: t('admin.tabImport') },
    { id: 'list', label: t('admin.tabList', { count: totalTexts }) },
    { id: 'creators', label: t('admin.tabCreators', { count: creators.length }) },
    { id: 'users', label: t('admin.tabUsers', { count: users.length }) },
  ];

  return (
    <div style={{ minHeight: '100vh', padding: '2rem 1.5rem' }}>
      <div className="container" style={{ maxWidth: '800px' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.2rem', marginBottom: '2rem' }}>{t('admin.title')}</h1>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', borderBottom: '2px solid var(--border)', flexWrap: 'wrap' }}>
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{ fontFamily: 'var(--font-body)', background: 'none', border: 'none', padding: '10px 20px', cursor: 'pointer', fontSize: '0.9rem', color: activeTab === tab.id ? 'var(--forest-deep)' : 'var(--ink-muted)', fontWeight: activeTab === tab.id ? 600 : 400, borderBottom: activeTab === tab.id ? '2px solid var(--forest-deep)' : '2px solid transparent', marginBottom: '-2px' }}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Stats */}
        {activeTab === 'stats' && (
          <div>
            {/* Export buttons */}
            <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
              <button
                onClick={() => {
                  const dataStr = JSON.stringify(texts, null, 2);
                  const blob = new Blob([dataStr], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url; a.download = `matnlar-olami-${new Date().toISOString().slice(0,10)}.json`;
                  a.click(); URL.revokeObjectURL(url);
                }}
                style={{ fontFamily: 'var(--font-body)', background: 'var(--forest)', color: 'white', border: 'none', padding: '9px 20px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.88rem', fontWeight: 500 }}
              >
                {t('admin.exportJson')}
              </button>
              <button
                onClick={() => {
                  const header = ['title','content','grade','quarter','language','difficulty','questions'];
                  const rows = texts.map(t => [
                    `"${(t.title||'').replace(/"/g,'""')}"`,
                    `"${(t.content||'').replace(/"/g,'""')}"`,
                    t.grade, t.quarter,
                    t.language || 'uz',
                    t.difficulty || 'medium',
                    `"${JSON.stringify(t.questions||[]).replace(/"/g,'""')}"`
                  ]);
                  const csv = [header.join(','), ...rows.map(r => r.join(','))].join('\n');
                  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url; a.download = `matnlar-olami-${new Date().toISOString().slice(0,10)}.csv`;
                  a.click(); URL.revokeObjectURL(url);
                }}
                style={{ fontFamily: 'var(--font-body)', background: 'none', border: '1px solid var(--forest)', color: 'var(--forest)', padding: '9px 20px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.88rem', fontWeight: 500 }}
              >
                {t('admin.exportCsv')}
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
              {[
                { label: t('admin.total'), value: totalTexts, color: 'var(--forest)' },
                { label: t('admin.withQuestions'), value: withQuestions, color: '#8e44ad' },
                { label: t('admin.withoutQuestions'), value: totalTexts - withQuestions, color: '#e67e22' },
              ].map(s => (
                <div key={s.label} style={{ background: 'var(--paper-light)', border: '1px solid var(--border-soft)', borderRadius: '12px', padding: '1.5rem', textAlign: 'center' }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', color: s.color, fontWeight: 700 }}>{s.value}</div>
                  <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.82rem', color: 'var(--ink-muted)', marginTop: '0.25rem' }}>{s.label}</div>
                </div>
              ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' }}>
              <div style={{ background: 'var(--paper-light)', border: '1px solid var(--border-soft)', borderRadius: '12px', padding: '1.5rem' }}>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', marginBottom: '1rem', color: 'var(--forest-deep)' }}>{t('admin.byLanguage')}</h3>
                {byLanguage.map(({ code, label, count }) => (
                  <div key={code} style={{ marginBottom: '0.75rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-body)', fontSize: '0.85rem', marginBottom: '4px' }}>
                      <span>{label}</span><span style={{ color: 'var(--ink-muted)' }}>{count}</span>
                    </div>
                    <div style={{ height: '6px', background: 'var(--border)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${totalTexts ? (count / totalTexts) * 100 : 0}%`, background: '#2980b9', borderRadius: '3px' }} />
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ background: 'var(--paper-light)', border: '1px solid var(--border-soft)', borderRadius: '12px', padding: '1.5rem' }}>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', marginBottom: '1rem', color: 'var(--forest-deep)' }}>{t('admin.byGrade')}</h3>
                {byGrade.map(({ grade, count }) => (
                  <div key={grade} style={{ marginBottom: '0.75rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-body)', fontSize: '0.85rem', marginBottom: '4px' }}>
                      <span>{t('common.grade', { n: grade })}</span><span style={{ color: 'var(--ink-muted)' }}>{count}</span>
                    </div>
                    <div style={{ height: '6px', background: 'var(--border)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${totalTexts ? (count / totalTexts) * 100 : 0}%`, background: 'var(--forest)', borderRadius: '3px' }} />
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ background: 'var(--paper-light)', border: '1px solid var(--border-soft)', borderRadius: '12px', padding: '1.5rem' }}>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', marginBottom: '1rem', color: 'var(--forest-deep)' }}>{t('admin.byQuarter')}</h3>
                {byQuarter.map(({ quarter, count }) => (
                  <div key={quarter} style={{ marginBottom: '0.75rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-body)', fontSize: '0.85rem', marginBottom: '4px' }}>
                      <span>{t('common.quarter', { n: quarter })}</span><span style={{ color: 'var(--ink-muted)' }}>{count}</span>
                    </div>
                    <div style={{ height: '6px', background: 'var(--border)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${totalTexts ? (count / totalTexts) * 100 : 0}%`, background: '#8e44ad', borderRadius: '3px' }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Top readers */}
            {topReaders.length > 0 && (
              <div style={{ marginTop: '1.5rem', background: 'var(--paper-light)', border: '1px solid var(--border-soft)', borderRadius: '12px', padding: '1.5rem' }}>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', marginBottom: '1rem', color: 'var(--forest-deep)' }}>{t('admin.topReaders')}</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {topReaders.map((r, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.82rem', color: 'var(--ink-muted)', width: '22px', textAlign: 'right' }}>{i + 1}.</span>
                      <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.9rem', flex: 1 }}>{r.name}</span>
                      <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: 'var(--ink-muted)' }}>{t('admin.countShort', { count: r.count })}</span>
                      <div style={{ width: '80px', height: '6px', background: 'var(--border)', borderRadius: '3px', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${(r.count / (topReaders[0]?.count || 1)) * 100}%`, background: 'var(--forest)', borderRadius: '3px' }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Add text */}
        {activeTab === 'add' && (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* Til — matn va savollar shu tilda yoziladi */}
            <div>
              <label style={{ fontFamily: 'var(--font-body)', fontSize: '0.82rem', color: 'var(--ink-muted)', display: 'block', marginBottom: '6px' }}>{t('admin.language')}</label>
              <div role="radiogroup" aria-label={t('admin.language')} style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {LANGUAGES.map(l => {
                  const active = form.language === l.code;
                  return (
                    <button key={l.code} type="button" role="radio" aria-checked={active} onClick={() => setForm({ ...form, language: l.code })}
                      style={{ fontFamily: 'var(--font-body)', fontSize: '0.88rem', padding: '7px 14px', borderRadius: '20px', cursor: 'pointer', border: `2px solid ${active ? 'var(--forest)' : 'var(--border)'}`, background: active ? 'var(--forest)' : 'transparent', color: active ? 'white' : 'var(--ink-soft)', fontWeight: active ? 600 : 400 }}>
                      {l.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <input style={inputStyle} type="text" placeholder={t('text.titlePlaceholder')} value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <select style={inputStyle} value={form.grade} onChange={e => setForm({ ...form, grade: Number(e.target.value) })}>
                {[1,2,3,4].map(g => <option key={g} value={g}>{t('common.grade', { n: g })}</option>)}
              </select>
              <select style={inputStyle} value={form.quarter} onChange={e => setForm({ ...form, quarter: Number(e.target.value) })}>
                {[1,2,3,4].map(q => <option key={q} value={q}>{t('common.quarter', { n: q })}</option>)}
              </select>
            </div>
            <select style={inputStyle} value={form.difficulty} onChange={e => setForm({ ...form, difficulty: e.target.value })}>
              <option value="easy">{t('difficulty.easy')}</option>
              <option value="medium">{t('difficulty.medium')}</option>
              <option value="hard">{t('difficulty.hard')}</option>
            </select>
            <textarea style={{ ...inputStyle, height: '200px', resize: 'vertical' }} placeholder={t('text.contentPlaceholder')} value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} required />

            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', marginBottom: '0', marginTop: '0.5rem' }}>{t('text.questions')}</h3>
            {form.questions.map((q, i) => (
              <div key={i} style={{ background: 'var(--paper-dark)', border: '1px solid var(--border-soft)', borderRadius: '10px', padding: '0.9rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input style={{ ...inputStyle, flex: 1 }} placeholder={t('admin.questionPlaceholder', { n: i + 1 })} value={q.question} onChange={e => updateQ(i, 'question', e.target.value)} />
                  <button type="button" onClick={() => setForm(f => ({ ...f, questions: f.questions.filter((_, idx) => idx !== i) }))} style={{ padding: '10px 12px', background: 'none', border: '1px solid #e8b4b4', borderRadius: '8px', cursor: 'pointer', color: '#c0392b', flexShrink: 0 }}>✕</button>
                </div>
                {/* MC toggle */}
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontFamily: 'var(--font-body)', fontSize: '0.82rem', color: 'var(--ink-soft)', cursor: 'pointer' }}>
                  <input type="checkbox" checked={q.options?.length > 0} onChange={() => toggleMC(i)} />
                  {t('admin.mcToggle')}
                </label>
                {q.options?.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    {['A','B','C','D'].map((letter, oi) => (
                      <div key={oi} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: '0.85rem', color: 'var(--forest-deep)', width: '18px' }}>{letter}</span>
                        <input style={{ ...inputStyle, flex: 1 }} placeholder={t('admin.variant', { letter })} value={q.options[oi] || ''} onChange={e => updateOption(i, oi, e.target.value)} />
                      </div>
                    ))}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '2px' }}>
                      <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.82rem', color: 'var(--ink-soft)' }}>{t('admin.correctAnswer')}</span>
                      <select style={{ ...inputStyle, width: 'auto', padding: '6px 10px' }} value={q.answer} onChange={e => updateQ(i, 'answer', e.target.value)}>
                        <option value="">{t('admin.choose')}</option>
                        {['A','B','C','D'].map(l => <option key={l} value={l}>{l}</option>)}
                      </select>
                    </div>
                  </div>
                ) : (
                  <input style={inputStyle} placeholder={t('admin.answerOptional')} value={q.answer} onChange={e => updateQ(i, 'answer', e.target.value)} />
                )}
              </div>
            ))}
            <button type="button" onClick={() => setForm(f => ({ ...f, questions: [...f.questions, { question: '', answer: '', options: [] }] }))} style={{ alignSelf: 'flex-start', fontFamily: 'var(--font-body)', background: 'none', border: '1px solid var(--border)', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.85rem', color: 'var(--ink-soft)' }}>
              {t('text.addQuestion')}
            </button>
            <button type="submit" disabled={submitting} style={{ fontFamily: 'var(--font-body)', background: 'var(--forest)', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', cursor: submitting ? 'not-allowed' : 'pointer', fontSize: '1rem', fontWeight: 500, opacity: submitting ? 0.7 : 1, marginTop: '0.5rem' }}>
              {submitting ? t('common.saving') : `${t('admin.saveText')} · ${languageMeta(form.language).short}`}
            </button>
          </form>
        )}

        {/* Import */}
        {activeTab === 'import' && (
          <div>
            {/* Format guide */}
            <div style={{ background: 'var(--paper-dark)', border: '1px solid var(--border-soft)', borderRadius: '10px', padding: '1.25rem', marginBottom: '1.25rem' }}>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.85rem', color: 'var(--ink-muted)', marginBottom: '0.6rem', fontWeight: 600 }}>{t('admin.importRequired')}</p>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                {['"title"', '"content"', '"grade": 1–4', '"quarter": 1–4'].map(f => (
                  <span key={f} style={{ fontFamily: 'monospace', fontSize: '0.78rem', background: 'var(--forest)', color: 'white', padding: '2px 8px', borderRadius: '4px' }}>{f}</span>
                ))}
              </div>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.85rem', color: 'var(--ink-muted)', marginBottom: '0.6rem', fontWeight: 600 }}>{t('admin.importOptional')}</p>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                <span style={{ fontFamily: 'monospace', fontSize: '0.78rem', background: 'var(--paper-light)', border: '1px solid var(--forest)', color: 'var(--forest-deep)', padding: '2px 8px', borderRadius: '4px' }}>"language": {LANGUAGE_CODES.join(' | ')}</span>
              </div>
              <details>
                <summary style={{ fontFamily: 'var(--font-body)', fontSize: '0.82rem', color: 'var(--forest)', cursor: 'pointer' }}>{t('admin.importSample')}</summary>
                <pre style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: 'var(--ink-soft)', marginTop: '0.75rem', overflow: 'auto', whiteSpace: 'pre-wrap' }}>{`[
  {
    "title": "Bahor",
    "content": "Bahor keldi. Quyosh chiqdi...",
    "grade": 1,
    "quarter": 1,
    "language": "uz",
    "questions": [
      { "question": "Qaysi fasl haqida?", "answer": "Bahor" }
    ]
  },
  {
    "title": "Весна",
    "content": "Пришла весна. Выглянуло солнце...",
    "grade": 1,
    "quarter": 1,
    "language": "ru"
  }
]`}</pre>
              </details>
            </div>

            {/* Default language for items without "language" */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
              <label htmlFor="import-lang" style={{ fontFamily: 'var(--font-body)', fontSize: '0.85rem', color: 'var(--ink-soft)' }}>{t('admin.importDefaultLanguage')}</label>
              <select id="import-lang" value={importLang} onChange={e => setImportLang(e.target.value)} style={{ ...inputStyle, width: 'auto', padding: '6px 10px' }}>
                {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
              </select>
            </div>

            {/* File upload */}
            <div style={{ marginBottom: '0.75rem' }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontFamily: 'var(--font-body)', fontSize: '0.88rem', background: 'var(--paper-light)', border: '1px solid var(--border)', borderRadius: '8px', padding: '9px 18px', cursor: 'pointer', color: 'var(--ink-soft)' }}>
                {t('admin.importUpload')}
                <input type="file" accept=".json,application/json" style={{ display: 'none' }} onChange={loadImportFile} />
              </label>
              <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.82rem', color: 'var(--ink-muted)', marginLeft: '0.75rem' }}>{t('admin.importOrPaste')}</span>
            </div>

            <textarea
              style={{ ...inputStyle, height: '220px', resize: 'vertical', marginBottom: '1rem', fontFamily: 'monospace', fontSize: '0.82rem' }}
              placeholder='[{ "title": "...", "content": "...", "grade": 1, "quarter": 1 }]'
              value={importText}
              onChange={e => { setImportText(e.target.value); setImportResult(null); }}
            />

            {/* Results */}
            {importResult && (
              <div style={{ marginBottom: '1rem' }}>
                {importResult.error ? (
                  <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.88rem', padding: '0.75rem 1rem', borderRadius: '8px', background: '#fdf3f2', border: '1px solid #c0392b', color: '#c0392b' }}>
                    ✕ {importResult.error}
                  </div>
                ) : (
                  <div>
                    <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.9rem', padding: '0.75rem 1rem', borderRadius: '8px', background: importResult.errors.length === 0 ? '#eafaf1' : '#fffbeb', border: `1px solid ${importResult.errors.length === 0 ? '#27ae60' : '#f39c12'}`, color: importResult.errors.length === 0 ? '#27ae60' : '#b7791f', marginBottom: importResult.errors.length > 0 ? '0.5rem' : 0 }}>
                      {t('admin.importSuccess', { count: importResult.ok })}{importResult.errors.length > 0 ? t('admin.importErrorsCount', { count: importResult.errors.length }) : ''}
                    </div>
                    {importResult.errors.length > 0 && (
                      <div style={{ background: '#fdf3f2', border: '1px solid #e8b4b4', borderRadius: '8px', padding: '0.75rem 1rem' }}>
                        <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.82rem', color: '#c0392b', fontWeight: 600, marginBottom: '0.5rem' }}>{t('admin.importErrors')}</p>
                        <ul style={{ margin: 0, paddingLeft: '1.2rem' }}>
                          {importResult.errors.map((e, i) => (
                            <li key={i} style={{ fontFamily: 'var(--font-body)', fontSize: '0.82rem', color: '#c0392b', marginBottom: '3px' }}>{e}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button onClick={handleImport} disabled={importing || !importText.trim()} style={{ fontFamily: 'var(--font-body)', background: 'var(--forest)', color: 'white', border: 'none', padding: '12px 28px', borderRadius: '8px', cursor: importing || !importText.trim() ? 'not-allowed' : 'pointer', fontSize: '1rem', fontWeight: 500, opacity: importing || !importText.trim() ? 0.6 : 1 }}>
                {importing ? t('admin.importing') : t('admin.importButton')}
              </button>
              {importText && (
                <button onClick={() => { setImportText(''); setImportResult(null); }} style={{ fontFamily: 'var(--font-body)', background: 'none', border: '1px solid var(--border)', padding: '12px 20px', borderRadius: '8px', cursor: 'pointer', color: 'var(--ink-muted)', fontSize: '0.9rem' }}>
                  {t('common.clear')}
                </button>
              )}
            </div>
          </div>
        )}

        {/* List */}
        {activeTab === 'list' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {/* Language filter */}
            <div role="tablist" aria-label={t('admin.language')} style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
              {[{ code: 'all', label: t('admin.allLanguages'), count: texts.length }, ...byLanguage].map(l => {
                const active = listLang === l.code;
                return (
                  <button key={l.code} role="tab" aria-selected={active} onClick={() => setListLang(l.code)}
                    style={{ fontFamily: 'var(--font-body)', fontSize: '0.82rem', padding: '5px 12px', borderRadius: '16px', cursor: 'pointer', border: `1px solid ${active ? 'var(--forest)' : 'var(--border)'}`, background: active ? 'var(--forest)' : 'transparent', color: active ? 'white' : 'var(--ink-soft)' }}>
                    {l.label} ({l.count})
                  </button>
                );
              })}
            </div>
            {listedTexts.length === 0 && (
              <p style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-muted)', textAlign: 'center', padding: '3rem 0', fontStyle: 'italic' }}>{t('admin.listEmpty')}</p>
            )}
            {listedTexts.map(text => (
              <div key={text._id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'var(--paper-light)', border: '1px solid var(--border-soft)', borderRadius: '10px', padding: '1rem 1.5rem' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', color: 'var(--forest-deep)', marginBottom: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <LangBadge code={text.language || 'uz'} /> {text.title}
                  </div>
                  <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                    {t('common.grade', { n: text.grade })} • {t('common.quarter', { n: text.quarter })} {text.questions?.length > 0 ? `• ${t('common.questionsCount', { count: text.questions.length })}` : ''}
                  </div>
                </div>
                <Link to={`/sinf/${text.grade}/chorak/${text.quarter}/matn/${text._id}`} style={{ fontFamily: 'var(--font-body)', fontSize: '0.82rem', color: 'var(--forest)', textDecoration: 'none', border: '1px solid var(--border)', padding: '5px 12px', borderRadius: '6px' }}>{t('common.view')}</Link>
              </div>
            ))}
          </div>
        )}
        {/* Creators tab */}
        {activeTab === 'creators' && (
          <div>
            {/* Form */}
            <div style={{ background: 'var(--paper-light)', border: '1px solid var(--border-soft)', borderRadius: '12px', padding: '1.5rem', marginBottom: '2rem' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', marginBottom: '1rem', color: 'var(--forest-deep)' }}>
                {editingCreator ? t('admin.creatorEditTitle') : t('admin.creatorNewTitle')}
              </h3>
              <form onSubmit={handleCreatorSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <input style={inputStyle} placeholder={t('admin.creatorName')} value={creatorForm.name} onChange={e => setCreatorForm({ ...creatorForm, name: e.target.value })} required />
                  <input style={inputStyle} placeholder={t('admin.creatorRole')} value={creatorForm.role} onChange={e => setCreatorForm({ ...creatorForm, role: e.target.value })} required />
                </div>
                {/* Avatar upload */}
                <div>
                  <label style={{ fontFamily: 'var(--font-body)', fontSize: '0.82rem', color: 'var(--ink-muted)', display: 'block', marginBottom: '6px' }}>{t('admin.creatorAvatar')}</label>
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    {/* Preview */}
                    <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'var(--paper-dark)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.6rem', overflow: 'hidden', flexShrink: 0 }}>
                      {creatorForm.avatar ? (
                        creatorForm.avatar.startsWith('data:') || creatorForm.avatar.startsWith('http') ? (
                          <img src={creatorForm.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : creatorForm.avatar
                      ) : '👤'}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
                      {/* File upload button */}
                      <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontFamily: 'var(--font-body)', fontSize: '0.85rem', background: 'var(--paper-light)', border: '1px solid var(--border)', borderRadius: '7px', padding: '7px 14px', cursor: 'pointer', color: 'var(--ink-soft)', width: 'fit-content' }}>
                        {t('admin.creatorUpload')}
                        <input
                          type="file"
                          accept="image/*"
                          style={{ display: 'none' }}
                          onChange={e => {
                            const file = e.target.files[0];
                            if (!file) return;
                            if (file.size > 2 * 1024 * 1024) { alert(t('admin.creatorImageTooBig')); return; }
                            const reader = new FileReader();
                            reader.onload = ev => setCreatorForm(f => ({ ...f, avatar: ev.target.result }));
                            reader.readAsDataURL(file);
                          }}
                        />
                      </label>
                      {/* Emoji / URL fallback */}
                      <input
                        style={{ ...inputStyle, fontSize: '0.85rem', padding: '7px 12px' }}
                        placeholder={t('admin.creatorEmoji')}
                        value={creatorForm.avatar.startsWith('data:') ? '' : creatorForm.avatar}
                        onChange={e => setCreatorForm({ ...creatorForm, avatar: e.target.value })}
                      />
                    </div>
                    {creatorForm.avatar && (
                      <button type="button" onClick={() => setCreatorForm(f => ({ ...f, avatar: '' }))} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-muted)', fontSize: '1.1rem', padding: '4px' }} title={t('common.delete')}>✕</button>
                    )}
                  </div>
                </div>
                <textarea style={{ ...inputStyle, height: '80px', resize: 'vertical' }} placeholder={t('admin.creatorBio')} value={creatorForm.bio} onChange={e => setCreatorForm({ ...creatorForm, bio: e.target.value })} />
                <input style={{ ...inputStyle, width: '120px' }} type="number" placeholder={t('admin.creatorOrder')} value={creatorForm.order} onChange={e => setCreatorForm({ ...creatorForm, order: Number(e.target.value) })} min={0} />
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button type="submit" disabled={savingCreator} style={{ fontFamily: 'var(--font-body)', background: 'var(--forest)', color: 'white', border: 'none', padding: '10px 24px', borderRadius: '8px', cursor: savingCreator ? 'not-allowed' : 'pointer', fontWeight: 500, opacity: savingCreator ? 0.7 : 1 }}>
                    {savingCreator ? t('common.saving') : editingCreator ? t('common.save') : t('common.add')}
                  </button>
                  {editingCreator && (
                    <button type="button" onClick={() => { setEditingCreator(null); setCreatorForm(emptyCreator); }} style={{ fontFamily: 'var(--font-body)', background: 'none', border: '1px solid var(--border)', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', color: 'var(--ink-soft)' }}>
                      {t('common.cancel')}
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {creators.length === 0 && (
                <p style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-muted)', textAlign: 'center', padding: '2rem', fontStyle: 'italic' }}>{t('admin.creatorsEmpty')}</p>
              )}
              {creators.map(c => (
                <div key={c._id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'var(--paper-light)', border: '1px solid var(--border-soft)', borderRadius: '10px', padding: '1rem 1.5rem' }}>
                  <div style={{ fontSize: '2rem', width: '48px', height: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--paper-dark)', borderRadius: '50%', flexShrink: 0 }}>
                    {c.avatar && (c.avatar.startsWith('http') || c.avatar.startsWith('data:')) ? (
                      <img src={c.avatar} alt={c.name} style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover' }} />
                    ) : (
                      c.avatar || '👤'
                    )}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', color: 'var(--forest-deep)' }}>{c.name}</div>
                    <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.82rem', color: 'var(--ink-muted)' }}>{c.role}</div>
                    {c.bio && <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: 'var(--ink-muted)', marginTop: '2px' }}>{c.bio}</div>}
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button onClick={() => startEditCreator(c)} style={{ fontFamily: 'var(--font-body)', background: 'none', border: '1px solid var(--border)', padding: '6px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '0.82rem', color: 'var(--ink-soft)' }}>✎</button>
                    <button onClick={() => deleteCreator(c._id)} style={{ fontFamily: 'var(--font-body)', background: 'none', border: '1px solid #e8b4b4', padding: '6px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '0.82rem', color: '#c0392b' }}>✕</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Users tab */}
        {activeTab === 'users' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.88rem', color: 'var(--ink-muted)' }}>
                <Trans i18nKey="admin.usersTotal" values={{ count: users.length }} components={{ b: <strong /> }} />
              </p>
              <button
                onClick={fetchUsers}
                style={{ fontFamily: 'var(--font-body)', background: 'none', border: '1px solid var(--border)', padding: '6px 16px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.85rem', color: 'var(--ink-soft)' }}
              >
                ↻ {t('common.refresh')}
              </button>
            </div>

            {users.length === 0 ? (
              <p style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-muted)', textAlign: 'center', padding: '3rem 0', fontStyle: 'italic' }}>{t('admin.usersEmpty')}</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {users.map(u => (
                  <div key={u._id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'var(--paper-light)', border: '1px solid var(--border-soft)', borderRadius: '10px', padding: '0.9rem 1.25rem', flexWrap: 'wrap' }}>
                    {/* Avatar / initials */}
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: u.role === 'admin' ? 'var(--forest)' : u.role === 'teacher' ? '#f0a500' : 'var(--paper-dark)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', color: u.role === 'student' ? 'var(--ink-muted)' : 'white', fontWeight: 700, flexShrink: 0, fontFamily: 'var(--font-display)' }}>
                      {u.name?.[0]?.toUpperCase() || '?'}
                    </div>
                    {/* Info */}
                    <div style={{ flex: 1, minWidth: '160px' }}>
                      <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.95rem', color: 'var(--forest-deep)' }}>{u.name}</div>
                      <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.78rem', color: 'var(--ink-muted)' }}>{u.email}</div>
                    </div>
                    {/* Role badge */}
                    <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.75rem', padding: '3px 10px', borderRadius: '20px', fontWeight: 600,
                      background: u.role === 'admin' ? '#d4edda' : u.role === 'teacher' ? '#fff3cd' : '#e8eaf6',
                      color: u.role === 'admin' ? '#155724' : u.role === 'teacher' ? '#856404' : '#3949ab'
                    }}>
                      {u.role === 'admin' ? `🛡 ${t('roles.admin')}` : u.role === 'teacher' ? `👩‍🏫 ${t('roles.teacher')}` : `🎓 ${t('roles.student')}`}
                    </span>
                    {/* Interface language */}
                    {u.language && <LangBadge code={u.language} />}
                    {/* Joined date */}
                    <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.75rem', color: 'var(--ink-muted)', minWidth: '80px', textAlign: 'right' }}>
                      {new Date(u.createdAt).toLocaleDateString(languageMeta(uiLang).date, { year: 'numeric', month: 'short', day: 'numeric' })}
                    </span>
                    {/* Actions */}
                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                      {u.role !== 'teacher' && (
                        <button onClick={() => changeRole(u._id, 'teacher')} title={t('admin.makeTeacher')}
                          style={{ fontFamily: 'var(--font-body)', fontSize: '0.78rem', background: 'none', border: '1px solid #856404', color: '#856404', padding: '5px 10px', borderRadius: '6px', cursor: 'pointer' }}>
                          👩‍🏫
                        </button>
                      )}
                      {u.role !== 'student' && (
                        <button onClick={() => changeRole(u._id, 'student')} title={t('admin.makeStudent')}
                          style={{ fontFamily: 'var(--font-body)', fontSize: '0.78rem', background: 'none', border: '1px solid #3949ab', color: '#3949ab', padding: '5px 10px', borderRadius: '6px', cursor: 'pointer' }}>
                          🎓
                        </button>
                      )}
                      {u.role !== 'admin' && (
                        <button onClick={() => changeRole(u._id, 'admin')} title={t('admin.makeAdmin')}
                          style={{ fontFamily: 'var(--font-body)', fontSize: '0.78rem', background: 'none', border: '1px solid var(--forest)', color: 'var(--forest)', padding: '5px 10px', borderRadius: '6px', cursor: 'pointer' }}>
                          🛡
                        </button>
                      )}
                      <button
                        onClick={() => deleteUser(u._id)}
                        title={t('common.delete')}
                        style={{ fontFamily: 'var(--font-body)', fontSize: '0.78rem', background: 'none', border: '1px solid #e8b4b4', color: '#c0392b', padding: '5px 12px', borderRadius: '6px', cursor: 'pointer' }}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <BackButton to="/" label={t('common.backHome')} />
      </div>
    </div>
  );
}

export default Admin;
