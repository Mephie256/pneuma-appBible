'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Search, Home, ArrowLeft, BookOpen, List, X, ChevronRight, Sparkles, AlignLeft, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { useTranslationStore } from '@/lib/store';

interface BookInfo {
  id: number;
  name_english: string;
  name_luganda: string;
  abbreviation_english: string;
  abbreviation_luganda: string;
  testament: string;
  chapters: number;
  total_chapters?: number;
}

interface OutlineItem {
  id: number;
  title: string;
  content: string;
  chapter: number | null;
  order_index: number;
}

// ─── THEME SYSTEM ───────────────────────────────────────
type ThemeKey = 'white' | 'sepia' | 'dark';

const THEMES: Record<ThemeKey, {
  label: string;
  icon: string;
  isDark: boolean;
  pageBg: string;
  headerBg: string;
  headerBorder: string;
  text: string;
  textMuted: string;
  textFaint: string;
  textLabel: string;
  border: string;
  cardBg: string;
  modalBg: string;
  modalBorder: string;
  inputBg: string;
  chapterBtnBg: string;
  chapterBtnText: string;
  chapterBtnBorder: string;
  statCardBg: string;
  footerBg: string;
  searchText: string;
}> = {
  white: {
    label: 'Light',
    icon: '☀️',
    isDark: false,
    pageBg: 'linear-gradient(135deg, #f0f4ff 0%, #ffffff 50%, #f8f0ff 100%)',
    headerBg: 'rgba(255,255,255,0.97)',
    headerBorder: 'rgba(0,0,0,0.09)',
    text: '#111827',
    textMuted: '#374151',
    textFaint: '#6b7280',
    textLabel: '#9ca3af',
    border: 'rgba(0,0,0,0.09)',
    cardBg: 'rgba(255,255,255,0.85)',
    modalBg: 'linear-gradient(160deg, #ffffff 0%, #f8f9fc 60%, #f0f4ff 100%)',
    modalBorder: 'rgba(0,0,0,0.1)',
    inputBg: 'rgba(0,0,0,0.05)',
    chapterBtnBg: '#ffffff',
    chapterBtnText: '#374151',
    chapterBtnBorder: 'rgba(0,0,0,0.1)',
    statCardBg: 'rgba(255,255,255,0.7)',
    footerBg: 'rgba(240,244,255,0.95)',
    searchText: '#111827',
  },
  sepia: {
    label: 'Sepia',
    icon: '📜',
    isDark: false,
    pageBg: 'linear-gradient(135deg, #f5ead4 0%, #ede0c4 50%, #f0e6d0 100%)',
    headerBg: 'rgba(245,234,212,0.98)',
    headerBorder: 'rgba(120,80,30,0.2)',
    text: '#2c1a07',
    textMuted: '#4a3015',
    textFaint: '#7a5c30',
    textLabel: '#a07840',
    border: 'rgba(120,80,30,0.2)',
    cardBg: 'rgba(245,234,212,0.8)',
    modalBg: 'linear-gradient(160deg, #fdf6e8 0%, #f5ead4 60%, #ede0c4 100%)',
    modalBorder: 'rgba(120,80,30,0.2)',
    inputBg: 'rgba(120,80,30,0.07)',
    chapterBtnBg: 'rgba(245,234,212,0.9)',
    chapterBtnText: '#3b2510',
    chapterBtnBorder: 'rgba(120,80,30,0.2)',
    statCardBg: 'rgba(245,234,212,0.7)',
    footerBg: 'rgba(237,224,196,0.98)',
    searchText: '#2c1a07',
  },
  dark: {
    label: 'Dark Blue',
    icon: '🌙',
    isDark: true,
    pageBg: 'linear-gradient(135deg, #07091a 0%, #0c1232 40%, #071020 100%)',
    headerBg: 'rgba(7,9,26,0.95)',
    headerBorder: 'rgba(129,140,248,0.2)',
    text: '#f0f4ff',
    textMuted: '#b8c4e0',
    textFaint: '#7285b0',
    textLabel: '#455078',
    border: 'rgba(255,255,255,0.08)',
    cardBg: 'rgba(255,255,255,0.04)',
    modalBg: 'linear-gradient(160deg, #1a1040 0%, #0f0c29 60%, #0c1a3a 100%)',
    modalBorder: 'rgba(167,139,250,0.25)',
    inputBg: 'rgba(255,255,255,0.08)',
    chapterBtnBg: 'rgba(255,255,255,0.05)',
    chapterBtnText: '#c8d4f0',
    chapterBtnBorder: 'rgba(255,255,255,0.1)',
    statCardBg: 'rgba(255,255,255,0.05)',
    footerBg: 'rgba(7,9,26,0.97)',
    searchText: '#f0f4ff',
  },
};

const NEW_LOGO = 'https://app-cdn.appgen.com/f81ce8c5-5bb9-49c7-b043-fd6438f7bc50/assets/uploaded_1771966469133_2fhtt4l.png';

export default function BookReaderPage() {
  const params = useParams();
  const router = useRouter();
  const bookId = params?.book ? String(params.book) : null;
  const { selectedTranslation } = useTranslationStore();

  const [bookInfo, setBookInfo] = useState<BookInfo | null>(null);
  const [introductionEn, setIntroductionEn] = useState<string>('');
  const [introductionLu, setIntroductionLu] = useState<string>('');
  const [outlineItems, setOutlineItems] = useState<OutlineItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Theme — default is LIGHT (white)
  const [theme, setTheme] = useState<ThemeKey>('white');

  // Modal states
  const [showIntroModal, setShowIntroModal] = useState(false);
  const [showOutlineModal, setShowOutlineModal] = useState(false);
  const [introLoading, setIntroLoading] = useState(false);
  const [outlineLoading, setOutlineLoading] = useState(false);
  const [introLang, setIntroLang] = useState<'en' | 'lu'>('en');

  const [hoveredChapter, setHoveredChapter] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [showSearch, setShowSearch] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  // Load saved theme
  useEffect(() => {
    try {
      const saved = localStorage.getItem('bible-theme') as ThemeKey | null;
      if (saved && THEMES[saved]) setTheme(saved);
    } catch {}
  }, []);

  const switchTheme = (t: ThemeKey) => {
    setTheme(t);
    try { localStorage.setItem('bible-theme', t); } catch {}
  };

  useEffect(() => {
    if (!bookId) return;
    const fetchBookInfo = async () => {
      setLoading(true);
      setError(null);
      try {
        const bookIdNum = parseInt(bookId);
        if (isNaN(bookIdNum)) { setError('Invalid book ID'); setLoading(false); return; }
        const response = await fetch(`/api/bible-books?id=${bookIdNum}`);
        if (!response.ok) { setError('Book not found'); setLoading(false); return; }
        const data = await response.json();
        if (!data.success || !data.book) { setError('Book not found'); setLoading(false); return; }
        const book = data.book;
        if (!book.chapters && book.total_chapters) book.chapters = book.total_chapters;
        setBookInfo(book);
      } catch (err) {
        setError('Failed to load book');
      } finally {
        setLoading(false);
      }
    };
    fetchBookInfo();
  }, [bookId]);

  const fetchIntroduction = async () => {
    if (!bookInfo || introductionEn || introductionLu) return;
    setIntroLoading(true);
    try {
      const res = await fetch(`/api/introduction?book=${encodeURIComponent(bookInfo.name_english)}&type=book_introduction`);
      const data = await res.json();
      setIntroductionEn(data.english_introduction || '');
      setIntroductionLu(data.luganda_introduction || '');
    } catch {}
    setIntroLoading(false);
  };

  const fetchOutline = async () => {
    if (!bookInfo || outlineItems.length > 0) return;
    setOutlineLoading(true);
    try {
      const res = await fetch(`/api/outlines?book_id=${bookInfo.id}&language=english`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setOutlineItems(data as OutlineItem[]);
      }
    } catch {}
    setOutlineLoading(false);
  };

  const handleOpenIntro = async () => {
    setShowIntroModal(true);
    await fetchIntroduction();
  };

  const handleOpenOutline = async () => {
    setShowOutlineModal(true);
    await fetchOutline();
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}`);
      const data = await response.json();
      setSearchResults(data.results || []);
      setShowSearch(true);
    } catch {}
  };

  const chapterCount = bookInfo?.chapters ?? bookInfo?.total_chapters ?? 0;
  const isOT = bookInfo?.testament?.toLowerCase().includes('old') || bookInfo?.testament === 'OT';

  const accentColor = isOT ? '#f59e0b' : '#818cf8';
  const accentGlow  = isOT ? 'rgba(245,158,11,0.35)' : 'rgba(129,140,248,0.35)';
  const accentDark  = isOT ? '#b45309' : '#4f46e5';
  const accentSoft  = isOT ? 'rgba(245,158,11,0.12)' : 'rgba(129,140,248,0.12)';
  const accentBorder = isOT ? 'rgba(245,158,11,0.35)' : 'rgba(129,140,248,0.35)';

  const T = THEMES[theme];

  const currentIntroText = introLang === 'en' ? introductionEn : introductionLu;

  // Get book name based on selected translation
  const bookName = selectedTranslation === 'luganda' ? bookInfo?.name_luganda : bookInfo?.name_english;
  const bookSubName = selectedTranslation === 'luganda' ? bookInfo?.name_english : bookInfo?.name_luganda;

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: '#f0f4ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: 72, height: 72, borderRadius: '50%', margin: '0 auto 24px', border: '3px solid transparent', borderTopColor: '#f59e0b', borderRightColor: '#818cf8', animation: 'spin 1s linear infinite', boxShadow: '0 0 30px rgba(245,158,11,0.3)' }} />
          <p style={{ color: '#6b7280', fontSize: 16, letterSpacing: 2, textTransform: 'uppercase' }}>Loading Book…</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    );
  }

  if (error || !bookInfo) {
    return (
      <div style={{ minHeight: '100vh', background: '#f0f4ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', padding: 40 }}>
          <p style={{ color: '#ef4444', fontSize: 20, marginBottom: 16 }}>{error || 'Book not found'}</p>
          <Link href="/bible-reader" style={{ color: '#f59e0b', textDecoration: 'underline' }}>← Back to Bible Reader</Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: T.pageBg, position: 'relative', overflowX: 'hidden' }}>

      <style>{`
        @keyframes float1 { 0%,100%{transform:translateY(0px)} 50%{transform:translateY(-30px)} }
        @keyframes float2 { 0%,100%{transform:translateY(0px)} 50%{transform:translateY(25px)} }
        @keyframes float3 { 0%,100%{transform:scale(1)} 50%{transform:scale(1.1)} }
        @keyframes shimmer { 0%{background-position:-200% center} 100%{background-position:200% center} }
        @keyframes pulse-glow { 0%,100%{box-shadow:0 0 20px ${accentGlow}} 50%{box-shadow:0 0 40px ${accentGlow},0 0 60px ${accentGlow}} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        @keyframes spin { to{transform:rotate(360deg)} }
        @keyframes slideUp { from{opacity:0;transform:translateY(100%)} to{opacity:1;transform:translateY(0)} }
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
        
        /* ⚡ FIX: Preserve ALL inline styles including colors from backend */
        .intro-content * { 
          color: inherit !important; 
        }
        .intro-content p { 
          margin-bottom: 12px; 
          line-height: 1.9; 
        }
        .intro-content h1, .intro-content h2, .intro-content h3, 
        .intro-content h4, .intro-content h5, .intro-content h6 { 
          margin: 20px 0 10px; 
          font-weight: 700;
        }
        .intro-content h1 { font-size: 1.5em; }
        .intro-content h2 { font-size: 1.35em; }
        .intro-content h3 { font-size: 1.2em; }
        .intro-content strong, .intro-content b { 
          font-weight: 700; 
        }
        .intro-content em, .intro-content i { 
          font-style: italic; 
        }
        .intro-content u { 
          text-decoration: underline; 
        }
        
        .outline-item:hover { background: ${T.isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)'} !important; }
        .chapter-btn:hover { transform: translateY(-4px) scale(1.08) !important; background: linear-gradient(135deg, ${accentDark}, ${accentColor}) !important; color: #fff !important; border-color: ${accentColor} !important; box-shadow: 0 8px 30px ${accentGlow}, 0 0 20px ${accentGlow} !important; }
      `}</style>

      {/* Subtle background orbs */}
      {!T.isDark && (
        <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: '10%', left: '5%', width: 400, height: 400, borderRadius: '50%', background: `radial-gradient(circle, ${accentGlow} 0%, transparent 70%)`, opacity: 0.4, animation: 'float1 8s ease-in-out infinite' }} />
          <div style={{ position: 'absolute', bottom: '15%', right: '8%', width: 350, height: 350, borderRadius: '50%', background: `radial-gradient(circle, rgba(167,139,250,0.1) 0%, transparent 70%)`, opacity: 0.5, animation: 'float2 10s ease-in-out infinite' }} />
        </div>
      )}
      {T.isDark && (
        <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: '10%', left: '5%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(245,158,11,0.1) 0%, transparent 70%)', animation: 'float1 8s ease-in-out infinite' }} />
          <div style={{ position: 'absolute', bottom: '15%', right: '8%', width: 350, height: 350, borderRadius: '50%', background: 'radial-gradient(circle, rgba(129,140,248,0.1) 0%, transparent 70%)', animation: 'float2 10s ease-in-out infinite' }} />
        </div>
      )}

      {/* ─── HEADER ─── */}
      <header style={{
        position: 'sticky', top: 0, zIndex: 100,
        background: T.headerBg,
        backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
        borderBottom: `1px solid ${T.headerBorder}`,
        boxShadow: T.isDark
          ? `0 4px 30px rgba(0,0,0,0.4), 0 1px 0 ${accentBorder}`
          : '0 2px 16px rgba(0,0,0,0.07)',
      }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px', height: 70, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>

          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <Link href="/bible-reader"
              style={{ display: 'flex', alignItems: 'center', gap: 8, color: T.textMuted, textDecoration: 'none', padding: '8px 14px', borderRadius: 10, border: `1px solid ${T.border}`, background: T.cardBg, transition: 'all 0.2s', fontSize: 14, fontWeight: 500 }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = accentSoft; (e.currentTarget as HTMLElement).style.borderColor = accentBorder; (e.currentTarget as HTMLElement).style.color = accentColor; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = T.cardBg; (e.currentTarget as HTMLElement).style.borderColor = T.border; (e.currentTarget as HTMLElement).style.color = T.textMuted; }}
            >
              <ArrowLeft size={16} /><span>Back</span>
            </Link>

            <Link href="/bible-reader" style={{ display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none' }}>
              <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', inset: -4, borderRadius: '50%', background: `radial-gradient(circle, ${accentGlow} 0%, transparent 70%)`, animation: 'pulse-glow 3s ease-in-out infinite' }} />
                <img
                  src={NEW_LOGO}
                  alt="Pray-Read Bible Logo"
                  style={{ height: 44, width: 44, borderRadius: '50%', position: 'relative', zIndex: 1, objectFit: 'cover' }}
                />
              </div>
            </Link>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>

            {/* ── THEME SWITCHER ── */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 2,
              padding: '3px', borderRadius: 10,
              border: `1px solid ${T.border}`,
              background: T.cardBg,
            }}>
              {(['white', 'sepia', 'dark'] as ThemeKey[]).map(t => (
                <button
                  key={t}
                  onClick={() => switchTheme(t)}
                  title={THEMES[t].label}
                  style={{
                    width: 30, height: 30, borderRadius: 7, border: 'none', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15,
                    background: theme === t
                      ? (t === 'white' ? '#fff' : t === 'sepia' ? '#f5ead4' : '#0c1232')
                      : 'transparent',
                    outline: theme === t ? `2px solid ${accentColor}` : 'none',
                    outlineOffset: 1, transition: 'all 0.2s',
                    boxShadow: theme === t ? '0 2px 8px rgba(0,0,0,0.12)' : 'none',
                  }}
                >
                  {THEMES[t].icon}
                </button>
              ))}
            </div>

            {/* Search */}
            <div style={{ position: 'relative' }}>
              <input
                ref={searchRef}
                type="text"
                placeholder="Search Bible…"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                onKeyPress={e => e.key === 'Enter' && handleSearch()}
                onFocus={() => setSearchOpen(true)}
                onBlur={() => setSearchOpen(false)}
                style={{
                  padding: '9px 16px 9px 40px', borderRadius: 12,
                  border: `1px solid ${searchOpen ? accentColor : T.border}`,
                  background: T.inputBg,
                  color: T.searchText, fontSize: 14, outline: 'none', width: 220, transition: 'all 0.3s',
                  boxShadow: searchOpen ? `0 0 20px ${accentGlow}` : 'none',
                }}
              />
              <Search size={16} style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: accentColor }} />
            </div>

            <Link href="/"
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 40, height: 40, borderRadius: 10, border: `1px solid ${T.border}`, background: T.cardBg, color: T.textMuted, textDecoration: 'none', transition: 'all 0.2s' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = accentSoft; (e.currentTarget as HTMLElement).style.color = accentColor; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = T.cardBg; (e.currentTarget as HTMLElement).style.color = T.textMuted; }}
            >
              <Home size={18} />
            </Link>
          </div>
        </div>
      </header>

      {/* ─── BOOK HERO BANNER ─── */}
      <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', padding: '60px 24px 20px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 18px', borderRadius: 20, marginBottom: 20, background: accentSoft, border: `1px solid ${accentBorder}`, color: accentColor, fontSize: 12, fontWeight: 600, letterSpacing: 2, textTransform: 'uppercase' }}>
          <Sparkles size={13} />
          {isOT ? 'Old Testament' : 'New Testament'}
          <Sparkles size={13} />
        </div>

        {/* FIX: use backgroundImage instead of background to avoid shorthand/non-shorthand conflict */}
        <h1 style={{
          fontSize: 'clamp(42px, 8vw, 80px)', fontWeight: 900, letterSpacing: 6,
          textTransform: 'uppercase', margin: '0 0 8px',
          backgroundImage: T.isDark
            ? `linear-gradient(135deg, #fff 0%, ${accentColor} 50%, #fff 100%)`
            : `linear-gradient(135deg, ${T.text} 0%, ${accentColor} 50%, ${T.text} 100%)`,
          backgroundSize: '200% auto',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
          animation: 'shimmer 4s linear infinite', lineHeight: 1.1,
        }}>
          {bookName}
        </h1>

        <p style={{ color: T.textFaint, fontSize: 16, letterSpacing: 4, textTransform: 'uppercase', marginBottom: 28 }}>
          {bookSubName}
        </p>

        {/* Stats Row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, flexWrap: 'wrap', marginBottom: 36 }}>
          {[
            { label: 'Chapters', value: chapterCount },
            { label: 'Testament', value: isOT ? 'Old' : 'New' },
            { label: 'Abbreviation', value: selectedTranslation === 'luganda' ? bookInfo.abbreviation_luganda : bookInfo.abbreviation_english },
          ].map((stat, i) => (
            <div key={i} style={{
              padding: '12px 24px', borderRadius: 12,
              background: T.statCardBg,
              backdropFilter: 'blur(10px)',
              border: `1px solid ${T.border}`, textAlign: 'center',
              boxShadow: T.isDark ? 'none' : '0 2px 10px rgba(0,0,0,0.06)',
            }}>
              <div style={{ color: accentColor, fontWeight: 700, fontSize: 20 }}>{stat.value}</div>
              <div style={{ color: T.textLabel, fontSize: 11, letterSpacing: 2, textTransform: 'uppercase', marginTop: 2 }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* ─── INTRODUCTION & OUTLINE BUTTONS ─── */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, flexWrap: 'wrap', marginBottom: 16 }}>

          {/* Introduction Button */}
          <button
            onClick={handleOpenIntro}
            style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '14px 28px', borderRadius: 16,
              border: `1.5px solid ${accentBorder}`,
              background: T.isDark
                ? (isOT ? 'linear-gradient(135deg, rgba(245,158,11,0.15) 0%, rgba(180,83,9,0.08) 100%)' : 'linear-gradient(135deg, rgba(129,140,248,0.15) 0%, rgba(79,70,229,0.08) 100%)')
                : (isOT ? 'linear-gradient(135deg, rgba(245,158,11,0.12) 0%, rgba(245,158,11,0.04) 100%)' : 'linear-gradient(135deg, rgba(129,140,248,0.12) 0%, rgba(129,140,248,0.04) 100%)'),
              backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
              color: T.text, cursor: 'pointer', fontSize: 15, fontWeight: 600,
              transition: 'all 0.3s',
              boxShadow: T.isDark ? `0 4px 24px ${accentGlow}, inset 0 1px 0 rgba(255,255,255,0.1)` : `0 4px 20px ${accentGlow}`,
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(-3px)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'; }}
          >
            <div style={{ width: 36, height: 36, borderRadius: 10, background: accentSoft, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <BookOpen size={18} style={{ color: accentColor }} />
            </div>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: T.text }}>Book Introduction</div>
              <div style={{ fontSize: 11, color: T.textFaint, marginTop: 1 }}>Overview & background</div>
            </div>
          </button>

          {/* Outline Button */}
          <button
            onClick={handleOpenOutline}
            style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '14px 28px', borderRadius: 16,
              border: '1.5px solid rgba(99,102,241,0.4)',
              background: T.isDark
                ? 'linear-gradient(135deg, rgba(99,102,241,0.15) 0%, rgba(67,56,202,0.08) 100%)'
                : 'linear-gradient(135deg, rgba(99,102,241,0.1) 0%, rgba(99,102,241,0.04) 100%)',
              backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
              color: T.text, cursor: 'pointer', fontSize: 15, fontWeight: 600,
              transition: 'all 0.3s',
              boxShadow: T.isDark ? '0 4px 24px rgba(99,102,241,0.25), inset 0 1px 0 rgba(255,255,255,0.1)' : '0 4px 20px rgba(99,102,241,0.15)',
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(-3px)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'; }}
          >
            <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(99,102,241,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <AlignLeft size={18} style={{ color: '#818cf8' }} />
            </div>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: T.text }}>Book Outline</div>
              <div style={{ fontSize: 11, color: T.textFaint, marginTop: 1 }}>Structure & themes</div>
            </div>
          </button>
        </div>

        {/* Divider */}
        <div style={{ maxWidth: 600, margin: '28px auto 0', height: 1, background: `linear-gradient(90deg, transparent, ${accentColor}40, transparent)` }} />
      </div>

      {/* ─── CHAPTERS SECTION ─── */}
      <div style={{ position: 'relative', zIndex: 1, maxWidth: 1100, margin: '0 auto', padding: '32px 24px 60px' }}>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
          <div style={{ width: 4, height: 32, borderRadius: 2, background: `linear-gradient(to bottom, ${accentColor}, transparent)` }} />
          <h2 style={{ color: T.text, fontSize: 22, fontWeight: 700, margin: 0 }}>Select a Chapter</h2>
        </div>

        {/* Chapter Buttons Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(72px, 1fr))', gap: 12, marginBottom: 40 }}>
          {Array.from({ length: chapterCount }, (_, i) => i + 1).map((chapter) => (
            <Link
              key={chapter}
              href={`/bible-reader/${bookInfo.id}/${chapter}`}
              className="chapter-btn"
              title={`Chapter ${chapter}`}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                height: 68, borderRadius: 14, fontWeight: 700, fontSize: 18,
                textDecoration: 'none', transition: 'all 0.25s cubic-bezier(0.34,1.56,0.64,1)',
                position: 'relative', overflow: 'hidden',
                background: T.chapterBtnBg,
                border: `1px solid ${T.chapterBtnBorder}`,
                color: T.chapterBtnText,
                boxShadow: T.isDark ? 'none' : '0 2px 8px rgba(0,0,0,0.06)',
                backdropFilter: 'blur(10px)',
              }}
              onMouseEnter={() => setHoveredChapter(chapter)}
              onMouseLeave={() => setHoveredChapter(null)}
            >
              {chapter}
            </Link>
          ))}
        </div>

        {/* Search Results */}
        {showSearch && searchResults.length > 0 && (
          <div style={{ borderRadius: 20, overflow: 'hidden', marginBottom: 28, background: T.cardBg, border: `1px solid ${T.border}`, backdropFilter: 'blur(20px)', animation: 'fadeUp 0.4s ease-out' }}>
            <div style={{ padding: '20px 24px', borderBottom: `1px solid ${T.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ color: T.text, fontSize: 18, fontWeight: 700, margin: 0 }}>Search Results <span style={{ color: accentColor }}>({searchResults.length})</span></h3>
              <button onClick={() => setShowSearch(false)} style={{ background: 'none', border: 'none', color: T.textMuted, cursor: 'pointer', padding: 4 }}><X size={18} /></button>
            </div>
            <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
              {searchResults.map((result, index) => (
                <div key={index} style={{ padding: '14px 18px', borderRadius: 12, background: T.statCardBg, borderLeft: `3px solid ${accentColor}` }}>
                  <div style={{ color: accentColor, fontWeight: 600, fontSize: 13, marginBottom: 6 }}>{result.book_name} {result.chapter_number}:{result.verse_number}</div>
                  <div style={{ color: T.textMuted, fontSize: 15, lineHeight: 1.6 }}>{result.verse_text}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ─── FOOTER ─── */}
      <footer style={{ position: 'relative', zIndex: 1, background: T.footerBg, backdropFilter: 'blur(20px)', borderTop: `1px solid ${T.border}`, padding: '40px 24px' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', textAlign: 'center' }}>
          <div style={{ position: 'relative', display: 'inline-block', marginBottom: 16 }}>
            <div style={{ position: 'absolute', inset: -10, borderRadius: '50%', background: `radial-gradient(circle, ${accentGlow} 0%, transparent 70%)` }} />
            <img
              src={NEW_LOGO}
              alt="Pray-Read Bible Logo"
              style={{ height: 64, width: 64, position: 'relative', zIndex: 1, objectFit: 'cover', borderRadius: '50%' }}
            />
          </div>
          <div style={{ color: T.textFaint, fontSize: 13, marginBottom: 20 }}>Reading · Praying · Living the Word</div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 24, flexWrap: 'wrap', marginBottom: 24 }}>
            {[{ label: 'Bible Reader', href: '/bible-reader' }, { label: 'Community', href: '/community' }, { label: 'About', href: '/about' }].map((link, i) => (
              <Link key={i} href={link.href} style={{ color: T.textFaint, fontSize: 13, textDecoration: 'none', transition: 'color 0.2s', display: 'flex', alignItems: 'center', gap: 4 }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = accentColor}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = T.textFaint}
              ><ChevronRight size={12} />{link.label}</Link>
            ))}
          </div>
          <div style={{ height: 1, background: `linear-gradient(90deg, transparent, ${T.border}, transparent)`, marginBottom: 20 }} />
          <p style={{ color: T.textLabel, fontSize: 12, letterSpacing: 1 }}>© 2024 Pray-Read Bible. All rights reserved.</p>
        </div>
      </footer>

      {/* ════════════════════════════════════════════════════
          INTRODUCTION MODAL
      ════════════════════════════════════════════════════ */}
      {showIntroModal && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}
          onClick={e => { if (e.target === e.currentTarget) setShowIntroModal(false); }}
        >
          {/* Backdrop */}
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', animation: 'fadeIn 0.3s ease-out' }} />

          {/* Drawer */}
          <div style={{
            position: 'relative', zIndex: 1,
            width: '100%', maxWidth: 860, maxHeight: '88vh',
            borderRadius: '28px 28px 0 0',
            background: T.modalBg,
            border: `1px solid ${T.modalBorder}`,
            borderBottom: 'none',
            boxShadow: T.isDark
              ? `0 -20px 80px rgba(0,0,0,0.6), 0 0 0 1px ${accentBorder}`
              : `0 -20px 60px rgba(0,0,0,0.12)`,
            animation: 'slideUp 0.4s cubic-bezier(0.34,1.2,0.64,1)',
            display: 'flex', flexDirection: 'column',
          }}>

            {/* Top Handle */}
            <div style={{ display: 'flex', justifyContent: 'center', padding: '12px 0 0' }}>
              <div style={{ width: 48, height: 4, borderRadius: 2, background: T.border }} />
            </div>

            {/* Modal Header */}
            <div style={{ padding: '20px 28px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: `1px solid ${T.modalBorder}`, flexShrink: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 48, height: 48, borderRadius: 14, background: accentSoft, border: `1px solid ${accentBorder}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 20px ${accentGlow}` }}>
                  <BookOpen size={22} style={{ color: accentColor }} />
                </div>
                <div>
                  <div style={{ color: T.text, fontSize: 20, fontWeight: 800, letterSpacing: 0.5 }}>Book Introduction</div>
                  <div style={{ color: accentColor, fontSize: 12, letterSpacing: 2, textTransform: 'uppercase', marginTop: 2, opacity: 0.8 }}>{bookName}</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                {/* Language Toggle */}
                <div style={{ display: 'flex', borderRadius: 10, overflow: 'hidden', border: `1px solid ${T.border}`, background: T.cardBg }}>
                  {(['en', 'lu'] as const).map(lang => (
                    <button key={lang} onClick={() => setIntroLang(lang)} style={{
                      padding: '7px 16px', border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 600, transition: 'all 0.2s',
                      background: introLang === lang ? accentColor : 'transparent',
                      color: introLang === lang ? '#fff' : T.textMuted,
                    }}>
                      {lang === 'en' ? '🇬🇧 English' : '🇺🇬 Luganda'}
                    </button>
                  ))}
                </div>

                <button onClick={() => setShowIntroModal(false)} style={{ width: 36, height: 36, borderRadius: 10, border: `1px solid ${T.border}`, background: T.cardBg, color: T.textMuted, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Accent line */}
            <div style={{ height: 2, background: `linear-gradient(90deg, transparent, ${accentColor}, transparent)`, flexShrink: 0 }} />

            {/* Modal Body */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '28px', scrollbarWidth: 'thin', scrollbarColor: `${accentColor}40 transparent` }}>
              {introLoading ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 0', gap: 16 }}>
                  <div style={{ width: 48, height: 48, borderRadius: '50%', border: `3px solid ${accentColor}30`, borderTopColor: accentColor, animation: 'spin 1s linear infinite' }} />
                  <p style={{ color: T.textFaint, fontSize: 14 }}>Loading introduction…</p>
                </div>
              ) : currentIntroText ? (
                <div>
                  {/* Decorative quote mark */}
                  <div style={{ fontSize: 80, color: `${accentColor}20`, lineHeight: 0.8, fontFamily: 'Georgia, serif', marginBottom: 8, userSelect: 'none' }}>&quot;</div>
                  <div
                    className="intro-content"
                    style={{ lineHeight: 1.9, fontSize: 15.5 }}
                    dangerouslySetInnerHTML={{ __html: currentIntroText }}
                  />
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                  <div style={{ fontSize: 48, marginBottom: 16 }}>📖</div>
                  <p style={{ color: T.textFaint, fontSize: 16 }}>No introduction has been added for <strong style={{ color: accentColor }}>{bookInfo.name_english}</strong> yet.</p>
                  <p style={{ color: T.textLabel, fontSize: 13, marginTop: 8 }}>An admin can add it through the Admin Panel.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════
          OUTLINE MODAL
      ════════════════════════════════════════════════════ */}
      {showOutlineModal && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}
          onClick={e => { if (e.target === e.currentTarget) setShowOutlineModal(false); }}
        >
          {/* Backdrop */}
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', animation: 'fadeIn 0.3s ease-out' }} />

          {/* Drawer */}
          <div style={{
            position: 'relative', zIndex: 1,
            width: '100%', maxWidth: 860, maxHeight: '88vh',
            borderRadius: '28px 28px 0 0',
            background: T.modalBg,
            border: `1px solid ${T.isDark ? 'rgba(99,102,241,0.25)' : T.modalBorder}`,
            borderBottom: 'none',
            boxShadow: T.isDark
              ? '0 -20px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(99,102,241,0.15)'
              : '0 -20px 60px rgba(0,0,0,0.12)',
            animation: 'slideUp 0.4s cubic-bezier(0.34,1.2,0.64,1)',
            display: 'flex', flexDirection: 'column',
          }}>

            {/* Top Handle */}
            <div style={{ display: 'flex', justifyContent: 'center', padding: '12px 0 0' }}>
              <div style={{ width: 48, height: 4, borderRadius: 2, background: T.border }} />
            </div>

            {/* Modal Header */}
            <div style={{ padding: '20px 28px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: `1px solid ${T.isDark ? 'rgba(99,102,241,0.2)' : T.border}`, flexShrink: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 48, height: 48, borderRadius: 14, background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 20px rgba(99,102,241,0.2)' }}>
                  <AlignLeft size={22} style={{ color: '#818cf8' }} />
                </div>
                <div>
                  <div style={{ color: T.text, fontSize: 20, fontWeight: 800, letterSpacing: 0.5 }}>Book Outline</div>
                  <div style={{ color: '#818cf8', fontSize: 12, letterSpacing: 2, textTransform: 'uppercase', marginTop: 2, opacity: 0.8 }}>{bookName}</div>
                </div>
              </div>

              <button onClick={() => setShowOutlineModal(false)} style={{ width: 36, height: 36, borderRadius: 10, border: `1px solid ${T.border}`, background: T.cardBg, color: T.textMuted, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={18} />
              </button>
            </div>

            {/* Accent line */}
            <div style={{ height: 2, background: 'linear-gradient(90deg, transparent, #818cf8, transparent)', flexShrink: 0 }} />

            {/* Modal Body */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '24px 28px', scrollbarWidth: 'thin', scrollbarColor: 'rgba(99,102,241,0.4) transparent' }}>
              {outlineLoading ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 0', gap: 16 }}>
                  <div style={{ width: 48, height: 48, borderRadius: '50%', border: '3px solid rgba(99,102,241,0.2)', borderTopColor: '#818cf8', animation: 'spin 1s linear infinite' }} />
                  <p style={{ color: T.textFaint, fontSize: 14 }}>Loading outline…</p>
                </div>
              ) : outlineItems.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {outlineItems.map((item, idx) => (
                    <div key={item.id} className="outline-item" style={{
                      padding: '16px 20px', borderRadius: 14,
                      background: T.isDark ? 'rgba(255,255,255,0.03)' : 'rgba(99,102,241,0.04)',
                      border: `1px solid ${T.isDark ? 'rgba(99,102,241,0.12)' : 'rgba(99,102,241,0.15)'}`,
                      transition: 'all 0.2s',
                      animation: `fadeUp 0.3s ease-out ${idx * 0.05}s both`,
                    }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
                        {/* Number badge */}
                        <div style={{ width: 28, height: 28, borderRadius: 8, background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1 }}>
                          <span style={{ color: '#818cf8', fontSize: 12, fontWeight: 700 }}>{idx + 1}</span>
                        </div>

                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                            <span style={{ color: T.text, fontSize: 15, fontWeight: 700 }}>{item.title}</span>
                            {item.chapter && (
                              <span style={{ padding: '2px 8px', borderRadius: 6, background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.25)', color: '#818cf8', fontSize: 11, fontWeight: 600 }}>
                                Ch. {item.chapter}
                              </span>
                            )}
                          </div>
                          {item.content && (
                            <div
                              style={{ color: T.textMuted, fontSize: 14, lineHeight: 1.7, marginTop: 6 }}
                              dangerouslySetInnerHTML={{ __html: item.content }}
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                  <div style={{ fontSize: 48, marginBottom: 16 }}>📋</div>
                  <p style={{ color: T.textFaint, fontSize: 16 }}>No outline has been added for <strong style={{ color: '#818cf8' }}>{bookInfo.name_english}</strong> yet.</p>
                  <p style={{ color: T.textLabel, fontSize: 13, marginTop: 8 }}>An admin can add it through the Admin Panel.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
