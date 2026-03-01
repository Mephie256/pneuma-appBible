'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState, useRef, useCallback } from 'react';
import {
  ArrowLeft, BookOpen, ChevronLeft, ChevronRight, Languages,
  List, Search, Home, X, Menu, BookMarked, AlignLeft,
  Hash, ChevronDown, ChevronUp, Sparkles, Sun, Moon,
  ZoomIn, ZoomOut, Bookmark, Share2, Copy, Check, Highlighter, Underline, Eraser, Trash2, StickyNote, Edit2, Save, MessageCircle
} from 'lucide-react';
import Link from 'next/link';
import { useTranslationStore } from '@/lib/store';
import AudioPlayer from '@/components/AudioPlayer';
import CommentaryPopup from '@/components/CommentaryPopup';

interface Verse {
  id: number;
  book_id: number;
  chapter: number;
  verse_number: number;
  en_text: string;
  lu_text: string;
}

interface BookInfo {
  id: number;
  name_english: string;
  name_luganda: string;
  abbreviation_english: string;
  abbreviation_luganda: string;
  testament: string;
  chapters: number;
}

interface OutlineItem {
  id: number;
  title: string;
  content: string;
  chapter: number | null;
  order_index: number;
}

interface IntroductionData {
  english_introduction?: string;
  luganda_introduction?: string;
}

interface PrayerData {
  english_prayer?: string;
  luganda_prayer?: string;
}

// Bookmark type stored in localStorage
interface BookmarkEntry {
  bookId: number;
  bookName: string;
  chapter: number;
  verseNumber: number;
  enText: string;
  luText: string;
  savedAt: number; // timestamp
}

// Database types for text range highlights
interface TextHighlight {
  id: number;
  book_id: number;
  chapter: number;
  verse_number: number;
  start_offset: number;
  end_offset: number;
  highlight_color: string;
  text_content: string;
  created_at: string;
  updated_at: string;
}

interface NoteEntry {
  id: number;
  book_id: number;
  chapter: number;
  verse_number: number;
  note_text: string;
  created_at: string;
  updated_at: string;
}

// 4 highlight colors
const HIGHLIGHT_COLORS = [
  { id: 'yellow', label: 'Yellow', bg: 'rgba(253,224,71,0.45)', border: '#facc15', text: '#78350f' },
  { id: 'green',  label: 'Green',  bg: 'rgba(134,239,172,0.4)', border: '#4ade80', text: '#14532d' },
  { id: 'blue',   label: 'Blue',   bg: 'rgba(147,197,253,0.4)', border: '#60a5fa', text: '#1e3a5f' },
  { id: 'pink',   label: 'Pink',   bg: 'rgba(249,168,212,0.4)', border: '#f472b6', text: '#831843' },
];

// ══════════════════════════════════════════════════════════
//  THEME DEFINITIONS
// ══════════════════════════════════════════════════════════
type ThemeKey = 'white' | 'sepia' | 'dark';

const THEMES: Record<ThemeKey, {
  label: string;
  icon: string;
  isDark: boolean;
  pageBg: string;
  headerBg: string;
  sidebarBg: string;
  contentBg: string;
  bottomBg: string;
  text: string;
  textMuted: string;
  textFaint: string;
  textLabel: string;
  border: string;
  verseHoverBg: string;
  verseNumBg: string;
  scrollTrack: string;
  scrollThumb: string;
  orb1: string;
  orb2: string;
  chapterBtnBg: string;
  chapterBtnText: string;
  sidebarItemBg: string;
}> = {
  white: {
    label: 'Light',
    icon: '☀️',
    isDark: false,
    pageBg: '#f8f9fc',
    headerBg: 'rgba(255,255,255,0.97)',
    sidebarBg: 'rgba(248,249,252,0.98)',
    contentBg: 'transparent',
    bottomBg: 'rgba(255,255,255,0.97)',
    text: '#111827',
    textMuted: '#374151',
    textFaint: '#6b7280',
    textLabel: '#9ca3af',
    border: 'rgba(0,0,0,0.09)',
    verseHoverBg: 'rgba(0,0,0,0.03)',
    verseNumBg: 'rgba(0,0,0,0.05)',
    scrollTrack: 'rgba(0,0,0,0.04)',
    scrollThumb: 'rgba(0,0,0,0.18)',
    orb1: 'rgba(245,158,11,0.07)',
    orb2: 'rgba(167,139,250,0.06)',
    chapterBtnBg: '#fff',
    chapterBtnText: '#374151',
    sidebarItemBg: 'rgba(0,0,0,0.04)',
  },
  sepia: {
    label: 'Sepia',
    icon: '📜',
    isDark: false,
    pageBg: '#f5ead4',
    headerBg: 'rgba(245,234,212,0.98)',
    sidebarBg: 'rgba(240,228,205,0.98)',
    contentBg: 'transparent',
    bottomBg: 'rgba(240,228,205,0.98)',
    text: '#2c1a07',
    textMuted: '#4a3015',
    textFaint: '#7a5c30',
    textLabel: '#a07840',
    border: 'rgba(120,80,30,0.18)',
    verseHoverBg: 'rgba(120,80,30,0.06)',
    verseNumBg: 'rgba(120,80,30,0.09)',
    scrollTrack: 'rgba(120,80,30,0.05)',
    scrollThumb: 'rgba(120,80,30,0.28)',
    orb1: 'rgba(180,130,60,0.1)',
    orb2: 'rgba(160,110,40,0.07)',
    chapterBtnBg: 'rgba(245,234,212,0.9)',
    chapterBtnText: '#3b2510',
    sidebarItemBg: 'rgba(120,80,30,0.07)',
  },
  dark: {
    label: 'Dark Blue',
    icon: '🌙',
    isDark: true,
    pageBg: 'linear-gradient(160deg, #07091a 0%, #0c1232 40%, #071020 100%)',
    headerBg: 'rgba(7,9,26,0.95)',
    sidebarBg: 'rgba(6,8,22,0.92)',
    contentBg: 'transparent',
    bottomBg: 'rgba(7,9,26,0.97)',
    text: '#f0f4ff',
    textMuted: '#b8c4e0',
    textFaint: '#7285b0',
    textLabel: '#455078',
    border: 'rgba(255,255,255,0.08)',
    verseHoverBg: 'rgba(255,255,255,0.04)',
    verseNumBg: 'rgba(255,255,255,0.06)',
    scrollTrack: 'rgba(255,255,255,0.03)',
    scrollThumb: 'rgba(255,255,255,0.18)',
    orb1: 'rgba(245,158,11,0.08)',
    orb2: 'rgba(100,120,255,0.08)',
    chapterBtnBg: 'rgba(255,255,255,0.05)',
    chapterBtnText: '#c8d4f0',
    sidebarItemBg: 'rgba(255,255,255,0.06)',
  },
};

// ── Bookmark helpers ──────────────────────────────────────
const BOOKMARKS_KEY = 'bible-bookmarks';

function loadAllBookmarks(): BookmarkEntry[] {
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function saveAllBookmarks(entries: BookmarkEntry[]) {
  try { localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(entries)); } catch {}
}

// Helper function to strip HTML tags for display
function stripHtml(html: string): string {
  if (!html) return '';
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || '';
}

// Helper function to parse hierarchical outline
interface ParsedOutlineItem {
  text: string;
  level: number; // 0=Roman, 1=Capital, 2=Number, 3=lowercase
}

function parseOutlineContent(content: string): ParsedOutlineItem[] {
  if (!content) return [];
  
  // Remove HTML tags
  const plainText = stripHtml(content);
  
  // Split by lines
  const lines = plainText.split('\n').map(line => line.trim()).filter(line => line.length > 0);
  
  const parsed: ParsedOutlineItem[] = [];
  
  lines.forEach(line => {
    // Roman numerals (I, II, III, IV, V, etc.) - Level 0
    if (/^[IVX]+\.?\s/.test(line)) {
      parsed.push({ text: line, level: 0 });
    }
    // Capital letters (A, B, C, etc.) - Level 1
    else if (/^[A-Z]\.?\s/.test(line)) {
      parsed.push({ text: line, level: 1 });
    }
    // Numbers (1, 2, 3, etc.) - Level 2
    else if (/^\d+\.?\s/.test(line)) {
      parsed.push({ text: line, level: 2 });
    }
    // Lowercase letters (a, b, c, etc.) - Level 3
    else if (/^[a-z]\.?\s/.test(line)) {
      parsed.push({ text: line, level: 3 });
    }
    // Default - treat as continuation or level 0
    else {
      parsed.push({ text: line, level: 0 });
    }
  });
  
  return parsed;
}

// ─────────────────────────────────────────────────────────

export default function ChapterPage() {
  const params = useParams();
  const router = useRouter();
  const { selectedTranslation } = useTranslationStore();

  const [verses, setVerses] = useState<Verse[]>([]);
  const [bookInfo, setBookInfo] = useState<BookInfo | null>(null);
  const [outlines, setOutlines] = useState<OutlineItem[]>([]);
  const [chapterIntro, setChapterIntro] = useState<IntroductionData | null>(null);
  const [bookIntro, setBookIntro] = useState<IntroductionData | null>(null);
  const [chapterPrayer, setChapterPrayer] = useState<PrayerData | null>(null);
  const [bookPrayer, setBookPrayer] = useState<PrayerData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // UI state
  const [theme, setTheme] = useState<ThemeKey>('white');
  const [language, setLanguage] = useState<'both' | 'english' | 'luganda'>('both');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [fontSize, setFontSize] = useState(19);
  const [copiedVerse, setCopiedVerse] = useState<number | null>(null);
  const [activeVerse, setActiveVerse] = useState<number | null>(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Special content view state
  const [viewMode, setViewMode] = useState<'verses' | 'book-intro' | 'book-outline' | 'chapter-intro' | 'chapter-outline' | 'chapter-prayer' | 'book-prayer'>('verses');

  // Share modal state
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shareVerse, setShareVerse] = useState<Verse | null>(null);
  const [shareSuccess, setShareSuccess] = useState(false);

  // Bookmark state — loaded from localStorage
  const [allBookmarks, setAllBookmarks] = useState<BookmarkEntry[]>([]);

  // Text highlight state (from database)
  const [textHighlights, setTextHighlights] = useState<TextHighlight[]>([]);
  const [highlightMode, setHighlightMode] = useState(false);
  const [activeHighlightColor, setActiveHighlightColor] = useState<string>('yellow');

  // Notes state
  const [notes, setNotes] = useState<Record<number, NoteEntry[]>>({});
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [currentNoteVerse, setCurrentNoteVerse] = useState<number | null>(null);
  const [noteText, setNoteText] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<number | null>(null);

  // Commentary state
  const [commentaryModalOpen, setCommentaryModalOpen] = useState(false);
  const [commentaryVerse, setCommentaryVerse] = useState<{bookId: number, chapter: number, verseNumber: number} | null>(null);

  const bookId = params?.book ? String(params.book) : null;
  const chapter = params?.chapter ? String(params.chapter) : null;
  const chapterNum = chapter ? parseInt(chapter) : 1;
  const contentRef = useRef<HTMLDivElement>(null);

  const T = THEMES[theme];

  const isOT = bookInfo?.testament?.toLowerCase().includes('old') || bookInfo?.testament === 'OT';
  const accentColor = isOT ? '#f59e0b' : '#818cf8';
  const accentGlow  = isOT ? 'rgba(245,158,11,0.3)' : 'rgba(129,140,248,0.3)';
  const accentDark  = isOT ? '#b45309' : '#4f46e5';
  const accentSoft  = isOT
    ? (T.isDark ? 'rgba(245,158,11,0.12)' : 'rgba(245,158,11,0.1)')
    : (T.isDark ? 'rgba(129,140,248,0.12)' : 'rgba(129,140,248,0.1)');
  const accentBorder = isOT
    ? (T.isDark ? 'rgba(245,158,11,0.28)' : 'rgba(245,158,11,0.25)')
    : (T.isDark ? 'rgba(129,140,248,0.28)' : 'rgba(129,140,248,0.25)');

  // Helper — is this verse bookmarked?
  const bookIdNum = bookId ? parseInt(bookId) : 0;
  const isVerseBookmarked = (verseNum: number) =>
    allBookmarks.some(b => b.bookId === bookIdNum && b.chapter === chapterNum && b.verseNumber === verseNum);

  // Current-chapter bookmarks (for badge count)
  const chapterBookmarks = allBookmarks.filter(b => b.bookId === bookIdNum && b.chapter === chapterNum);

  // Persist theme and font size
  useEffect(() => {
    try {
      const saved = localStorage.getItem('bible-theme') as ThemeKey | null;
      if (saved && THEMES[saved]) setTheme(saved);
      
      const savedFontSize = localStorage.getItem('bible-font-size');
      if (savedFontSize) setFontSize(parseInt(savedFontSize));
    } catch {}
  }, []);

  // Load bookmarks from localStorage on mount
  useEffect(() => {
    setAllBookmarks(loadAllBookmarks());
  }, []);

  const switchTheme = (t: ThemeKey) => {
    setTheme(t);
    try { localStorage.setItem('bible-theme', t); } catch {}
  };

  const increaseFontSize = () => {
    const newSize = Math.min(fontSize + 2, 36);
    setFontSize(newSize);
    try { localStorage.setItem('bible-font-size', String(newSize)); } catch {}
  };

  const decreaseFontSize = () => {
    const newSize = Math.max(fontSize - 2, 12);
    setFontSize(newSize);
    try { localStorage.setItem('bible-font-size', String(newSize)); } catch {}
  };

  const resetFontSize = () => {
    setFontSize(19);
    try { localStorage.setItem('bible-font-size', '19'); } catch {}
  };

  // Load text highlights from database
  const loadTextHighlights = async () => {
    if (!bookId || !chapter) return;
    try {
      const res = await fetch(`/api/highlights?bookId=${bookId}&chapter=${chapter}&type=text`);
      const data = await res.json();
      if (data.success) {
        setTextHighlights(data.highlights || []);
      }
    } catch (err) {
      console.error('Failed to load text highlights:', err instanceof Error ? err.message : String(err));
    }
  };

  const loadNotes = async () => {
    if (!bookId || !chapter) return;
    try {
      const res = await fetch(`/api/notes?bookId=${bookId}&chapter=${chapter}`);
      const data = await res.json();
      if (data.success) {
        const map: Record<number, NoteEntry[]> = {};
        data.notes.forEach((n: NoteEntry) => {
          if (!map[n.verse_number]) map[n.verse_number] = [];
          map[n.verse_number].push(n);
        });
        setNotes(map);
      }
    } catch (err) {
      console.error('Failed to load notes:', err instanceof Error ? err.message : String(err));
    }
  };

  // Save text highlight to database
  const saveTextHighlight = async (verseNum: number, startOffset: number, endOffset: number, textContent: string) => {
    if (!bookId || !chapter) return;
    try {
      const res = await fetch('/api/highlights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookId: parseInt(bookId),
          chapter: parseInt(chapter),
          verseNumber: verseNum,
          startOffset,
          endOffset,
          highlightColor: activeHighlightColor,
          textContent,
          type: 'text'
        })
      });
      const data = await res.json();
      if (data.success) {
        await loadTextHighlights();
      }
    } catch (err) {
      console.error('Failed to save text highlight:', err instanceof Error ? err.message : String(err));
    }
  };

  // Delete text highlight
  const deleteTextHighlight = async (highlightId: number) => {
    try {
      await fetch(`/api/highlights?highlightId=${highlightId}&type=text`, {
        method: 'DELETE'
      });
      await loadTextHighlights();
    } catch (err) {
      console.error('Failed to delete text highlight:', err instanceof Error ? err.message : String(err));
    }
  };

  // Toggle bookmark for a verse
  const toggleBookmark = (verse: Verse) => {
    const bookNum = bookId ? parseInt(bookId) : 0;
    const existing = allBookmarks.findIndex(
      b => b.bookId === bookNum && b.chapter === chapterNum && b.verseNumber === verse.verse_number
    );
    let next: BookmarkEntry[];
    if (existing >= 0) {
      next = allBookmarks.filter((_, i) => i !== existing);
    } else {
      const entry: BookmarkEntry = {
        bookId: bookNum,
        bookName: bookInfo?.name_english || '',
        chapter: chapterNum,
        verseNumber: verse.verse_number,
        enText: verse.en_text,
        luText: verse.lu_text,
        savedAt: Date.now(),
      };
      next = [entry, ...allBookmarks];
    }
    setAllBookmarks(next);
    saveAllBookmarks(next);
  };

  // Note functions
  const openNoteModal = (verseNum: number) => {
    setCurrentNoteVerse(verseNum);
    setNoteText('');
    setEditingNoteId(null);
    setNoteModalOpen(true);
  };

  const editNote = (note: NoteEntry) => {
    setCurrentNoteVerse(note.verse_number);
    setNoteText(note.note_text);
    setEditingNoteId(note.id);
    setNoteModalOpen(true);
  };

  const saveNote = async () => {
    if (!noteText.trim() || currentNoteVerse === null || !bookId || !chapter) return;
    
    try {
      const res = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookId: parseInt(bookId),
          chapter: parseInt(chapter),
          verseNumber: currentNoteVerse,
          noteText: noteText.trim(),
          noteId: editingNoteId
        })
      });
      const data = await res.json();
      if (data.success) {
        await loadNotes();
        setNoteModalOpen(false);
        setNoteText('');
        setEditingNoteId(null);
        setCurrentNoteVerse(null);
      }
    } catch (err) {
      console.error('Failed to save note:', err instanceof Error ? err.message : String(err));
    }
  };

  const deleteNote = async (noteId: number) => {
    if (!confirm('Delete this note?')) return;
    
    try {
      await fetch(`/api/notes?noteId=${noteId}`, { method: 'DELETE' });
      await loadNotes();
    } catch (err) {
      console.error('Failed to delete note:', err instanceof Error ? err.message : String(err));
    }
  };

  // Commentary function
  const openCommentary = (verseNum: number) => {
    if (!bookId || !chapter) return;
    setCommentaryVerse({
      bookId: parseInt(bookId),
      chapter: parseInt(chapter),
      verseNumber: verseNum
    });
    setCommentaryModalOpen(true);
  };

  // Share functions
  const openShareModal = (verse: Verse) => {
    setShareVerse(verse);
    setShareModalOpen(true);
    setShareSuccess(false);
  };

  const getShareText = () => {
    if (!shareVerse || !bookInfo) return '';
    const reference = `${bookInfo.name_english} ${shareVerse.chapter}:${shareVerse.verse_number}`;
    const enText = stripHtml(shareVerse.en_text);
    const luText = stripHtml(shareVerse.lu_text);
    
    if (language === 'both') {
      return `"${enText}"\n\n"${luText}"\n\n— ${reference}`;
    } else if (language === 'english') {
      return `"${enText}"\n\n— ${reference}`;
    } else {
      return `"${luText}"\n\n— ${reference}`;
    }
  };

  const shareToSocial = (platform: string) => {
    if (!shareVerse || !bookInfo) return;
    
    const text = getShareText();
    const encodedText = encodeURIComponent(text);
    const url = window.location.href;
    const encodedUrl = encodeURIComponent(url);
    
    let shareUrl = '';
    
    switch (platform) {
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?text=${encodedText}`;
        break;
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedText}`;
        break;
      case 'whatsapp':
        shareUrl = `https://wa.me/?text=${encodedText}`;
        break;
      case 'telegram':
        shareUrl = `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`;
        break;
      case 'email':
        shareUrl = `mailto:?subject=${encodeURIComponent(`${bookInfo.name_english} ${shareVerse.chapter}:${shareVerse.verse_number}`)}&body=${encodedText}`;
        break;
    }
    
    if (shareUrl) {
      window.open(shareUrl, '_blank', 'width=600,height=400');
    }
  };

  const copyShareText = () => {
    const text = getShareText();
    navigator.clipboard.writeText(text).then(() => {
      setShareSuccess(true);
      setTimeout(() => setShareSuccess(false), 2000);
    });
  };

  useEffect(() => {
    const fetchData = async () => {
      if (!bookId || !chapter) { setError('Missing parameters'); setLoading(false); return; }
      const bookIdNum = parseInt(bookId);
      const chNum = parseInt(chapter);
      if (isNaN(bookIdNum) || isNaN(chNum)) { setError('Invalid parameters'); setLoading(false); return; }

      try {
        setLoading(true);
        setError(null);

        const [bookRes, versesRes] = await Promise.all([
          fetch(`/api/bible-books?id=${bookIdNum}`),
          fetch(`/api/bible-verses?bookId=${bookIdNum}&chapter=${chNum}`)
        ]);

        const bookData = await bookRes.json();
        if (!bookData.success || !bookData.book) throw new Error('Book not found');
        setBookInfo(bookData.book);

        const versesText = await versesRes.text();
        const versesData = JSON.parse(versesText);
        if (versesData.success) setVerses(versesData.verses || []);

        // Load book outlines
        fetch(`/api/outlines?book_id=${bookIdNum}&language=english`)
          .then(r => r.json())
          .then(data => { if (Array.isArray(data)) setOutlines(data); })
          .catch(() => {});

        // Load chapter introduction
        fetch(`/api/introduction?type=chapter_introduction&book=${encodeURIComponent(bookData.book.name_english)}&chapter=${chNum}`)
          .then(r => r.json())
          .then(data => { if (data && !data.error) setChapterIntro(data); })
          .catch(() => {});

        // Load book introduction
        fetch(`/api/introduction?type=book_introduction&book=${encodeURIComponent(bookData.book.name_english)}`)
          .then(r => r.json())
          .then(data => { if (data && !data.error) setBookIntro(data); })
          .catch(() => {});

        // Load chapter prayer
        fetch(`/api/introduction?type=chapter_concluding_prayer&book=${encodeURIComponent(bookData.book.name_english)}&chapter=${chNum}`)
          .then(r => r.json())
          .then(data => { if (data && !data.error) setChapterPrayer(data); })
          .catch(() => {});

        // Load book prayer
        fetch(`/api/introduction?type=book_closing_prayer&book=${encodeURIComponent(bookData.book.name_english)}`)
          .then(r => r.json())
          .then(data => { if (data && !data.error) setBookPrayer(data); })
          .catch(() => {});

        // Load highlights and notes
        await loadTextHighlights();
        await loadNotes();

      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [bookId, chapter]);

  // Handle text selection for highlighting
  useEffect(() => {
    if (!highlightMode) return;

    const handleMouseUp = (e: MouseEvent) => {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed) return;

      const selectedText = selection.toString().trim();
      if (!selectedText) return;

      // Find which verse the selection belongs to
      const range = selection.getRangeAt(0);
      let node: Node | null = range.commonAncestorContainer;
      
      // Walk up the DOM tree to find the verse element
      while (node && node !== document.body) {
        if (node.nodeType === Node.ELEMENT_NODE) {
          const element = node as HTMLElement;
          if (element.hasAttribute('data-verse-number')) {
            const verseNumber = parseInt(element.getAttribute('data-verse-number') || '0');
            if (!verseNumber) break;

            // Get the verse text container
            const verseTextElement = element.querySelector('.verse-text-content');
            if (!verseTextElement) break;

            // Get all text content to calculate offset
            const textContent = verseTextElement.textContent || '';
            const startOffset = textContent.indexOf(selectedText);
            
            if (startOffset === -1) break;

            const endOffset = startOffset + selectedText.length;

            // Save highlight
            saveTextHighlight(verseNumber, startOffset, endOffset, selectedText);

            // Clear selection
            selection.removeAllRanges();
            break;
          }
        }
        node = node.parentNode;
      }
    };

    document.addEventListener('mouseup', handleMouseUp);
    return () => document.removeEventListener('mouseup', handleMouseUp);
  }, [highlightMode, activeHighlightColor, bookId, chapter]);

  const copyVerse = (verse: Verse) => {
    const text = `${bookInfo?.name_english} ${verse.chapter}:${verse.verse_number} — ${stripHtml(verse.en_text)}`;
    navigator.clipboard.writeText(text).then(() => {
      setCopiedVerse(verse.verse_number);
      setTimeout(() => setCopiedVerse(null), 2000);
    });
  };

  const chapterSpecificOutlines = outlines.filter(o => o.chapter === chapterNum);
  const bookLevelOutlines = outlines.filter(o => o.chapter === null);

  const totalNotes = Object.values(notes).flat().length;

  // Navigate to prev/next chapter
  const goPrevChapter = () => {
    if (chapterNum > 1) router.push(`/bible-reader/${bookId}/${chapterNum - 1}`);
    else if (bookInfo && parseInt(bookId || '0') > 1) {
      router.push(`/bible-reader/${parseInt(bookId || '0') - 1}/1`);
    }
  };

  const goNextChapter = () => {
    if (bookInfo && chapterNum < bookInfo.chapters) {
      router.push(`/bible-reader/${bookId}/${chapterNum + 1}`);
    } else {
      router.push(`/bible-reader/${parseInt(bookId || '0') + 1}/1`);
    }
  };

  // Apply highlights to verse text
  const applyHighlightsToText = (text: string, verseNum: number): string => {
    const verseHighlights = textHighlights
      .filter(h => h.verse_number === verseNum)
      .sort((a, b) => a.start_offset - b.start_offset);
    
    if (verseHighlights.length === 0) {
      return text;
    }

    const plainText = stripHtml(text);
    let result = '';
    let lastIndex = 0;

    verseHighlights.forEach((highlight) => {
      // Text before highlight
      if (highlight.start_offset > lastIndex) {
        result += plainText.substring(lastIndex, highlight.start_offset);
      }

      // Highlighted text
      const color = HIGHLIGHT_COLORS.find(c => c.id === highlight.highlight_color);
      result += `<mark style="background-color: ${color?.bg || 'rgba(253,224,71,0.45)'}; border-radius: 3px; padding: 2px 0; cursor: pointer;" data-highlight-id="${highlight.id}" class="highlight-mark">${plainText.substring(highlight.start_offset, highlight.end_offset)}</mark>`;

      lastIndex = highlight.end_offset;
    });

    // Remaining text
    if (lastIndex < plainText.length) {
      result += plainText.substring(lastIndex);
    }

    return result;
  };

  // Handle clicking on highlights to delete them
  useEffect(() => {
    const handleHighlightClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.classList.contains('highlight-mark')) {
        const highlightId = target.getAttribute('data-highlight-id');
        if (highlightId && confirm('Delete this highlight?')) {
          deleteTextHighlight(parseInt(highlightId));
        }
      }
    };

    document.addEventListener('click', handleHighlightClick);
    return () => document.removeEventListener('click', handleHighlightClick);
  }, []);

  // ── Loading ──
  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: '#f8f9fc', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: 72, height: 72, borderRadius: '50%', margin: '0 auto 24px',
            borderWidth: 3, borderStyle: 'solid', borderColor: 'transparent',
            borderTopColor: '#f59e0b', borderRightColor: '#818cf8',
            animation: 'spin 1s linear infinite', boxShadow: '0 0 30px rgba(245,158,11,0.3)'
          }} />
          <p style={{ color: '#6b7280', fontSize: 16, letterSpacing: 2, textTransform: 'uppercase' }}>Loading Chapter…</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ minHeight: '100vh', background: '#f8f9fc', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', padding: 40 }}>
          <p style={{ color: '#ef4444', fontSize: 20, marginBottom: 16 }}>⚠️ {error}</p>
          <Link href="/bible-reader" style={{ color: '#f59e0b', textDecoration: 'underline' }}>← Back to Bible Reader</Link>
        </div>
      </div>
    );
  }

  // Display book name based on selected translation
  const displayBookName = selectedTranslation === 'luganda' 
    ? bookInfo?.name_luganda 
    : bookInfo?.name_english;

  // ══════════════════════════════════════════════════════════
  //  MAIN RENDER
  // ══════════════════════════════════════════════════════════
  return (
    <div style={{
      minHeight: '100vh',
      background: T.pageBg,
      display: 'flex', flexDirection: 'column', position: 'relative',
    }}>

      {/* Global Styles */}
      <style>{`
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: ${T.scrollTrack}; }
        ::-webkit-scrollbar-thumb { background: ${T.scrollThumb}; border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: ${accentColor}; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes float1 { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-25px)} }
        @keyframes float2 { 0%,100%{transform:translateY(0)} 50%{transform:translateY(20px)} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        @keyframes shimmer { 0%{background-position:-200% center} 100%{background-position:200% center} }
        @keyframes pulse-glow { 0%,100%{opacity:0.6} 50%{opacity:1} }
        @keyframes slideIn { from{opacity:0;transform:translateX(-20px)} to{opacity:1;transform:translateX(0)} }
        @keyframes bm-pop { 0%{transform:scale(1)} 40%{transform:scale(1.35)} 70%{transform:scale(0.9)} 100%{transform:scale(1)} }
        .verse-row:hover .verse-actions { opacity: 1 !important; }
        .verse-row:hover { background: ${T.verseHoverBg} !important; }
        .bm-btn-active { animation: bm-pop 0.4s ease-out; }
        @media (max-width: 768px) {
          .desktop-sidebar { display: none !important; }
          .mobile-sidebar-overlay { display: flex !important; }
        }
        @media (min-width: 769px) {
          .mobile-sidebar-overlay { display: none !important; }
          .mobile-menu-btn { display: none !important; }
        }
        
        /* Preserve ALL inline styles including colors, fonts, and formatting */
        .verse-text-html {
          line-height: 1.8;
          font-size: inherit;
          margin: 0;
          padding: 0;
          word-wrap: break-word;
          overflow-wrap: break-word;
          width: 100%;
        }
        
        /* DO NOT override any inline styles from backend */
        .verse-text-html * {
          /* Let all inline styles pass through */
        }
        
        /* Ensure color attributes are never overridden */
        .verse-text-html [style*="color:"] {
          /* Do nothing - preserve the inline color style */
        }
        .verse-text-html font[color] {
          /* Do nothing - preserve the color attribute */
        }
        .verse-text-html span[style*="color:"] {
          /* Do nothing - preserve the inline color style */
        }
        
        /* Dark mode: adapt text colors automatically */
        ${T.isDark ? `
          .verse-text-html {
            color: ${T.text} !important;
          }
          .verse-text-html font[color="black"],
          .verse-text-html font[color="#000000"],
          .verse-text-html [style*="color: black"],
          .verse-text-html [style*="color:black"],
          .verse-text-html [style*="color: rgb(0, 0, 0)"],
          .verse-text-html [style*="color:#000"] {
            color: #e0e7ff !important;
          }
          .verse-text-html font[color="red"],
          .verse-text-html font[color="#FF0000"],
          .verse-text-html [style*="color: red"],
          .verse-text-html [style*="color:red"],
          .verse-text-html [style*="color: rgb(255, 0, 0)"],
          .verse-text-html [style*="color:#FF0000"],
          .verse-text-html [style*="color:#ff0000"] {
            color: #fca5a5 !important;
          }
          .verse-text-html font[color="blue"],
          .verse-text-html font[color="#0000FF"],
          .verse-text-html [style*="color: blue"],
          .verse-text-html [style*="color:blue"],
          .verse-text-html [style*="color: rgb(0, 0, 255)"],
          .verse-text-html [style*="color:#0000FF"],
          .verse-text-html [style*="color:#0000ff"] {
            color: #93c5fd !important;
          }
        ` : ''}
        
        /* Make verse text selectable in highlight mode */
        .highlight-mode .verse-text-content {
          user-select: text !important;
          -webkit-user-select: text !important;
          -moz-user-select: text !important;
          -ms-user-select: text !important;
          cursor: text !important;
        }
        
        .highlight-mode .verse-text-content * {
          user-select: text !important;
          -webkit-user-select: text !important;
          -moz-user-select: text !important;
          -ms-user-select: text !important;
        }
        
        .highlight-mark {
          position: relative;
          display: inline;
        }

        .nav-item {
          cursor: pointer;
          transition: all 0.2s;
        }
        .nav-item:hover {
          background: ${T.verseHoverBg};
        }
        
        @media (max-width: 640px) {
          .hidden-mobile { display: none !important; }
          .desktop-only { display: none !important; }
        }
        @media (min-width: 641px) {
          .mobile-menu-btn { display: none !important; }
        }
      `}</style>

      {/* Background Orbs */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '8%', left: '3%', width: 350, height: 350, borderRadius: '50%', background: `radial-gradient(circle, ${T.orb1} 0%, transparent 70%)`, animation: 'float1 9s ease-in-out infinite' }} />
        <div style={{ position: 'absolute', bottom: '10%', right: '5%', width: 300, height: 300, borderRadius: '50%', background: `radial-gradient(circle, ${T.orb2} 0%, transparent 70%)`, animation: 'float2 11s ease-in-out infinite' }} />
      </div>

      {/* Header */}
      <header style={{
        position: 'sticky', top: 0, zIndex: 100,
        background: T.headerBg, backdropFilter: 'blur(12px)',
        borderBottomWidth: 1, borderBottomStyle: 'solid', borderBottomColor: T.border,
        padding: '18px 20px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, maxWidth: 1400, margin: '0 auto', flexWrap: 'wrap' }}>
          {/* Mobile Menu Buttons - Left Corner */}
          <div style={{ display: 'flex', gap: 8 }}>
            {/* Mobile Navigation Menu Button */}
            <button
              className="mobile-menu-btn"
              onClick={() => setMobileSidebarOpen(true)}
              style={{
                width: 36, height: 36, borderRadius: 10,
                background: T.sidebarItemBg, color: T.text,
                borderWidth: 1, borderStyle: 'solid', borderColor: T.border,
                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
              title="Open navigation menu"
            >
              <img 
                src="https://app-cdn.appgen.com/f81ce8c5-5bb9-49c7-b043-fd6438f7bc50/assets/uploaded_1772102800272_6ydc2q.png" 
                alt="Menu"
                style={{ width: 20, height: 20, objectFit: 'contain' }}
              />
            </button>

            {/* Sidebar Toggle Button (visible on desktop, hidden on mobile) */}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              style={{
                width: 36, height: 36, borderRadius: 10,
                background: sidebarOpen ? accentSoft : T.sidebarItemBg,
                color: sidebarOpen ? accentColor : T.textMuted,
                borderWidth: 1, borderStyle: 'solid',
                borderColor: sidebarOpen ? accentBorder : T.border,
                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
              title={sidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
              className="desktop-only"
            >
              <Menu size={18} />
            </button>
          </div>

          {/* Back button */}
          <Link href="/bible-reader" style={{ textDecoration: 'none' }}>
            <button style={{
              width: 36, height: 36, borderRadius: 10,
              background: accentSoft, color: accentColor,
              borderWidth: 1, borderStyle: 'solid', borderColor: accentBorder,
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <ArrowLeft size={18} />
            </button>
          </Link>

          {/* Title */}
          <div style={{ flex: '1 1 auto', minWidth: 120 }}>
            <h1 style={{ fontSize: 18, fontWeight: 800, color: T.text, margin: 0, letterSpacing: '-0.02em' }}>
              {displayBookName} {chapterNum}
            </h1>
            <p style={{ fontSize: 10, color: T.textFaint, margin: '2px 0 0', textTransform: 'uppercase', letterSpacing: 1.2 }}>
              {bookInfo?.testament === 'OT' ? 'Old Testament' : 'New Testament'}
            </p>
          </div>

          {/* Right side controls - wrapped in flex container for better mobile layout */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            {/* Font Size Controls */}
            <div style={{ display: 'flex', gap: 4, alignItems: 'center', background: accentSoft, borderRadius: 10, padding: '4px', borderWidth: 1, borderStyle: 'solid', borderColor: accentBorder }}>
              <button
                onClick={decreaseFontSize}
                style={{
                  width: 28, height: 28, borderRadius: 6,
                  background: T.sidebarItemBg, color: accentColor,
                  borderWidth: 1, borderStyle: 'solid', borderColor: T.border,
                  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 16, fontWeight: 700,
                }}
                title="Decrease font size"
              >
                <ZoomOut size={14} />
              </button>
              <span style={{ fontSize: 11, fontWeight: 700, color: accentColor, minWidth: 32, textAlign: 'center' }}>
                {fontSize}px
              </span>
              <button
                onClick={increaseFontSize}
                style={{
                  width: 28, height: 28, borderRadius: 6,
                  background: T.sidebarItemBg, color: accentColor,
                  borderWidth: 1, borderStyle: 'solid', borderColor: T.border,
                  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 16, fontWeight: 700,
                }}
                title="Increase font size"
              >
                <ZoomIn size={14} />
              </button>
            </div>

            {/* Highlight Mode Toggle */}
            <button
              onClick={() => setHighlightMode(!highlightMode)}
              style={{
                height: 36, padding: '0 12px', borderRadius: 10,
                background: highlightMode ? accentColor : accentSoft,
                color: highlightMode ? '#fff' : accentColor,
                borderWidth: 1, borderStyle: 'solid', borderColor: highlightMode ? accentColor : accentBorder,
                cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6,
                fontSize: 11, fontWeight: 700, letterSpacing: 0.3,
              }}
              title={highlightMode ? 'Exit highlight mode' : 'Enter highlight mode'}
            >
              <Highlighter size={14} />
              {highlightMode && <span className="hidden-mobile">Highlight</span>}
            </button>

            {/* Color picker (when in highlight mode) */}
            {highlightMode && (
              <div style={{ display: 'flex', gap: 4 }}>
                {HIGHLIGHT_COLORS.map(color => (
                  <button
                    key={color.id}
                    onClick={() => setActiveHighlightColor(color.id)}
                    style={{
                      width: 28, height: 28, borderRadius: 6,
                      background: color.bg,
                      borderWidth: 2, borderStyle: 'solid',
                      borderColor: activeHighlightColor === color.id ? color.border : 'transparent',
                      cursor: 'pointer',
                    }}
                    title={color.label}
                  />
                ))}
              </div>
            )}

            {/* Translation Toggle Button */}
            <button
              onClick={() => setLanguage(prev => prev === 'both' ? 'english' : prev === 'english' ? 'luganda' : 'both')}
              style={{
                height: 36, padding: '0 10px', borderRadius: 10,
                background: accentSoft, color: accentColor,
                borderWidth: 1, borderStyle: 'solid', borderColor: accentBorder,
                cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4,
                fontSize: 11, fontWeight: 700, letterSpacing: 0.3,
              }}
              title={language === 'both' ? 'Showing both translations' : language === 'english' ? 'English only' : 'Luganda only'}
            >
              <Languages size={14} />
              <span style={{ textTransform: 'uppercase' }}>
                {language === 'both' ? 'Both' : language === 'english' ? 'EN' : 'LU'}
              </span>
            </button>

            {/* Theme Toggle - hide labels on small screens */}
            <div style={{ display: 'flex', gap: 4 }}>
              {(Object.keys(THEMES) as ThemeKey[]).map(tk => (
                <button
                  key={tk}
                  onClick={() => switchTheme(tk)}
                  style={{
                    width: 32, height: 32, borderRadius: 8,
                    background: theme === tk ? accentSoft : T.sidebarItemBg,
                    color: theme === tk ? accentColor : T.textMuted,
                    borderWidth: 1, borderStyle: 'solid',
                    borderColor: theme === tk ? accentBorder : T.border,
                    cursor: 'pointer', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}
                  title={THEMES[tk].label}
                >
                  {THEMES[tk].icon}
                </button>
              ))}
            </div>

            {/* Navigation arrows */}
            <div style={{ display: 'flex', gap: 4 }}>
              <button
                onClick={goPrevChapter}
                disabled={chapterNum === 1 && parseInt(bookId || '0') === 1}
                style={{
                  width: 32, height: 32, borderRadius: 8,
                  background: T.sidebarItemBg, color: T.text,
                  borderWidth: 1, borderStyle: 'solid', borderColor: T.border,
                  cursor: chapterNum === 1 && parseInt(bookId || '0') === 1 ? 'not-allowed' : 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  opacity: chapterNum === 1 && parseInt(bookId || '0') === 1 ? 0.4 : 1,
                }}
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={goNextChapter}
                style={{
                  width: 32, height: 32, borderRadius: 8,
                  background: T.sidebarItemBg, color: T.text,
                  borderWidth: 1, borderStyle: 'solid', borderColor: T.border,
                  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main body */}
      <div style={{ display: 'flex', flex: 1, position: 'relative', zIndex: 1, overflow: 'hidden', paddingBottom: 100 }}>
        {/* Sidebar */}
        {sidebarOpen && (
          <aside className="desktop-sidebar" style={{
            width: 320,
            flexShrink: 0,
            background: T.sidebarBg,
            backdropFilter: 'blur(12px)',
            borderRightWidth: 1,
            borderRightStyle: 'solid',
            borderRightColor: T.border,
            overflowY: 'auto',
            padding: '16px',
          }}>
            {/* Navigation Items */}
            <div style={{ marginBottom: 20 }}>
              <h3 style={{ 
                fontSize: 12, 
                fontWeight: 700, 
                textTransform: 'uppercase', 
                letterSpacing: 1.5, 
                color: T.textLabel,
                marginBottom: 10
              }}>
                Navigation
              </h3>
              
              {/* Book Introduction */}
              <div
                className="nav-item"
                onClick={() => setViewMode('book-intro')}
                style={{
                  padding: '10px 12px',
                  borderRadius: 8,
                  background: viewMode === 'book-intro' ? accentSoft : 'transparent',
                  borderWidth: 1,
                  borderStyle: 'solid',
                  borderColor: viewMode === 'book-intro' ? accentBorder : T.border,
                  marginBottom: 6,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <BookOpen size={16} style={{ color: viewMode === 'book-intro' ? accentColor : T.textMuted }} />
                <span style={{ 
                  fontSize: 14, 
                  fontWeight: viewMode === 'book-intro' ? 600 : 500,
                  color: viewMode === 'book-intro' ? accentColor : T.text
                }}>
                  Book Introduction
                </span>
              </div>

              {/* Book Outline */}
              <div
                className="nav-item"
                onClick={() => setViewMode('book-outline')}
                style={{
                  padding: '10px 12px',
                  borderRadius: 8,
                  background: viewMode === 'book-outline' ? accentSoft : 'transparent',
                  borderWidth: 1,
                  borderStyle: 'solid',
                  borderColor: viewMode === 'book-outline' ? accentBorder : T.border,
                  marginBottom: 6,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <List size={16} style={{ color: viewMode === 'book-outline' ? accentColor : T.textMuted }} />
                <span style={{ 
                  fontSize: 14, 
                  fontWeight: viewMode === 'book-outline' ? 600 : 500,
                  color: viewMode === 'book-outline' ? accentColor : T.text
                }}>
                  Book Outline
                </span>
              </div>

              {/* Chapter Introduction */}
              <div
                className="nav-item"
                onClick={() => setViewMode('chapter-intro')}
                style={{
                  padding: '10px 12px',
                  borderRadius: 8,
                  background: viewMode === 'chapter-intro' ? accentSoft : 'transparent',
                  borderWidth: 1,
                  borderStyle: 'solid',
                  borderColor: viewMode === 'chapter-intro' ? accentBorder : T.border,
                  marginBottom: 6,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <AlignLeft size={16} style={{ color: viewMode === 'chapter-intro' ? accentColor : T.textMuted }} />
                <span style={{ 
                  fontSize: 14, 
                  fontWeight: viewMode === 'chapter-intro' ? 600 : 500,
                  color: viewMode === 'chapter-intro' ? accentColor : T.text
                }}>
                  Chapter {chapterNum} Intro
                </span>
              </div>

              {/* Chapter Outline */}
              <div
                className="nav-item"
                onClick={() => setViewMode('chapter-outline')}
                style={{
                  padding: '10px 12px',
                  borderRadius: 8,
                  background: viewMode === 'chapter-outline' ? accentSoft : 'transparent',
                  borderWidth: 1,
                  borderStyle: 'solid',
                  borderColor: viewMode === 'chapter-outline' ? accentBorder : T.border,
                  marginBottom: 6,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <Hash size={16} style={{ color: viewMode === 'chapter-outline' ? accentColor : T.textMuted }} />
                <span style={{ 
                  fontSize: 14, 
                  fontWeight: viewMode === 'chapter-outline' ? 600 : 500,
                  color: viewMode === 'chapter-outline' ? accentColor : T.text
                }}>
                  Chapter {chapterNum} Outline
                </span>
              </div>

              {/* Chapter Verses */}
              <div
                className="nav-item"
                onClick={() => setViewMode('verses')}
                style={{
                  padding: '10px 12px',
                  borderRadius: 8,
                  background: viewMode === 'verses' ? accentSoft : 'transparent',
                  borderWidth: 1,
                  borderStyle: 'solid',
                  borderColor: viewMode === 'verses' ? accentBorder : T.border,
                  marginBottom: 6,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <BookMarked size={16} style={{ color: viewMode === 'verses' ? accentColor : T.textMuted }} />
                <span style={{ 
                  fontSize: 14, 
                  fontWeight: viewMode === 'verses' ? 600 : 500,
                  color: viewMode === 'verses' ? accentColor : T.text
                }}>
                  Chapter {chapterNum} Verses
                </span>
              </div>

              {/* Chapter Closing Prayer */}
              <div
                className="nav-item"
                onClick={() => setViewMode('chapter-prayer')}
                style={{
                  padding: '10px 12px',
                  borderRadius: 8,
                  background: viewMode === 'chapter-prayer' ? accentSoft : 'transparent',
                  borderWidth: 1,
                  borderStyle: 'solid',
                  borderColor: viewMode === 'chapter-prayer' ? accentBorder : T.border,
                  marginBottom: 6,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <Sparkles size={16} style={{ color: viewMode === 'chapter-prayer' ? accentColor : T.textMuted }} />
                <span style={{ 
                  fontSize: 14, 
                  fontWeight: viewMode === 'chapter-prayer' ? 600 : 500,
                  color: viewMode === 'chapter-prayer' ? accentColor : T.text
                }}>
                  Chapter Closing Prayer
                </span>
              </div>

              {/* Book Closing Prayer */}
              <div
                className="nav-item"
                onClick={() => setViewMode('book-prayer')}
                style={{
                  padding: '10px 12px',
                  borderRadius: 8,
                  background: viewMode === 'book-prayer' ? accentSoft : 'transparent',
                  borderWidth: 1,
                  borderStyle: 'solid',
                  borderColor: viewMode === 'book-prayer' ? accentBorder : T.border,
                  marginBottom: 6,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <Sparkles size={16} style={{ color: viewMode === 'book-prayer' ? accentColor : T.textMuted }} />
                <span style={{ 
                  fontSize: 14, 
                  fontWeight: viewMode === 'book-prayer' ? 600 : 500,
                  color: viewMode === 'book-prayer' ? accentColor : T.text
                }}>
                  Book Closing Prayer
                </span>
              </div>
            </div>

            {/* Chapter Navigation */}
            <div>
              <h3 style={{ 
                fontSize: 12, 
                fontWeight: 700, 
                textTransform: 'uppercase', 
                letterSpacing: 1.5, 
                color: T.textLabel,
                marginBottom: 10
              }}>
                Chapters
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
                {bookInfo && Array.from({ length: bookInfo.chapters }, (_, i) => i + 1).map(ch => (
                  <Link
                    key={ch}
                    href={`/bible-reader/${bookId}/${ch}`}
                    style={{ textDecoration: 'none' }}
                  >
                    <div style={{
                      padding: '8px',
                      borderRadius: 8,
                      background: ch === chapterNum ? accentColor : T.chapterBtnBg,
                      color: ch === chapterNum ? '#fff' : T.chapterBtnText,
                      borderWidth: 1,
                      borderStyle: 'solid',
                      borderColor: ch === chapterNum ? accentColor : T.border,
                      textAlign: 'center',
                      fontSize: 13,
                      fontWeight: ch === chapterNum ? 700 : 600,
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                    }}>
                      {ch}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        )}

        {/* Mobile Sidebar Overlay */}
        {mobileSidebarOpen && (
          <div 
            className="mobile-sidebar-overlay"
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 999,
              background: 'rgba(0,0,0,0.5)',
              backdropFilter: 'blur(4px)',
            }}
            onClick={() => setMobileSidebarOpen(false)}
          >
            <div 
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '80%',
                maxWidth: 320,
                height: '100%',
                background: T.sidebarBg,
                overflowY: 'auto',
                padding: '16px',
                borderRightWidth: 1,
                borderRightStyle: 'solid',
                borderRightColor: T.border,
              }}
            >
              {/* Close button */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
                <button
                  onClick={() => setMobileSidebarOpen(false)}
                  style={{
                    width: 32, height: 32, borderRadius: 8,
                    background: T.verseNumBg, color: T.textMuted,
                    borderWidth: 1, borderStyle: 'solid', borderColor: T.border,
                    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}
                >
                  <X size={16} />
                </button>
              </div>

              {/* Same navigation content as desktop sidebar */}
              <div style={{ marginBottom: 20 }}>
                <h3 style={{ 
                  fontSize: 12, 
                  fontWeight: 700, 
                  textTransform: 'uppercase', 
                  letterSpacing: 1.5, 
                  color: T.textLabel,
                  marginBottom: 10
                }}>
                  Navigation
                </h3>
                
                <div
                  className="nav-item"
                  onClick={() => { setViewMode('book-intro'); setMobileSidebarOpen(false); }}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 8,
                    background: viewMode === 'book-intro' ? accentSoft : 'transparent',
                    borderWidth: 1,
                    borderStyle: 'solid',
                    borderColor: viewMode === 'book-intro' ? accentBorder : T.border,
                    marginBottom: 6,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <BookOpen size={16} style={{ color: viewMode === 'book-intro' ? accentColor : T.textMuted }} />
                  <span style={{ 
                    fontSize: 14, 
                    fontWeight: viewMode === 'book-intro' ? 600 : 500,
                    color: viewMode === 'book-intro' ? accentColor : T.text
                  }}>
                    Book Introduction
                  </span>
                </div>

                <div
                  className="nav-item"
                  onClick={() => { setViewMode('book-outline'); setMobileSidebarOpen(false); }}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 8,
                    background: viewMode === 'book-outline' ? accentSoft : 'transparent',
                    borderWidth: 1,
                    borderStyle: 'solid',
                    borderColor: viewMode === 'book-outline' ? accentBorder : T.border,
                    marginBottom: 6,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <List size={16} style={{ color: viewMode === 'book-outline' ? accentColor : T.textMuted }} />
                  <span style={{ 
                    fontSize: 14, 
                    fontWeight: viewMode === 'book-outline' ? 600 : 500,
                    color: viewMode === 'book-outline' ? accentColor : T.text
                  }}>
                    Book Outline
                  </span>
                </div>

                <div
                  className="nav-item"
                  onClick={() => { setViewMode('chapter-intro'); setMobileSidebarOpen(false); }}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 8,
                    background: viewMode === 'chapter-intro' ? accentSoft : 'transparent',
                    borderWidth: 1,
                    borderStyle: 'solid',
                    borderColor: viewMode === 'chapter-intro' ? accentBorder : T.border,
                    marginBottom: 6,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <AlignLeft size={16} style={{ color: viewMode === 'chapter-intro' ? accentColor : T.textMuted }} />
                  <span style={{ 
                    fontSize: 14, 
                    fontWeight: viewMode === 'chapter-intro' ? 600 : 500,
                    color: viewMode === 'chapter-intro' ? accentColor : T.text
                  }}>
                    Chapter {chapterNum} Intro
                  </span>
                </div>

                <div
                  className="nav-item"
                  onClick={() => { setViewMode('chapter-outline'); setMobileSidebarOpen(false); }}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 8,
                    background: viewMode === 'chapter-outline' ? accentSoft : 'transparent',
                    borderWidth: 1,
                    borderStyle: 'solid',
                    borderColor: viewMode === 'chapter-outline' ? accentBorder : T.border,
                    marginBottom: 6,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <Hash size={16} style={{ color: viewMode === 'chapter-outline' ? accentColor : T.textMuted }} />
                  <span style={{ 
                    fontSize: 14, 
                    fontWeight: viewMode === 'chapter-outline' ? 600 : 500,
                    color: viewMode === 'chapter-outline' ? accentColor : T.text
                  }}>
                    Chapter {chapterNum} Outline
                  </span>
                </div>

                <div
                  className="nav-item"
                  onClick={() => { setViewMode('verses'); setMobileSidebarOpen(false); }}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 8,
                    background: viewMode === 'verses' ? accentSoft : 'transparent',
                    borderWidth: 1,
                    borderStyle: 'solid',
                    borderColor: viewMode === 'verses' ? accentBorder : T.border,
                    marginBottom: 6,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <BookMarked size={16} style={{ color: viewMode === 'verses' ? accentColor : T.textMuted }} />
                  <span style={{ 
                    fontSize: 14, 
                    fontWeight: viewMode === 'verses' ? 600 : 500,
                    color: viewMode === 'verses' ? accentColor : T.text
                  }}>
                    Chapter {chapterNum} Verses
                  </span>
                </div>

                <div
                  className="nav-item"
                  onClick={() => { setViewMode('chapter-prayer'); setMobileSidebarOpen(false); }}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 8,
                    background: viewMode === 'chapter-prayer' ? accentSoft : 'transparent',
                    borderWidth: 1,
                    borderStyle: 'solid',
                    borderColor: viewMode === 'chapter-prayer' ? accentBorder : T.border,
                    marginBottom: 6,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <Sparkles size={16} style={{ color: viewMode === 'chapter-prayer' ? accentColor : T.textMuted }} />
                  <span style={{ 
                    fontSize: 14, 
                    fontWeight: viewMode === 'chapter-prayer' ? 600 : 500,
                    color: viewMode === 'chapter-prayer' ? accentColor : T.text
                  }}>
                    Chapter Closing Prayer
                  </span>
                </div>

                <div
                  className="nav-item"
                  onClick={() => { setViewMode('book-prayer'); setMobileSidebarOpen(false); }}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 8,
                    background: viewMode === 'book-prayer' ? accentSoft : 'transparent',
                    borderWidth: 1,
                    borderStyle: 'solid',
                    borderColor: viewMode === 'book-prayer' ? accentBorder : T.border,
                    marginBottom: 6,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <Sparkles size={16} style={{ color: viewMode === 'book-prayer' ? accentColor : T.textMuted }} />
                  <span style={{ 
                    fontSize: 14, 
                    fontWeight: viewMode === 'book-prayer' ? 600 : 500,
                    color: viewMode === 'book-prayer' ? accentColor : T.text
                  }}>
                    Book Closing Prayer
                  </span>
                </div>
              </div>

              {/* Chapter Navigation */}
              <div>
                <h3 style={{ 
                  fontSize: 12, 
                  fontWeight: 700, 
                  textTransform: 'uppercase', 
                  letterSpacing: 1.5, 
                  color: T.textLabel,
                  marginBottom: 10
                }}>
                  Chapters
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
                  {bookInfo && Array.from({ length: bookInfo.chapters }, (_, i) => i + 1).map(ch => (
                    <Link
                      key={ch}
                      href={`/bible-reader/${bookId}/${ch}`}
                      style={{ textDecoration: 'none' }}
                      onClick={() => setMobileSidebarOpen(false)}
                    >
                      <div style={{
                        padding: '8px',
                        borderRadius: 8,
                        background: ch === chapterNum ? accentColor : T.chapterBtnBg,
                        color: ch === chapterNum ? '#fff' : T.chapterBtnText,
                        borderWidth: 1,
                        borderStyle: 'solid',
                        borderColor: ch === chapterNum ? accentColor : T.border,
                        textAlign: 'center',
                        fontSize: 13,
                        fontWeight: ch === chapterNum ? 700 : 600,
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                      }}>
                        {ch}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Main Reading Area */}
        <main style={{ flex: 1, overflowY: 'auto', minWidth: 0 }} ref={contentRef} className={highlightMode ? 'highlight-mode' : ''}>
          
          {/* VERSE RENDERING SECTION */}
          <div style={{ maxWidth: 900, margin: '0 auto', padding: '24px 20px' }}>
            {viewMode === 'verses' && (
              <>
                {verses.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                    <p style={{ fontSize: 18, color: T.textMuted, marginBottom: 8 }}>No verses available yet</p>
                    <p style={{ fontSize: 14, color: T.textFaint }}>Add verses from the admin panel</p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                    {verses.map((verse) => {
                      const verseNotes = notes[verse.verse_number] || [];
                      const hasNotes = verseNotes.length > 0;
                      const isBookmarked = isVerseBookmarked(verse.verse_number);
                      
                      // Don't apply highlights - preserve original HTML formatting
                      const enTextOriginal = verse.en_text || '';
                      const luTextOriginal = verse.lu_text || '';
                      
                      return (
                        <div
                          key={verse.id}
                          data-verse-number={verse.verse_number}
                          className="verse-row"
                          style={{
                            display: 'flex',
                            gap: 12,
                            padding: '16px',
                            borderRadius: 12,
                            background: T.contentBg,
                            transition: 'all 0.2s',
                            position: 'relative',
                          }}
                        >
                          {/* Verse Number */}
                          <div style={{
                            width: 36,
                            height: 36,
                            borderRadius: 8,
                            background: T.verseNumBg,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 14,
                            fontWeight: 700,
                            color: accentColor,
                            flexShrink: 0,
                          }}>
                            {verse.verse_number}
                          </div>

                          {/* Verse Content */}
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div className="verse-text-content" style={{ marginBottom: hasNotes ? 12 : 0 }}>
                              {(language === 'both' || language === 'english') && enTextOriginal && (
                                <div 
                                  className="verse-text-html"
                                  style={{ 
                                    fontSize: `${fontSize}px`,
                                    lineHeight: 1.8,
                                    marginBottom: language === 'both' && luTextOriginal ? 12 : 0
                                  }}
                                  dangerouslySetInnerHTML={{ __html: enTextOriginal }}
                                />
                              )}
                              
                              {(language === 'both' || language === 'luganda') && luTextOriginal && (
                                <div 
                                  className="verse-text-html"
                                  style={{ 
                                    fontSize: `${fontSize - 1}px`,
                                    lineHeight: 1.8,
                                    opacity: language === 'both' ? 0.85 : 1
                                  }}
                                  dangerouslySetInnerHTML={{ __html: luTextOriginal }}
                                />
                              )}
                            </div>

                            {/* Notes Display */}
                            {hasNotes && (
                              <div style={{ marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopStyle: 'solid', borderTopColor: T.border }}>
                                {verseNotes.map(note => (
                                  <div key={note.id} style={{
                                    background: accentSoft,
                                    padding: '10px 12px',
                                    borderRadius: 8,
                                    marginBottom: 8,
                                    borderLeftWidth: 3,
                                    borderLeftStyle: 'solid',
                                    borderLeftColor: accentColor,
                                  }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                                      <p style={{ fontSize: 13, color: T.text, margin: 0, flex: 1 }}>{note.note_text}</p>
                                      <div style={{ display: 'flex', gap: 4 }}>
                                        <button
                                          onClick={() => editNote(note)}
                                          style={{
                                            width: 24, height: 24, borderRadius: 6,
                                            background: 'transparent', color: accentColor,
                                            border: 'none', cursor: 'pointer',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                          }}
                                          title="Edit note"
                                        >
                                          <Edit2 size={13} />
                                        </button>
                                        <button
                                          onClick={() => deleteNote(note.id)}
                                          style={{
                                            width: 24, height: 24, borderRadius: 6,
                                            background: 'transparent', color: '#ef4444',
                                            border: 'none', cursor: 'pointer',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                          }}
                                          title="Delete note"
                                        >
                                          <Trash2 size={13} />
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Action Buttons */}
                          <div className="verse-actions" style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 6,
                            opacity: 0,
                            transition: 'opacity 0.2s',
                          }}>
                            <button
                              onClick={() => toggleBookmark(verse)}
                              style={{
                                width: 32, height: 32, borderRadius: 8,
                                background: isBookmarked ? accentColor : T.sidebarItemBg,
                                color: isBookmarked ? '#fff' : T.textMuted,
                                borderWidth: 1, borderStyle: 'solid',
                                borderColor: isBookmarked ? accentColor : T.border,
                                cursor: 'pointer', display: 'flex',
                                alignItems: 'center', justifyContent: 'center',
                              }}
                              title={isBookmarked ? 'Remove bookmark' : 'Add bookmark'}
                            >
                              <Bookmark size={14} fill={isBookmarked ? '#fff' : 'none'} />
                            </button>
                            
                            <button
                              onClick={() => openNoteModal(verse.verse_number)}
                              style={{
                                width: 32, height: 32, borderRadius: 8,
                                background: hasNotes ? '#fbbf24' : T.sidebarItemBg,
                                color: hasNotes ? '#fff' : T.textMuted,
                                borderWidth: 1, borderStyle: 'solid',
                                borderColor: hasNotes ? '#fbbf24' : T.border,
                                cursor: 'pointer', display: 'flex',
                                alignItems: 'center', justifyContent: 'center',
                              }}
                              title="Add note"
                            >
                              <StickyNote size={14} />
                            </button>
                            
                            <button
                              onClick={() => openCommentary(verse.verse_number)}
                              style={{
                                width: 32, height: 32, borderRadius: 8,
                                background: T.sidebarItemBg,
                                color: T.textMuted,
                                borderWidth: 1, borderStyle: 'solid', borderColor: T.border,
                                cursor: 'pointer', display: 'flex',
                                alignItems: 'center', justifyContent: 'center',
                              }}
                              title="View commentary"
                            >
                              <MessageCircle size={14} />
                            </button>
                            
                            <button
                              onClick={() => openShareModal(verse)}
                              style={{
                                width: 32, height: 32, borderRadius: 8,
                                background: T.sidebarItemBg,
                                color: T.textMuted,
                                borderWidth: 1, borderStyle: 'solid', borderColor: T.border,
                                cursor: 'pointer', display: 'flex',
                                alignItems: 'center', justifyContent: 'center',
                              }}
                              title="Share verse"
                            >
                              <Share2 size={14} />
                            </button>
                            
                            <button
                              onClick={() => copyVerse(verse)}
                              style={{
                                width: 32, height: 32, borderRadius: 8,
                                background: copiedVerse === verse.verse_number ? '#10b981' : T.sidebarItemBg,
                                color: copiedVerse === verse.verse_number ? '#fff' : T.textMuted,
                                borderWidth: 1, borderStyle: 'solid',
                                borderColor: copiedVerse === verse.verse_number ? '#10b981' : T.border,
                                cursor: 'pointer', display: 'flex',
                                alignItems: 'center', justifyContent: 'center',
                              }}
                              title="Copy verse"
                            >
                              {copiedVerse === verse.verse_number ? <Check size={14} /> : <Copy size={14} />}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            {/* Book Introduction View */}
            {viewMode === 'book-intro' && (
              <div style={{ maxWidth: 700, margin: '0 auto' }}>
                <h2 style={{ fontSize: 24, fontWeight: 700, color: T.text, marginBottom: 20 }}>
                  Introduction to {bookInfo?.name_english}
                </h2>
                {bookIntro ? (
                  <>
                    {(language === 'both' || language === 'english') && bookIntro.english_introduction && (
                      <div 
                        style={{ fontSize: fontSize, lineHeight: 1.8, color: T.text, marginBottom: language === 'both' ? 24 : 0 }}
                        dangerouslySetInnerHTML={{ __html: bookIntro.english_introduction }}
                      />
                    )}
                    {(language === 'both' || language === 'luganda') && bookIntro.luganda_introduction && (
                      <div 
                        style={{ fontSize: fontSize - 1, lineHeight: 1.8, color: T.text, opacity: language === 'both' ? 0.85 : 1 }}
                        dangerouslySetInnerHTML={{ __html: bookIntro.luganda_introduction }}
                      />
                    )}
                  </>
                ) : (
                  <p style={{ color: T.textFaint, fontSize: 14 }}>No introduction available yet</p>
                )}
              </div>
            )}

            {/* Book Outline View - MODIFIED SECTION */}
            {viewMode === 'book-outline' && (
              <div style={{ maxWidth: 700, margin: '0 auto' }}>
                <h2 style={{ fontSize: 24, fontWeight: 700, color: T.text, marginBottom: 20 }}>
                  Outline of {bookInfo?.name_english}
                </h2>
                {bookLevelOutlines.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    {bookLevelOutlines.map(outline => {
                      const parsedItems = parseOutlineContent(outline.content);
                      return (
                        <div key={outline.id} style={{
                          padding: '16px',
                          borderRadius: 12,
                          background: accentSoft,
                          borderLeftWidth: 4,
                          borderLeftStyle: 'solid',
                          borderLeftColor: accentColor,
                        }}>
                          {outline.title && (
                            <h3 style={{ fontSize: 16, fontWeight: 600, color: T.text, marginBottom: 12 }}>
                              {outline.title}
                            </h3>
                          )}
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                            {parsedItems.map((item, idx) => (
                              <div 
                                key={idx}
                                style={{ 
                                  fontSize: item.level === 0 ? 15 : item.level === 1 ? 14 : 13,
                                  lineHeight: 1.6, 
                                  color: T.textMuted,
                                  paddingLeft: `${item.level * 20}px`,
                                  fontWeight: item.level === 0 ? 600 : item.level === 1 ? 500 : 400,
                                }}
                              >
                                {item.text}
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p style={{ color: T.textFaint, fontSize: 14 }}>No outline available yet</p>
                )}
              </div>
            )}

            {/* Chapter Introduction View */}
            {viewMode === 'chapter-intro' && (
              <div style={{ maxWidth: 700, margin: '0 auto' }}>
                <h2 style={{ fontSize: 24, fontWeight: 700, color: T.text, marginBottom: 20 }}>
                  {bookInfo?.name_english} Chapter {chapterNum} Introduction
                </h2>
                {chapterIntro ? (
                  <>
                    {(language === 'both' || language === 'english') && chapterIntro.english_introduction && (
                      <div 
                        style={{ fontSize: fontSize, lineHeight: 1.8, color: T.text, marginBottom: language === 'both' ? 24 : 0 }}
                        dangerouslySetInnerHTML={{ __html: chapterIntro.english_introduction }}
                      />
                    )}
                    {(language === 'both' || language === 'luganda') && chapterIntro.luganda_introduction && (
                      <div 
                        style={{ fontSize: fontSize - 1, lineHeight: 1.8, color: T.text, opacity: language === 'both' ? 0.85 : 1 }}
                        dangerouslySetInnerHTML={{ __html: chapterIntro.luganda_introduction }}
                      />
                    )}
                  </>
                ) : (
                  <p style={{ color: T.textFaint, fontSize: 14 }}>No introduction available yet</p>
                )}
              </div>
            )}

            {/* Chapter Outline View - MODIFIED SECTION */}
            {viewMode === 'chapter-outline' && (
              <div style={{ maxWidth: 700, margin: '0 auto' }}>
                <h2 style={{ fontSize: 24, fontWeight: 700, color: T.text, marginBottom: 20 }}>
                  Chapter {chapterNum} Outline
                </h2>
                {chapterSpecificOutlines.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    {chapterSpecificOutlines.map(outline => {
                      const parsedItems = parseOutlineContent(outline.content);
                      return (
                        <div key={outline.id} style={{
                          padding: '16px',
                          borderRadius: 12,
                          background: accentSoft,
                          borderLeftWidth: 4,
                          borderLeftStyle: 'solid',
                          borderLeftColor: accentColor,
                        }}>
                          {outline.title && (
                            <h3 style={{ fontSize: 16, fontWeight: 600, color: T.text, marginBottom: 12 }}>
                              {outline.title}
                            </h3>
                          )}
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                            {parsedItems.map((item, idx) => (
                              <div 
                                key={idx}
                                style={{ 
                                  fontSize: item.level === 0 ? 15 : item.level === 1 ? 14 : 13,
                                  lineHeight: 1.6, 
                                  color: T.textMuted,
                                  paddingLeft: `${item.level * 20}px`,
                                  fontWeight: item.level === 0 ? 600 : item.level === 1 ? 500 : 400,
                                }}
                              >
                                {item.text}
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p style={{ color: T.textFaint, fontSize: 14 }}>No outline available yet</p>
                )}
              </div>
            )}

            {/* Chapter Prayer View */}
            {viewMode === 'chapter-prayer' && (
              <div style={{ maxWidth: 700, margin: '0 auto' }}>
                <h2 style={{ fontSize: 24, fontWeight: 700, color: T.text, marginBottom: 20 }}>
                  Chapter {chapterNum} Closing Prayer
                </h2>
                {chapterPrayer ? (
                  <>
                    {(language === 'both' || language === 'english') && chapterPrayer.english_prayer && (
                      <div 
                        style={{ fontSize: fontSize, lineHeight: 1.8, color: T.text, marginBottom: language === 'both' ? 24 : 0 }}
                        dangerouslySetInnerHTML={{ __html: chapterPrayer.english_prayer }}
                      />
                    )}
                    {(language === 'both' || language === 'luganda') && chapterPrayer.luganda_prayer && (
                      <div 
                        style={{ fontSize: fontSize - 1, lineHeight: 1.8, color: T.text, opacity: language === 'both' ? 0.85 : 1 }}
                        dangerouslySetInnerHTML={{ __html: chapterPrayer.luganda_prayer }}
                      />
                    )}
                  </>
                ) : (
                  <p style={{ color: T.textFaint, fontSize: 14 }}>No prayer available yet</p>
                )}
              </div>
            )}

            {/* Book Prayer View */}
            {viewMode === 'book-prayer' && (
              <div style={{ maxWidth: 700, margin: '0 auto' }}>
                <h2 style={{ fontSize: 24, fontWeight: 700, color: T.text, marginBottom: 20 }}>
                  {bookInfo?.name_english} Closing Prayer
                </h2>
                {bookPrayer ? (
                  <>
                    {(language === 'both' || language === 'english') && bookPrayer.english_prayer && (
                      <div 
                        style={{ fontSize: fontSize, lineHeight: 1.8, color: T.text, marginBottom: language === 'both' ? 24 : 0 }}
                        dangerouslySetInnerHTML={{ __html: bookPrayer.english_prayer }}
                      />
                    )}
                    {(language === 'both' || language === 'luganda') && bookPrayer.luganda_prayer && (
                      <div 
                        style={{ fontSize: fontSize - 1, lineHeight: 1.8, color: T.text, opacity: language === 'both' ? 0.85 : 1 }}
                        dangerouslySetInnerHTML={{ __html: bookPrayer.luganda_prayer }}
                      />
                    )}
                  </>
                ) : (
                  <p style={{ color: T.textFaint, fontSize: 14 }}>No prayer available yet</p>
                )}
              </div>
            )}
          </div>
          
        </main>
      </div>

      {/* Audio Player */}
      {bookInfo && (
        <AudioPlayer 
          bookName={bookInfo.name_english}
          chapter={chapterNum}
          testament={bookInfo.testament}
          isDark={T.isDark}
        />
      )}

      {/* Commentary Popup */}
      {commentaryVerse && (
        <CommentaryPopup
          isOpen={commentaryModalOpen}
          onClose={() => setCommentaryModalOpen(false)}
          bookId={commentaryVerse.bookId}
          chapter={commentaryVerse.chapter}
          verseNumber={commentaryVerse.verseNumber}
          bookName={bookInfo?.name_english || ''}
        />
      )}

      {/* Note Modal */}
      {noteModalOpen && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 1000,
          background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: 20,
        }}>
          <div style={{
            width: '100%', maxWidth: 500,
            background: T.headerBg, borderRadius: 16,
            padding: 24,
            borderWidth: 1, borderStyle: 'solid', borderColor: T.border,
          }}>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: T.text, marginBottom: 16 }}>
              {editingNoteId ? 'Edit Note' : 'Add Note'} - Verse {currentNoteVerse}
            </h3>
            
            <textarea
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Enter your note..."
              style={{
                width: '100%', minHeight: 120,
                padding: 12, borderRadius: 10,
                background: T.contentBg, color: T.text,
                borderWidth: 1, borderStyle: 'solid', borderColor: T.border,
                fontSize: 14, lineHeight: 1.5,
                resize: 'vertical',
              }}
            />
            
            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
              <button
                onClick={saveNote}
                style={{
                  flex: 1, height: 40, borderRadius: 10,
                  background: accentColor, color: '#fff',
                  border: 'none', cursor: 'pointer',
                  fontSize: 14, fontWeight: 600,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                }}
              >
                <Save size={16} />
                Save Note
              </button>
              <button
                onClick={() => setNoteModalOpen(false)}
                style={{
                  height: 40, padding: '0 16px', borderRadius: 10,
                  background: T.sidebarItemBg, color: T.textMuted,
                  borderWidth: 1, borderStyle: 'solid', borderColor: T.border,
                  cursor: 'pointer', fontSize: 14, fontWeight: 600,
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Share Modal */}
      {shareModalOpen && shareVerse && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 1000,
          background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: 20,
        }}>
          <div style={{
            width: '100%', maxWidth: 500,
            background: T.headerBg, borderRadius: 16,
            padding: 24,
            borderWidth: 1, borderStyle: 'solid', borderColor: T.border,
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ fontSize: 18, fontWeight: 700, color: T.text, margin: 0 }}>
                Share Verse
              </h3>
              <button
                onClick={() => setShareModalOpen(false)}
                style={{
                  width: 32, height: 32, borderRadius: 8,
                  background: T.sidebarItemBg, color: T.textMuted,
                  borderWidth: 1, borderStyle: 'solid', borderColor: T.border,
                  cursor: 'pointer', display: 'flex',
                  alignItems: 'center', justifyContent: 'center',
                }}
              >
                <X size={16} />
              </button>
            </div>

            <div style={{
              padding: 16, borderRadius: 10,
              background: accentSoft,
              borderWidth: 1, borderStyle: 'solid', borderColor: accentBorder,
              marginBottom: 20,
            }}>
              <p style={{ fontSize: 14, lineHeight: 1.6, color: T.text, margin: 0, whiteSpace: 'pre-wrap' }}>
                {getShareText()}
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 16 }}>
              <button
                onClick={() => shareToSocial('twitter')}
                style={{
                  padding: '12px', borderRadius: 10,
                  background: '#1DA1F2', color: '#fff',
                  border: 'none', cursor: 'pointer',
                  fontSize: 13, fontWeight: 600,
                }}
              >
                Twitter
              </button>
              <button
                onClick={() => shareToSocial('facebook')}
                style={{
                  padding: '12px', borderRadius: 10,
                  background: '#1877F2', color: '#fff',
                  border: 'none', cursor: 'pointer',
                  fontSize: 13, fontWeight: 600,
                }}
              >
                Facebook
              </button>
              <button
                onClick={() => shareToSocial('whatsapp')}
                style={{
                  padding: '12px', borderRadius: 10,
                  background: '#25D366', color: '#fff',
                  border: 'none', cursor: 'pointer',
                  fontSize: 13, fontWeight: 600,
                }}
              >
                WhatsApp
              </button>
              <button
                onClick={() => shareToSocial('telegram')}
                style={{
                  padding: '12px', borderRadius: 10,
                  background: '#0088cc', color: '#fff',
                  border: 'none', cursor: 'pointer',
                  fontSize: 13, fontWeight: 600,
                }}
              >
                Telegram
              </button>
              <button
                onClick={() => shareToSocial('email')}
                style={{
                  padding: '12px', borderRadius: 10,
                  background: T.sidebarItemBg, color: T.text,
                  borderWidth: 1, borderStyle: 'solid', borderColor: T.border,
                  cursor: 'pointer', fontSize: 13, fontWeight: 600,
                }}
              >
                Email
              </button>
              <button
                onClick={copyShareText}
                style={{
                  padding: '12px', borderRadius: 10,
                  background: shareSuccess ? '#10b981' : T.sidebarItemBg,
                  color: shareSuccess ? '#fff' : T.text,
                  borderWidth: 1, borderStyle: 'solid',
                  borderColor: shareSuccess ? '#10b981' : T.border,
                  cursor: 'pointer', fontSize: 13, fontWeight: 600,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                }}
              >
                {shareSuccess ? <Check size={14} /> : <Copy size={14} />}
                {shareSuccess ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
