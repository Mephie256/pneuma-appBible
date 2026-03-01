'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Home, Menu, X, BookOpen, MessageSquare, Languages, ChevronRight, Sparkles, Star, Moon, Sun } from 'lucide-react';
import Link from 'next/link';
import { useThemeStore } from '@/lib/theme-store';
import { useTranslationStore } from '@/lib/store';

const LOGO = 'https://app-cdn.appgen.com/f81ce8c5-5bb9-49c7-b043-fd6438f7bc50/assets/uploaded_1771926818665_ogt0ml.png';

interface Book {
  id: number;
  name: string;
  testament: string;
  total_chapters: number;
}

interface Verse {
  book_name: string;
  chapter_number: number;
  verse_number: number;
  verse_text: string;
}

interface Outline {
  id: number;
  book_name: string;
  language: string;
  outline: string;
}

interface Introduction {
  id: number;
  language: string;
  title: string;
  content: string;
}

export default function BibleReaderHome() {
  const router = useRouter();
  const themeStore = useThemeStore();
  const translationStore = useTranslationStore();
  const theme = themeStore?.theme || 'light';
  const toggleTheme = themeStore?.toggleTheme || (() => {});
  const selectedTranslation = translationStore?.selectedTranslation || 'english';
  const setSelectedTranslation = translationStore?.setSelectedTranslation || (() => {});
  const isDark = theme === 'dark';
  
  const [books, setBooks] = useState<Book[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Verse[]>([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [selectedTestament, setSelectedTestament] = useState<'all' | 'Old Testament' | 'New Testament'>('all');
  const [showMenu, setShowMenu] = useState(false);
  const [view, setView] = useState<'home' | 'search' | 'outlines' | 'introduction'>('home');
  const [bookSearch, setBookSearch] = useState('');
  const [hoveredBook, setHoveredBook] = useState<number | null>(null);

  const [outlines, setOutlines] = useState<Outline[]>([]);
  const [selectedOutline, setSelectedOutline] = useState<Outline | null>(null);
  const [loadingOutlines, setLoadingOutlines] = useState(false);

  const [introduction, setIntroduction] = useState<Introduction | null>(null);
  const [loadingIntroduction, setLoadingIntroduction] = useState(false);

  useEffect(() => {
    fetchBooks();
  }, [selectedTranslation]);

  const fetchBooks = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/bible-books?language=${selectedTranslation}`);
      if (!response.ok) throw new Error('Failed to fetch books');
      const data = await response.json();
      setBooks(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching books:', error instanceof Error ? error.message : String(error));
      setBooks([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setSearching(true);
    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}&language=${selectedTranslation}`);
      const data = await response.json();
      setSearchResults(data.results || []);
      setView('search');
    } catch (error) {
      console.error('Error searching:', error instanceof Error ? error.message : String(error));
    } finally {
      setSearching(false);
    }
  };

  const fetchOutlines = async () => {
    setLoadingOutlines(true);
    try {
      const response = await fetch(`/api/outlines?language=${selectedTranslation}`);
      const data = await response.json();
      setOutlines(data.outlines || []);
      setView('outlines');
    } catch (error) {
      console.error('Error fetching outlines:', error instanceof Error ? error.message : String(error));
    } finally {
      setLoadingOutlines(false);
    }
  };

  const fetchIntroduction = async () => {
    setLoadingIntroduction(true);
    try {
      const response = await fetch(`/api/introduction?language=${selectedTranslation}`);
      const data = await response.json();
      setIntroduction(data);
      setView('introduction');
    } catch (error) {
      console.error('Error fetching introduction:', error instanceof Error ? error.message : String(error));
    } finally {
      setLoadingIntroduction(false);
    }
  };

  const handleBookSelect = (bookId: number) => {
    setShowMenu(false);
    router.push(`/bible-reader/${bookId}`);
  };

  const filteredBooks = books.filter(book => {
    if (selectedTestament === 'all') return true;
    return book.testament === selectedTestament;
  });

  const oldTestamentCount = books.filter(b => b.testament === 'Old Testament').length;
  const newTestamentCount = books.filter(b => b.testament === 'New Testament').length;

  const sidebarOT = books.filter(
    b => b.testament === 'Old Testament' &&
    b.name.toLowerCase().includes(bookSearch.toLowerCase())
  );
  const sidebarNT = books.filter(
    b => b.testament === 'New Testament' &&
    b.name.toLowerCase().includes(bookSearch.toLowerCase())
  );

  const otBooks = filteredBooks.filter(b => b.testament === 'Old Testament');
  const ntBooks = filteredBooks.filter(b => b.testament === 'New Testament');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{background: isDark ? 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)' : 'linear-gradient(135deg, #f8f9fc, #e8eaf6, #f1f3ff)'}}>
        <div className="text-center">
          <div className="relative w-20 h-20 mx-auto mb-6">
            <div className="absolute inset-0 rounded-full border-4 border-amber-400/30 animate-ping" />
            <div className="absolute inset-2 rounded-full border-4 border-amber-400/60 animate-pulse" />
            <BookOpen className="absolute inset-0 m-auto w-8 h-8 text-amber-300" />
          </div>
          <p className={`text-lg font-medium tracking-widest uppercase animate-pulse ${isDark ? 'text-amber-200' : 'text-amber-600'}`}>Loading the Word...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${isDark ? 'dark-mode' : 'light-mode'}`} style={{background: isDark ? 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #1a1a3e 100%)' : 'linear-gradient(135deg, #f8f9fc 0%, #e8eaf6 50%, #f1f3ff 100%)'}}>

      {/* Animated background orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-5%] w-96 h-96 rounded-full opacity-20 blur-3xl animate-pulse" style={{background: `radial-gradient(circle, #f59e0b, transparent)`}} />
        <div className="absolute bottom-[10%] right-[-5%] w-80 h-80 rounded-full opacity-15 blur-3xl animate-pulse" style={{background: `radial-gradient(circle, #8b5cf6, transparent)`, animationDelay: '1s'}} />
        <div className="absolute top-[50%] left-[30%] w-64 h-64 rounded-full opacity-10 blur-3xl animate-pulse" style={{background: `radial-gradient(circle, #3b82f6, transparent)`, animationDelay: '2s'}} />
      </div>

      {/* Glassy shine keyframes */}
      <style>{`
        @keyframes shimmer {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        .book-btn {
          position: relative;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 5px 13px 5px 8px;
          border-radius: 999px;
          font-size: 12.5px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.22s cubic-bezier(.4,0,.2,1);
          white-space: nowrap;
          overflow: hidden;
          letter-spacing: 0.01em;
          text-decoration: none;
        }
        .book-btn::before {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: 999px;
          background: linear-gradient(110deg, transparent 30%, rgba(255,255,255,0.18) 50%, transparent 70%);
          background-size: 200% 100%;
          animation: shimmer 3s linear infinite;
          pointer-events: none;
        }
        .book-btn:hover {
          transform: translateY(-2px) scale(1.07);
        }
        
        /* Light mode book buttons */
        .light-mode .book-btn-ot {
          background: linear-gradient(135deg, rgba(245,158,11,0.25), rgba(251,191,36,0.15));
          border: 1px solid rgba(245,158,11,0.45);
          color: #78350f;
          box-shadow: 0 2px 12px rgba(245,158,11,0.13), inset 0 1px 0 rgba(255,255,255,0.3);
        }
        .light-mode .book-btn-ot:hover {
          background: linear-gradient(135deg, rgba(245,158,11,0.40), rgba(251,191,36,0.30));
          border-color: rgba(245,158,11,0.75);
          box-shadow: 0 6px 28px rgba(245,158,11,0.30), inset 0 1px 0 rgba(255,255,255,0.4);
          color: #451a03;
        }
        .light-mode .book-btn-nt {
          background: linear-gradient(135deg, rgba(139,92,246,0.25), rgba(167,139,250,0.15));
          border: 1px solid rgba(139,92,246,0.45);
          color: #4c1d95;
          box-shadow: 0 2px 12px rgba(139,92,246,0.13), inset 0 1px 0 rgba(255,255,255,0.3);
        }
        .light-mode .book-btn-nt:hover {
          background: linear-gradient(135deg, rgba(139,92,246,0.40), rgba(167,139,250,0.30));
          border-color: rgba(139,92,246,0.75);
          box-shadow: 0 6px 28px rgba(139,92,246,0.30), inset 0 1px 0 rgba(255,255,255,0.4);
          color: #2e1065;
        }

        /* Dark mode book buttons */
        .dark-mode .book-btn-ot {
          background: linear-gradient(135deg, rgba(245,158,11,0.18), rgba(251,191,36,0.10));
          border: 1px solid rgba(245,158,11,0.38);
          color: #fde68a;
          box-shadow: 0 2px 12px rgba(245,158,11,0.13), inset 0 1px 0 rgba(255,255,255,0.10);
        }
        .dark-mode .book-btn-ot:hover {
          background: linear-gradient(135deg, rgba(245,158,11,0.35), rgba(251,191,36,0.22));
          border-color: rgba(245,158,11,0.75);
          box-shadow: 0 6px 28px rgba(245,158,11,0.30), inset 0 1px 0 rgba(255,255,255,0.18);
          color: #fff;
        }
        .dark-mode .book-btn-nt {
          background: linear-gradient(135deg, rgba(139,92,246,0.18), rgba(167,139,250,0.10));
          border: 1px solid rgba(139,92,246,0.38);
          color: #ddd6fe;
          box-shadow: 0 2px 12px rgba(139,92,246,0.13), inset 0 1px 0 rgba(255,255,255,0.10);
        }
        .dark-mode .book-btn-nt:hover {
          background: linear-gradient(135deg, rgba(139,92,246,0.35), rgba(167,139,250,0.22));
          border-color: rgba(139,92,246,0.75);
          box-shadow: 0 6px 28px rgba(139,92,246,0.30), inset 0 1px 0 rgba(255,255,255,0.18);
          color: #fff;
        }

        /* Book badges */
        .book-badge-ot {
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 0.08em;
          color: #f59e0b;
          background: rgba(245,158,11,0.18);
          border-radius: 999px;
          padding: 1px 5px;
          border: 1px solid rgba(245,158,11,0.30);
        }
        .book-badge-nt {
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 0.08em;
          color: #a78bfa;
          background: rgba(139,92,246,0.18);
          border-radius: 999px;
          padding: 1px 5px;
          border: 1px solid rgba(139,92,246,0.30);
        }
        .section-divider {
          display: flex;
          align-items: center;
          gap: 14px;
          margin: 28px 0 18px;
        }
        .section-divider-line {
          flex: 1;
          height: 1px;
        }
        .books-flow {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          align-items: flex-start;
        }
      `}</style>

      {/* Header */}
      <header className="sticky top-0 z-50" style={{background: isDark ? 'rgba(15, 12, 41, 0.85)' : 'rgba(255, 255, 255, 0.90)', backdropFilter: 'blur(20px)', borderBottom: `1px solid ${isDark ? 'rgba(245, 158, 11, 0.2)' : 'rgba(0, 0, 0, 0.1)'}`}}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/bible-reader" className="flex items-center space-x-3 hover:opacity-80 transition-opacity">
            <div className="relative">
              <div className="absolute inset-0 rounded-xl blur-md opacity-40" style={{background: 'radial-gradient(circle, #f59e0b, transparent)'}} />
              <img src={LOGO} alt="Pray-Read Bible Logo" className="relative h-12 w-auto" />
            </div>
          </Link>

          <div className="flex items-center space-x-3">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all hover:scale-105 ${
                isDark ? 'bg-amber-500/15 border border-amber-500/30 text-amber-200' : 'bg-gray-200 border border-gray-300 text-gray-700'
              }`}
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              <span>{isDark ? 'Light' : 'Dark'}</span>
            </button>

            {/* Translation Toggle */}
            <button
              onClick={() => {
                const newTranslation = selectedTranslation === 'english' ? 'luganda' : 'english';
                if (setSelectedTranslation) {
                  setSelectedTranslation(newTranslation as 'english' | 'luganda' | 'both');
                }
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all hover:scale-105 ${
                isDark ? 'bg-amber-500/15 border border-amber-500/30 text-amber-200' : 'bg-gray-200 border border-gray-300 text-gray-700'
              }`}
            >
              <Languages className="h-4 w-4" />
              <span>{selectedTranslation === 'english' ? '🇬🇧 EN' : '🇺🇬 LU'}</span>
            </button>

            <div className="relative">
              <input
                type="text"
                placeholder="Search the Word..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                className={`pl-10 pr-4 py-2 rounded-xl placeholder-white/40 focus:outline-none w-56 text-sm ${
                  isDark ? 'text-white bg-white/8 border border-white/15' : 'text-gray-900 bg-gray-100 border border-gray-300'
                }`}
                style={{backdropFilter: 'blur(10px)'}}
              />
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-white/40" />
            </div>

            <button
              onClick={() => setShowMenu(!showMenu)}
              className={`p-2 rounded-xl transition-all hover:scale-105 ${
                isDark ? 'bg-white/10 border border-white/15 text-white' : 'bg-gray-200 border border-gray-300 text-gray-900'
              }`}
            >
              {showMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            <Link href="/" className={`p-2 rounded-xl transition-all hover:scale-105 ${
              isDark ? 'bg-white/10 border border-white/15 text-white' : 'bg-gray-200 border border-gray-300 text-gray-900'
            }`}>
              <Home className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Sliding Menu */}
      <div
        className={`fixed top-[73px] right-0 h-[calc(100vh-73px)] w-80 z-40 flex flex-col transform transition-transform duration-300 ease-in-out ${
          showMenu ? 'translate-x-0' : 'translate-x-full'
        }`}
        style={{background: isDark ? 'rgba(15, 12, 41, 0.95)' : 'rgba(255, 255, 255, 0.95)', backdropFilter: 'blur(30px)', borderLeft: `1px solid ${isDark ? 'rgba(245, 158, 11, 0.15)' : 'rgba(0, 0, 0, 0.1)'}`}}
      >
        <div className="p-5 flex-shrink-0" style={{borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}`}}>
          <h3 className={`text-lg font-bold mb-4 flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            <Sparkles className="h-4 w-4 text-amber-400" /> Navigation
          </h3>
          {[
            { label: 'Browse Books', icon: <BookOpen className="h-4 w-4" />, color: 'amber', action: () => { setView('home'); setShowMenu(false); } },
            { label: 'Introduction', icon: <MessageSquare className="h-4 w-4" />, color: 'blue', action: () => { fetchIntroduction(); setShowMenu(false); } },
            { label: 'View Outlines', icon: <Star className="h-4 w-4" />, color: 'purple', action: () => { fetchOutlines(); setShowMenu(false); } },
          ].map((item, i) => (
            <button key={i} onClick={item.action}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-2 transition-all hover:scale-[1.02] text-left ${
                isDark ? 'text-white/90 hover:text-white' : 'text-gray-700 hover:text-gray-900'
              }`}
              style={{background: `rgba(${item.color === 'amber' ? '245,158,11' : item.color === 'blue' ? '59,130,246' : '139,92,246'},0.15)`, border: `1px solid rgba(${item.color === 'amber' ? '245,158,11' : item.color === 'blue' ? '59,130,246' : '139,92,246'},0.25)`}}>
              {item.icon}
              <span className="font-medium text-sm">{item.label}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-col flex-1 min-h-0 p-5">
          <p className={`text-[10px] font-bold uppercase tracking-widest mb-3 ${isDark ? 'text-white/30' : 'text-gray-400'}`}>Quick Book Selection</p>
          <div className="relative mb-3 flex-shrink-0">
            <input
              type="text"
              placeholder="Filter books..."
              value={bookSearch}
              onChange={(e) => setBookSearch(e.target.value)}
              className={`w-full pl-9 pr-3 py-2 text-sm rounded-xl focus:outline-none ${
                isDark ? 'text-white placeholder-white/30 bg-white/7 border border-white/12' : 'text-gray-900 placeholder-gray-400 bg-gray-100 border border-gray-300'
              }`}
            />
            <Search className={`absolute left-3 top-2.5 h-4 w-4 ${isDark ? 'text-white/30' : 'text-gray-400'}`} />
          </div>

          <div className="flex-1 overflow-y-auto space-y-1 pr-1">
            {sidebarOT.length > 0 && (
              <div>
                <div className="px-3 py-1 mb-1 rounded-lg" style={{background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)'}}>
                  <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">Old Testament ({sidebarOT.length})</span>
                </div>
                {sidebarOT.map((book) => (
                  <button key={book.id} onClick={() => handleBookSelect(book.id)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg transition-all hover:scale-[1.01] text-left group ${
                      isDark ? 'hover:bg-amber-500/10' : 'hover:bg-amber-50'
                    }`}
                    style={{background: 'transparent'}}>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-amber-500/70 w-5">OT</span>
                      <span className={`text-sm group-hover:text-amber-300 ${isDark ? 'text-white/80' : 'text-gray-700'}`}>{book.name}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className={`text-[10px] ${isDark ? 'text-white/30' : 'text-gray-400'}`}>{book.total_chapters}ch</span>
                      <ChevronRight className={`h-3 w-3 group-hover:text-amber-400 ${isDark ? 'text-white/20' : 'text-gray-400'}`} />
                    </div>
                  </button>
                ))}
              </div>
            )}
            {sidebarNT.length > 0 && (
              <div className={sidebarOT.length > 0 ? 'mt-2' : ''}>
                <div className="px-3 py-1 mb-1 rounded-lg" style={{background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(139,92,246,0.25)'}}>
                  <span className="text-[11px] font-bold text-purple-400 uppercase tracking-wider">New Testament ({sidebarNT.length})</span>
                </div>
                {sidebarNT.map((book) => (
                  <button key={book.id} onClick={() => handleBookSelect(book.id)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg transition-all hover:scale-[1.01] text-left group ${
                      isDark ? 'hover:bg-purple-500/10' : 'hover:bg-purple-50'
                    }`}
                    style={{background: 'transparent'}}>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-purple-400/70 w-5">NT</span>
                      <span className={`text-sm group-hover:text-purple-300 ${isDark ? 'text-white/80' : 'text-gray-700'}`}>{book.name}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className={`text-[10px] ${isDark ? 'text-white/30' : 'text-gray-400'}`}>{book.total_chapters}ch</span>
                      <ChevronRight className={`h-3 w-3 group-hover:text-purple-400 ${isDark ? 'text-white/20' : 'text-gray-400'}`} />
                    </div>
                  </button>
                ))}
              </div>
            )}
            {sidebarOT.length === 0 && sidebarNT.length === 0 && (
              <div className={`text-center py-8 text-sm ${isDark ? 'text-white/30' : 'text-gray-400'}`}>No books match "{bookSearch}"</div>
            )}
          </div>
          <div className="flex-shrink-0 pt-3 mt-2" style={{borderTop: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}`}}>
            <p className={`text-center text-[11px] ${isDark ? 'text-white/25' : 'text-gray-400'}`}>{books.length} books total · tap any to open</p>
          </div>
        </div>
      </div>

      {showMenu && (
        <div className="fixed inset-0 z-30 top-[73px]" style={{background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)'}}
          onClick={() => setShowMenu(false)} />
      )}

      {/* Main Content */}
      <main className="relative z-10 max-w-6xl mx-auto px-6 py-10">

        {view === 'home' && (
          <>
            {/* Hero Banner */}
            <div className="mb-10 text-center">
              <div className={`inline-flex items-center gap-2 px-5 py-2 rounded-full mb-5 text-sm font-medium text-amber-300`}
                style={{background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.25)'}}>
                <Sparkles className="h-4 w-4" />
                {selectedTranslation === 'english' ? '✦ English (KJV) ✦' : '✦ Luganda Translation ✦'}
              </div>
              <h2 className={`text-4xl font-bold mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                The Holy <span style={{background: 'linear-gradient(90deg, #f59e0b, #fcd34d)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'}}>Scriptures</span>
              </h2>
              <p className={`text-base mb-2 ${isDark ? 'text-white/60' : 'text-gray-600'}`}>Select a book to begin reading</p>
              <p className={`text-sm ${isDark ? 'text-white/40' : 'text-gray-500'}`}>66 Books · Old & New Testament</p>
            </div>

            {/* Testament Filter Tabs */}
            <div className="mb-8 flex justify-center">
              <div className={`flex p-1 rounded-2xl gap-1 ${isDark ? 'bg-white/5 border border-white/10' : 'bg-gray-200 border border-gray-300'}`}>
                {[
                  { key: 'all', label: 'All Books', count: books.length },
                  { key: 'Old Testament', label: 'Old Testament', count: oldTestamentCount },
                  { key: 'New Testament', label: 'New Testament', count: newTestamentCount },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setSelectedTestament(tab.key as any)}
                    className="px-5 py-2.5 rounded-xl font-semibold text-sm transition-all hover:scale-[1.02]"
                    style={selectedTestament === tab.key ? {
                      background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                      color: '#fff',
                      boxShadow: '0 4px 20px rgba(245,158,11,0.4)',
                    } : {
                      color: isDark ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)',
                    }}
                  >
                    {tab.label} <span className="opacity-70 ml-1">({tab.count})</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Books Container */}
            <div className="rounded-2xl p-6" style={{background: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.8)', border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}`, backdropFilter: 'blur(10px)'}}>

              {/* Old Testament Section */}
              {otBooks.length > 0 && (
                <div>
                  <div className="section-divider">
                    <div className="section-divider-line" style={{background: 'linear-gradient(90deg, transparent, rgba(245,158,11,0.5), transparent)'}} />
                    <div className="flex items-center gap-2 px-4 py-1.5 rounded-full flex-shrink-0"
                      style={{background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.30)'}}>
                      <span className="text-xs font-bold tracking-widest uppercase text-amber-400">📜 Old Testament</span>
                      <span className="text-[10px] font-bold text-amber-400/60 bg-amber-400/10 px-2 py-0.5 rounded-full">{otBooks.length}</span>
                    </div>
                    <div className="section-divider-line" style={{background: 'linear-gradient(90deg, transparent, rgba(245,158,11,0.5), transparent)'}} />
                  </div>

                  <div className="books-flow">
                    {otBooks.map((book) => (
                      <Link
                        key={book.id}
                        href={`/bible-reader/${book.id}`}
                        className="book-btn book-btn-ot"
                        title={`${book.name} · ${book.total_chapters} chapters`}
                      >
                        <span className="book-badge-ot">OT</span>
                        <span>{book.name}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* New Testament Section */}
              {ntBooks.length > 0 && (
                <div>
                  <div className="section-divider" style={{marginTop: otBooks.length > 0 ? '32px' : '0'}}>
                    <div className="section-divider-line" style={{background: 'linear-gradient(90deg, transparent, rgba(139,92,246,0.5), transparent)'}} />
                    <div className="flex items-center gap-2 px-4 py-1.5 rounded-full flex-shrink-0"
                      style={{background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(139,92,246,0.30)'}}>
                      <span className="text-xs font-bold tracking-widest uppercase text-purple-400">✝️ New Testament</span>
                      <span className="text-[10px] font-bold text-purple-400/60 bg-purple-400/10 px-2 py-0.5 rounded-full">{ntBooks.length}</span>
                    </div>
                    <div className="section-divider-line" style={{background: 'linear-gradient(90deg, transparent, rgba(139,92,246,0.5), transparent)'}} />
                  </div>

                  <div className="books-flow">
                    {ntBooks.map((book) => (
                      <Link
                        key={book.id}
                        href={`/bible-reader/${book.id}`}
                        className="book-btn book-btn-nt"
                        title={`${book.name} · ${book.total_chapters} chapters`}
                      >
                        <span className="book-badge-nt">NT</span>
                        <span>{book.name}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {/* Search Results View */}
        {view === 'search' && (
          <div className="rounded-2xl p-8" style={{background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.8)', border: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}`, backdropFilter: 'blur(20px)'}}>
            <div className="flex justify-between items-center mb-6">
              <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Search Results <span className="text-amber-400">({searchResults.length})</span></h2>
              <button onClick={() => setView('home')}
                className="px-4 py-2 rounded-xl text-sm font-medium text-amber-300 transition-all hover:scale-105"
                style={{background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.3)'}}>
                ← Back to Books
              </button>
            </div>
            {searching ? (
              <div className={`text-center py-12 animate-pulse ${isDark ? 'text-white/50' : 'text-gray-500'}`}>Searching the Scriptures...</div>
            ) : searchResults.length === 0 ? (
              <div className={`text-center py-12 ${isDark ? 'text-white/40' : 'text-gray-500'}`}>No results found for "{searchQuery}"</div>
            ) : (
              <div className="space-y-4">
                {searchResults.map((result, index) => (
                  <div key={index} className={`pl-4 py-3 rounded-xl transition-all ${isDark ? 'bg-white/4' : 'bg-gray-50'}`}
                    style={{borderLeft: '3px solid rgba(245,158,11,0.6)'}}>
                    <div className="font-semibold text-amber-400 mb-1 text-sm">
                      {result.book_name} {result.chapter_number}:{result.verse_number}
                    </div>
                    <div className={`text-sm leading-relaxed ${isDark ? 'text-white/70' : 'text-gray-700'}`}>{result.verse_text}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Outlines View */}
        {view === 'outlines' && (
          <div className="rounded-2xl p-8" style={{background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.8)', border: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}`, backdropFilter: 'blur(20px)'}}>
            <div className="flex justify-between items-center mb-6">
              <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Book <span className="text-purple-400">Outlines</span></h2>
              <button onClick={() => setView('home')}
                className="px-4 py-2 rounded-xl text-sm font-medium text-purple-300 transition-all hover:scale-105"
                style={{background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.3)'}}>
                ← Back to Books
              </button>
            </div>
            {loadingOutlines ? (
              <div className={`text-center py-12 animate-pulse ${isDark ? 'text-white/40' : 'text-gray-500'}`}>Loading outlines...</div>
            ) : outlines.length === 0 ? (
              <div className={`text-center py-12 ${isDark ? 'text-white/40' : 'text-gray-500'}`}>No outlines available yet</div>
            ) : selectedOutline ? (
              <div>
                <button onClick={() => setSelectedOutline(null)} className="mb-4 text-purple-400 hover:text-purple-300 text-sm font-medium">← Back to all outlines</button>
                <h3 className={`text-xl font-bold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>{selectedOutline.book_name}</h3>
                <div className={`whitespace-pre-wrap leading-relaxed text-sm ${isDark ? 'text-white/70' : 'text-gray-700'}`}>{selectedOutline.outline}</div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {outlines.map((outline) => (
                  <button key={outline.id} onClick={() => setSelectedOutline(outline)}
                    className="text-left rounded-xl p-4 transition-all hover:scale-[1.02]"
                    style={{background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.2)'}}>
                    <h3 className={`font-bold mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>{outline.book_name}</h3>
                    <p className="text-xs text-purple-400">View outline →</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Introduction View */}
        {view === 'introduction' && (
          <div className="rounded-2xl p-8" style={{background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.8)', border: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}`, backdropFilter: 'blur(20px)'}}>
            <div className="flex justify-between items-center mb-6">
              <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Bible <span className="text-blue-400">Introduction</span></h2>
              <button onClick={() => setView('home')}
                className="px-4 py-2 rounded-xl text-sm font-medium text-blue-300 transition-all hover:scale-105"
                style={{background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.3)'}}>
                ← Back to Books
              </button>
            </div>
            {loadingIntroduction ? (
              <div className={`text-center py-12 animate-pulse ${isDark ? 'text-white/40' : 'text-gray-500'}`}>Loading introduction...</div>
            ) : introduction ? (
              <div>
                <h3 className={`text-3xl font-bold mb-6 ${isDark ? 'text-white' : 'text-gray-900'}`}>{introduction.title}</h3>
                <p className={`whitespace-pre-wrap leading-relaxed ${isDark ? 'text-white/70' : 'text-gray-700'}`}>{introduction.content}</p>
              </div>
            ) : (
              <div className="text-center py-12">
                <p className={isDark ? 'text-white/40' : 'text-gray-500'}>No introduction available yet</p>
                <p className={`text-sm mt-2 ${isDark ? 'text-white/25' : 'text-gray-400'}`}>Check back later</p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="relative z-10 mt-16 py-8" style={{borderTop: `1px solid ${isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.07)'}`}}>
        <div className="max-w-7xl mx-auto px-6 text-center">
          <img src={LOGO} alt="Pray-Read Bible Logo" className="h-14 w-auto mx-auto mb-3 opacity-80" />
          <p className={`text-sm ${isDark ? 'text-white/30' : 'text-gray-500'}`}>© 2026 Pray-Read Bible · {books.length} books · {selectedTranslation === 'english' ? 'English (KJV)' : 'Luganda'}</p>
        </div>
      </footer>
    </div>
  );
}
