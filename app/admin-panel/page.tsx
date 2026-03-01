'use client';

import { useState, useEffect } from 'react';
import AdminNavbar from '../components/AdminNavbar';
import { Pencil, Trash2, Plus, BookOpen, ChevronDown, ChevronUp, X, Music } from 'lucide-react';
import RichTextEditor from '../components/RichTextEditor';

interface Book {
  id: number;
  book_number: number;
  name: string;
  abbreviation: string;
  testament: string;
  total_chapters: number;
}

interface BookDetails {
  id: number;
  book_number: number;
  name_english: string;
  name_luganda: string;
  abbreviation_english: string;
  abbreviation_luganda: string;
  testament: string;
  total_chapters: number;
}

interface Verse {
  id: number;
  book_number: number;
  book_name: string;
  chapter: number;
  verse_number: number;
  english_text: string;
  luganda_text: string;
}

interface Outline {
  id: number;
  book_id: number;
  chapter: number | null;
  title: string;
  content: string;
  language: string;
  order_index: number;
}

export default function AdminPanel() {
  const [books, setBooks] = useState<Book[]>([]);
  const [allBooks, setAllBooks] = useState<BookDetails[]>([]);
  const [verses, setVerses] = useState<Verse[]>([]);
  const [selectedBook, setSelectedBook] = useState('');
  const [chapter, setChapter] = useState('');
  const [verseNumber, setVerseNumber] = useState('');
  const [englishText, setEnglishText] = useState('');
  const [lugandaText, setLugandaText] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  // Book management states
  const [showAddBook, setShowAddBook] = useState(false);
  const [showBooksTable, setShowBooksTable] = useState(false);
  const [newBookNumber, setNewBookNumber] = useState('');
  const [newBookEnglish, setNewBookEnglish] = useState('');
  const [newBookLuganda, setNewBookLuganda] = useState('');
  const [newBookTestament, setNewBookTestament] = useState('Old Testament');
  const [newBookChapters, setNewBookChapters] = useState('');

  // Introduction states
  const [englishBookIntro, setEnglishBookIntro] = useState('');
  const [lugandaBookIntro, setLugandaBookIntro] = useState('');
  const [englishChapterIntro, setEnglishChapterIntro] = useState('');
  const [lugandaChapterIntro, setLugandaChapterIntro] = useState('');

  // Audio URL states
  const [bookIntroAudioUrl, setBookIntroAudioUrl] = useState('');
  const [chapterIntroAudioUrl, setChapterIntroAudioUrl] = useState('');
  const [chapterAudioUrl, setChapterAudioUrl] = useState('');
  const [chapterPrayerAudioUrl, setChapterPrayerAudioUrl] = useState('');
  const [bookPrayerAudioUrl, setBookPrayerAudioUrl] = useState('');

  // Prayer states
  const [englishChapterPrayer, setEnglishChapterPrayer] = useState('');
  const [lugandaChapterPrayer, setLugandaChapterPrayer] = useState('');
  const [englishBookPrayer, setEnglishBookPrayer] = useState('');
  const [lugandaBookPrayer, setLugandaBookPrayer] = useState('');

  // Commentary states
  const [englishCommentary, setEnglishCommentary] = useState('');
  const [lugandaCommentary, setLugandaCommentary] = useState('');

  // Password change states
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [updatingPassword, setUpdatingPassword] = useState(false);

  // Book Outline states (separate from chapter)
  const [bookOutlines, setBookOutlines] = useState<Outline[]>([]);
  const [bookOutlineTitle, setBookOutlineTitle] = useState('');
  const [bookOutlineContent, setBookOutlineContent] = useState('');
  const [bookOutlineLanguage, setBookOutlineLanguage] = useState('english');
  const [bookOutlineOrderIndex, setBookOutlineOrderIndex] = useState('0');
  const [editingBookOutlineId, setEditingBookOutlineId] = useState<number | null>(null);

  // Chapter Outline states (separate from book)
  const [chapterOutlines, setChapterOutlines] = useState<Outline[]>([]);
  const [chapterOutlineTitle, setChapterOutlineTitle] = useState('');
  const [chapterOutlineContent, setChapterOutlineContent] = useState('');
  const [chapterOutlineLanguage, setChapterOutlineLanguage] = useState('english');
  const [chapterOutlineOrderIndex, setChapterOutlineOrderIndex] = useState('0');
  const [editingChapterOutlineId, setEditingChapterOutlineId] = useState<number | null>(null);

  // Loading states
  const [savingBookIntro, setSavingBookIntro] = useState(false);
  const [savingChapterIntro, setSavingChapterIntro] = useState(false);
  const [savingVerse, setSavingVerse] = useState(false);
  const [savingChapterPrayer, setSavingChapterPrayer] = useState(false);
  const [savingBookPrayer, setSavingBookPrayer] = useState(false);
  const [savingNewBook, setSavingNewBook] = useState(false);
  const [savingBookOutline, setSavingBookOutline] = useState(false);
  const [savingChapterOutline, setSavingChapterOutline] = useState(false);
  const [savingCommentary, setSavingCommentary] = useState(false);

  useEffect(() => {
    fetchBooks();
    fetchAllBooks();
    fetchVerses();
    fetchAdminEmail();
  }, []);

  const fetchAdminEmail = async () => {
    try {
      const res = await fetch('/api/auth/session');
      if (res.ok) {
        const data = await res.json();
        if (data.admin) {
          setAdminEmail(data.admin.email);
        }
      }
    } catch (error) {
      console.error('Error fetching admin email:', error);
    }
  };

  useEffect(() => {
    if (selectedBook) {
      loadBookIntroduction();
      loadBookPrayer();
      loadBookOutlines();
    }
  }, [selectedBook, bookOutlineLanguage]);

  useEffect(() => {
    if (selectedBook && chapter) {
      loadChapterIntroduction();
      loadChapterPrayer();
      loadChapterOutlines();
    }
  }, [selectedBook, chapter, chapterOutlineLanguage]);

  useEffect(() => {
    if (selectedBook && chapter && verseNumber) {
      loadCommentary();
    }
  }, [selectedBook, chapter, verseNumber]);

  const stripHtml = (html: string): string => {
    if (!html) return '';
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
  };

  // Fetch books for the dropdown — API returns { name, book_number, id, ... }
  const fetchBooks = async () => {
    try {
      const res = await fetch('/api/bible-books');
      if (!res.ok) throw new Error(`Failed to fetch books: ${res.status}`);
      const data = await res.json();
      setBooks(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching books:', error instanceof Error ? error.message : String(error));
      setBooks([]);
    }
  };

  const fetchAllBooks = async () => {
    try {
      const res = await fetch('/api/bible-books?full=true');
      if (!res.ok) throw new Error(`Failed to fetch all books: ${res.status}`);
      const data = await res.json();
      setAllBooks(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching all books:', error instanceof Error ? error.message : String(error));
      setAllBooks([]);
    }
  };

  const fetchVerses = async () => {
    try {
      const res = await fetch('/api/bible-verses?recent=10');
      if (!res.ok) throw new Error(`Failed to fetch verses: ${res.status}`);
      const data = await res.json();
      setVerses(Array.isArray(data.verses) ? data.verses : []);
    } catch (error) {
      console.error('Error fetching verses:', error instanceof Error ? error.message : String(error));
      setVerses([]);
    }
  };

  const addNewBook = async () => {
    if (!newBookNumber || !newBookEnglish || !newBookLuganda || !newBookTestament || !newBookChapters) {
      setMessage('Please fill in all book fields');
      setTimeout(() => setMessage(''), 3000);
      return;
    }

    setSavingNewBook(true);
    try {
      const res = await fetch('/api/bible-books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookNumber: parseInt(newBookNumber),
          bookName: newBookEnglish,
          luBookName: newBookLuganda,
          testament: newBookTestament,
          chapters: parseInt(newBookChapters)
        })
      });

      if (!res.ok) throw new Error(`Failed to add book: ${res.status}`);
      const data = await res.json();
      if (data.success) {
        setMessage('✅ Book added successfully!');
        fetchBooks();
        fetchAllBooks();
        setNewBookNumber('');
        setNewBookEnglish('');
        setNewBookLuganda('');
        setNewBookTestament('Old Testament');
        setNewBookChapters('');
        setShowAddBook(false);
      } else {
        setMessage('❌ ' + (data.message || 'Failed to add book'));
      }
    } catch (error) {
      setMessage('❌ Error: ' + (error instanceof Error ? error.message : String(error)));
    }
    setSavingNewBook(false);
    setTimeout(() => setMessage(''), 3000);
  };

  const loadBookIntroduction = async () => {
    try {
      const res = await fetch(`/api/introduction?book=${selectedBook}&type=book_introduction`);
      if (!res.ok) { 
        setEnglishBookIntro(''); 
        setLugandaBookIntro(''); 
        setBookIntroAudioUrl('');
        setBookPrayerAudioUrl('');
        return; 
      }
      const data = await res.json();
      setEnglishBookIntro(data.english_introduction || '');
      setLugandaBookIntro(data.luganda_introduction || '');
      setBookIntroAudioUrl(data.audio_url || '');
      setBookPrayerAudioUrl(data.closing_prayer_audio_url || '');
    } catch (error) {
      console.error('Error loading book introduction:', error instanceof Error ? error.message : String(error));
    }
  };

  const loadChapterIntroduction = async () => {
    try {
      const res = await fetch(`/api/introduction?book=${selectedBook}&chapter=${chapter}&type=chapter_introduction`);
      if (!res.ok) { 
        setEnglishChapterIntro(''); 
        setLugandaChapterIntro(''); 
        setChapterIntroAudioUrl('');
        setChapterAudioUrl('');
        setChapterPrayerAudioUrl('');
        return; 
      }
      const data = await res.json();
      setEnglishChapterIntro(data.english_introduction || '');
      setLugandaChapterIntro(data.luganda_introduction || '');
      setChapterIntroAudioUrl(data.audio_url || '');
      setChapterAudioUrl(data.chapter_audio_url || '');
      setChapterPrayerAudioUrl(data.closing_prayer_audio_url || '');
    } catch (error) {
      console.error('Error loading chapter introduction:', error instanceof Error ? error.message : String(error));
    }
  };

  const loadBookPrayer = async () => {
    try {
      const res = await fetch(`/api/bible-content?book=${selectedBook}&type=book_prayer`);
      if (!res.ok) { setEnglishBookPrayer(''); setLugandaBookPrayer(''); return; }
      const data = await res.json();
      setEnglishBookPrayer(data.english_content || '');
      setLugandaBookPrayer(data.luganda_content || '');
    } catch (error) {
      console.error('Error loading book prayer:', error instanceof Error ? error.message : String(error));
    }
  };

  const loadChapterPrayer = async () => {
    try {
      const res = await fetch(`/api/bible-content?book=${selectedBook}&chapter=${chapter}&type=chapter_prayer`);
      if (!res.ok) { setEnglishChapterPrayer(''); setLugandaChapterPrayer(''); return; }
      const data = await res.json();
      setEnglishChapterPrayer(data.english_content || '');
      setLugandaChapterPrayer(data.luganda_content || '');
    } catch (error) {
      console.error('Error loading chapter prayer:', error instanceof Error ? error.message : String(error));
    }
  };

  const loadCommentary = async () => {
    try {
      const bookId = books.find(b => b.name === selectedBook)?.id;
      if (!bookId) return;
      
      const res = await fetch(`/api/commentaries?bookId=${bookId}&chapter=${chapter}&verseNumber=${verseNumber}`);
      if (!res.ok) { 
        setEnglishCommentary(''); 
        setLugandaCommentary(''); 
        return; 
      }
      const data = await res.json();
      // Add null check - if no commentary exists, data will be null
      if (data) {
        setEnglishCommentary(data.commentary_text || '');
        setLugandaCommentary(data.luganda_commentary_text || '');
      } else {
        setEnglishCommentary('');
        setLugandaCommentary('');
      }
    } catch (error) {
      console.error('Error loading commentary:', error instanceof Error ? error.message : String(error));
      setEnglishCommentary('');
      setLugandaCommentary('');
    }
  };

  const loadBookOutlines = async () => {
    try {
      const bookId = books.find(b => b.name === selectedBook)?.id;
      if (!bookId) return;
      const res = await fetch(`/api/outlines?book_id=${bookId}&language=${bookOutlineLanguage}`);
      if (!res.ok) { setBookOutlines([]); return; }
      const data = await res.json();
      setBookOutlines(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error loading book outlines:', error instanceof Error ? error.message : String(error));
      setBookOutlines([]);
    }
  };

  const loadChapterOutlines = async () => {
    try {
      const bookId = books.find(b => b.name === selectedBook)?.id;
      if (!bookId || !chapter) return;
      const res = await fetch(`/api/outlines?book_id=${bookId}&chapter=${chapter}&language=${chapterOutlineLanguage}`);
      if (!res.ok) { setChapterOutlines([]); return; }
      const data = await res.json();
      setChapterOutlines(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error loading chapter outlines:', error instanceof Error ? error.message : String(error));
      setChapterOutlines([]);
    }
  };

  const saveBookIntroduction = async () => {
    if (!selectedBook) { setMessage('Please select a book'); return; }
    setSavingBookIntro(true);
    try {
      const res = await fetch('/api/introduction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          book: selectedBook, 
          type: 'book_introduction', 
          english_introduction: englishBookIntro, 
          luganda_introduction: lugandaBookIntro,
          audio_url: bookIntroAudioUrl,
          closing_prayer_audio_url: bookPrayerAudioUrl
        })
      });
      if (!res.ok) throw new Error(`${res.status}`);
      const data = await res.json();
      setMessage(data.message || 'Book introduction saved!');
    } catch (error) {
      setMessage('❌ Error: ' + (error instanceof Error ? error.message : String(error)));
    }
    setSavingBookIntro(false);
    setTimeout(() => setMessage(''), 3000);
  };

  const saveChapterIntroduction = async () => {
    if (!selectedBook || !chapter) { setMessage('Please select book and chapter'); return; }
    setSavingChapterIntro(true);
    try {
      const res = await fetch('/api/introduction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          book: selectedBook, 
          chapter: parseInt(chapter), 
          type: 'chapter_introduction', 
          english_introduction: englishChapterIntro, 
          luganda_introduction: lugandaChapterIntro,
          audio_url: chapterIntroAudioUrl,
          chapter_audio_url: chapterAudioUrl,
          closing_prayer_audio_url: chapterPrayerAudioUrl
        })
      });
      if (!res.ok) throw new Error(`${res.status}`);
      const data = await res.json();
      setMessage(data.message || 'Chapter introduction saved!');
    } catch (error) {
      setMessage('❌ Error: ' + (error instanceof Error ? error.message : String(error)));
    }
    setSavingChapterIntro(false);
    setTimeout(() => setMessage(''), 3000);
  };

  const saveVerse = async () => {
    if (!selectedBook || !chapter || !verseNumber) { setMessage('Please fill in book, chapter, and verse number'); return; }
    setSavingVerse(true);
    try {
      const method = editingId ? 'PUT' : 'POST';
      const body: any = { book: selectedBook, chapter: parseInt(chapter), verse_number: parseInt(verseNumber), english_text: englishText, luganda_text: lugandaText };
      if (editingId) body.id = editingId;
      const res = await fetch('/api/bible-verses', { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (!res.ok) throw new Error(`${res.status}`);
      const data = await res.json();
      setMessage(data.message || 'Verse saved!');
      fetchVerses();
      clearVerseForm();
    } catch (error) {
      setMessage('❌ Error: ' + (error instanceof Error ? error.message : String(error)));
    }
    setSavingVerse(false);
    setTimeout(() => setMessage(''), 3000);
  };

  const saveCommentary = async () => {
    if (!selectedBook || !chapter || !verseNumber) { 
      setMessage('Please select book, chapter, and verse number'); 
      return; 
    }
    
    setSavingCommentary(true);
    try {
      const bookId = books.find(b => b.name === selectedBook)?.id;
      if (!bookId) throw new Error('Book not found');

      const res = await fetch('/api/commentaries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookId,
          chapter: parseInt(chapter),
          verseNumber: parseInt(verseNumber),
          commentaryText: englishCommentary,
          lugandaCommentaryText: lugandaCommentary
        })
      });

      if (!res.ok) throw new Error(`${res.status}`);
      const data = await res.json();
      setMessage('✅ Commentary saved successfully!');
    } catch (error) {
      setMessage('❌ Error: ' + (error instanceof Error ? error.message : String(error)));
    }
    setSavingCommentary(false);
    setTimeout(() => setMessage(''), 3000);
  };

  const saveChapterPrayer = async () => {
    if (!selectedBook || !chapter) { setMessage('Please select book and chapter'); return; }
    setSavingChapterPrayer(true);
    try {
      const res = await fetch('/api/bible-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ book: selectedBook, chapter: parseInt(chapter), type: 'chapter_prayer', english_content: englishChapterPrayer, luganda_content: lugandaChapterPrayer })
      });
      if (!res.ok) throw new Error(`${res.status}`);
      const data = await res.json();
      setMessage(data.message || 'Chapter prayer saved!');
    } catch (error) {
      setMessage('❌ Error: ' + (error instanceof Error ? error.message : String(error)));
    }
    setSavingChapterPrayer(false);
    setTimeout(() => setMessage(''), 3000);
  };

  const saveBookPrayer = async () => {
    if (!selectedBook) { setMessage('Please select a book'); return; }
    setSavingBookPrayer(true);
    try {
      const res = await fetch('/api/bible-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ book: selectedBook, type: 'book_prayer', english_content: englishBookPrayer, luganda_content: lugandaBookPrayer })
      });
      if (!res.ok) throw new Error(`${res.status}`);
      const data = await res.json();
      setMessage(data.message || 'Book closing prayer saved!');
    } catch (error) {
      setMessage('❌ Error: ' + (error instanceof Error ? error.message : String(error)));
    }
    setSavingBookPrayer(false);
    setTimeout(() => setMessage(''), 3000);
  };

  const saveBookOutline = async () => {
    if (!selectedBook || !bookOutlineTitle) { 
      setMessage('Please select a book and enter an outline title'); 
      return; 
    }

    setSavingBookOutline(true);
    try {
      const bookId = books.find(b => b.name === selectedBook)?.id;
      if (!bookId) throw new Error('Book not found');

      const method = editingBookOutlineId ? 'PUT' : 'POST';
      const body: any = {
        book_id: bookId,
        chapter: null,
        title: bookOutlineTitle,
        content: bookOutlineContent,
        language: bookOutlineLanguage,
        order_index: parseInt(bookOutlineOrderIndex) || 0
      };
      if (editingBookOutlineId) body.id = editingBookOutlineId;

      const res = await fetch('/api/outlines', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      if (!res.ok) throw new Error(`${res.status}`);
      const data = await res.json();
      setMessage('✅ Book outline saved successfully!');
      
      loadBookOutlines();
      clearBookOutlineForm();
    } catch (error) {
      setMessage('❌ Error: ' + (error instanceof Error ? error.message : String(error)));
    }
    setSavingBookOutline(false);
    setTimeout(() => setMessage(''), 3000);
  };

  const saveChapterOutline = async () => {
    if (!selectedBook || !chapter || !chapterOutlineTitle) { 
      setMessage('Please select a book, chapter, and enter an outline title'); 
      return; 
    }

    setSavingChapterOutline(true);
    try {
      const bookId = books.find(b => b.name === selectedBook)?.id;
      if (!bookId) throw new Error('Book not found');

      const method = editingChapterOutlineId ? 'PUT' : 'POST';
      const body: any = {
        book_id: bookId,
        chapter: parseInt(chapter),
        title: chapterOutlineTitle,
        content: chapterOutlineContent,
        language: chapterOutlineLanguage,
        order_index: parseInt(chapterOutlineOrderIndex) || 0
      };
      if (editingChapterOutlineId) body.id = editingChapterOutlineId;

      const res = await fetch('/api/outlines', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      if (!res.ok) throw new Error(`${res.status}`);
      const data = await res.json();
      setMessage('✅ Chapter outline saved successfully!');
      
      loadChapterOutlines();
      clearChapterOutlineForm();
    } catch (error) {
      setMessage('❌ Error: ' + (error instanceof Error ? error.message : String(error)));
    }
    setSavingChapterOutline(false);
    setTimeout(() => setMessage(''), 3000);
  };

  const editBookOutline = (outline: Outline) => {
    setBookOutlineTitle(outline.title);
    setBookOutlineContent(outline.content);
    setBookOutlineLanguage(outline.language);
    setBookOutlineOrderIndex(String(outline.order_index));
    setEditingBookOutlineId(outline.id);
    window.scrollTo({ top: document.getElementById('book-outline-section')?.offsetTop || 0, behavior: 'smooth' });
  };

  const editChapterOutline = (outline: Outline) => {
    setChapterOutlineTitle(outline.title);
    setChapterOutlineContent(outline.content);
    setChapterOutlineLanguage(outline.language);
    setChapterOutlineOrderIndex(String(outline.order_index));
    setEditingChapterOutlineId(outline.id);
    window.scrollTo({ top: document.getElementById('chapter-outline-section')?.offsetTop || 0, behavior: 'smooth' });
  };

  const deleteBookOutline = async (id: number) => {
    if (!confirm('Are you sure you want to delete this book outline?')) return;
    try {
      const res = await fetch(`/api/outlines?id=${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(`${res.status}`);
      setMessage('✅ Book outline deleted!');
      loadBookOutlines();
    } catch (error) {
      setMessage('❌ Error: ' + (error instanceof Error ? error.message : String(error)));
    }
    setTimeout(() => setMessage(''), 3000);
  };

  const deleteChapterOutline = async (id: number) => {
    if (!confirm('Are you sure you want to delete this chapter outline?')) return;
    try {
      const res = await fetch(`/api/outlines?id=${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(`${res.status}`);
      setMessage('✅ Chapter outline deleted!');
      loadChapterOutlines();
    } catch (error) {
      setMessage('❌ Error: ' + (error instanceof Error ? error.message : String(error)));
    }
    setTimeout(() => setMessage(''), 3000);
  };

  const clearBookOutlineForm = () => {
    setBookOutlineTitle('');
    setBookOutlineContent('');
    setBookOutlineOrderIndex('0');
    setEditingBookOutlineId(null);
  };

  const clearChapterOutlineForm = () => {
    setChapterOutlineTitle('');
    setChapterOutlineContent('');
    setChapterOutlineOrderIndex('0');
    setEditingChapterOutlineId(null);
  };

  const clearVerseForm = () => {
    setVerseNumber('');
    setEnglishText('');
    setLugandaText('');
    setEditingId(null);
  };

  const editVerse = (verse: Verse) => {
    setSelectedBook(verse.book_name ?? '');
    setChapter(verse.chapter != null ? String(verse.chapter) : '');
    setVerseNumber(verse.verse_number != null ? String(verse.verse_number) : '');
    setEnglishText(verse.english_text ?? '');
    setLugandaText(verse.luganda_text ?? '');
    setEditingId(verse.id);
    setMessage(`Editing ${verse.book_name ?? ''} ${verse.chapter ?? ''}:${verse.verse_number ?? ''}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteVerse = async (id: number) => {
    if (!confirm('Are you sure you want to delete this verse?')) return;
    try {
      const res = await fetch(`/api/bible-verses?id=${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(`${res.status}`);
      const data = await res.json();
      setMessage(data.message || 'Verse deleted!');
      fetchVerses();
    } catch (error) {
      setMessage('❌ Error: ' + (error instanceof Error ? error.message : String(error)));
    }
    setTimeout(() => setMessage(''), 3000);
  };

  const updatePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordMessage('❌ Please fill in all password fields');
      setTimeout(() => setPasswordMessage(''), 3000);
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordMessage('❌ New password and confirm password do not match');
      setTimeout(() => setPasswordMessage(''), 3000);
      return;
    }

    if (newPassword.length < 6) {
      setPasswordMessage('❌ New password must be at least 6 characters long');
      setTimeout(() => setPasswordMessage(''), 3000);
      return;
    }

    setUpdatingPassword(true);
    try {
      const res = await fetch('/api/auth/update-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: adminEmail,
          currentPassword,
          newPassword
        })
      });

      const data = await res.json();
      
      if (data.success) {
        setPasswordMessage('✅ Password updated successfully!');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setShowPasswordSection(false);
      } else {
        setPasswordMessage('❌ ' + (data.message || 'Failed to update password'));
      }
    } catch (error) {
      setPasswordMessage('❌ Error: ' + (error instanceof Error ? error.message : String(error)));
    }
    setUpdatingPassword(false);
    setTimeout(() => setPasswordMessage(''), 5000);
  };

  return (
    /* pt-24 accounts for the fixed navbar height (h-20 = 80px + 16px buffer) */
    <div className="min-h-screen bg-gray-50">
      <AdminNavbar />

      <div className="container mx-auto px-4 pt-24 pb-8">

        {/* ── Quick Access Menu ── */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl shadow-lg p-6 mb-8 text-white">
          <h2 className="text-2xl font-bold mb-4">Admin Dashboard</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={() => window.location.href = '/admin-panel/dashboard'}
              className="flex items-center gap-3 px-6 py-4 bg-white/20 backdrop-blur-sm rounded-lg hover:bg-white/30 transition font-medium text-left"
            >
              <span className="text-2xl">📊</span>
              <div>
                <div className="font-bold">Dashboard</div>
                <div className="text-sm text-blue-100">View stats, users & activity</div>
              </div>
            </button>
            <button
              onClick={() => window.location.href = '/admin-panel/messages'}
              className="flex items-center gap-3 px-6 py-4 bg-white/20 backdrop-blur-sm rounded-lg hover:bg-white/30 transition font-medium text-left"
            >
              <span className="text-2xl">📧</span>
              <div>
                <div className="font-bold">Messages</div>
                <div className="text-sm text-blue-100">Contact & support messages</div>
              </div>
            </button>
          </div>
        </div>

        {/* ── Admin Settings ── */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-800">⚙️ Admin Settings</h2>
            <button
              onClick={() => setShowPasswordSection(!showPasswordSection)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
            >
              {showPasswordSection ? <X size={16} /> : '🔑'}
              {showPasswordSection ? 'Cancel' : 'Change Password'}
            </button>
          </div>

          {showPasswordSection && (
            <div className="border border-blue-300 rounded-lg p-5 bg-blue-50">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Change Your Password</h3>
              
              {passwordMessage && (
                <div className={`mb-4 px-4 py-2 rounded-lg text-sm font-medium ${
                  passwordMessage.includes('Error') || passwordMessage.includes('❌')
                    ? 'bg-red-100 text-red-700'
                    : 'bg-green-100 text-green-700'
                }`}>
                  {passwordMessage}
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Admin Email</label>
                  <input
                    type="email"
                    value={adminEmail}
                    disabled
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-600"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter your current password"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password (min 6 characters)"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <button
                  onClick={updatePassword}
                  disabled={updatingPassword}
                  className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium"
                >
                  {updatingPassword ? 'Updating Password...' : 'Update Password'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ── Manage Bible Books ── */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">

          {/* Header row */}
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2 flex-1 min-w-0">
              <BookOpen className="text-green-600 shrink-0" />
              Manage Bible Books
            </h2>

            {/* View existing books toggle */}
            <button
              onClick={() => setShowBooksTable(!showBooksTable)}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
            >
              {showBooksTable ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              {showBooksTable ? 'Hide Books' : `View Books (${allBooks.length})`}
            </button>

            {/* Add New Book — always visible green button */}
            <button
              onClick={() => setShowAddBook(!showAddBook)}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium shadow-sm"
            >
              {showAddBook ? <X size={16} /> : <Plus size={16} />}
              {showAddBook ? 'Cancel' : 'Add New Book'}
            </button>
          </div>

          {/* Add Book Form */}
          {showAddBook && (
            <div className="border border-green-300 rounded-lg p-5 bg-green-50 mb-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Add New Bible Book</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Book Number</label>
                  <input type="number" value={newBookNumber} onChange={(e) => setNewBookNumber(e.target.value)}
                    placeholder="e.g., 67" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Testament</label>
                  <select value={newBookTestament} onChange={(e) => setNewBookTestament(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent">
                    <option value="Old Testament">Old Testament</option>
                    <option value="New Testament">New Testament</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">English Name</label>
                  <input type="text" value={newBookEnglish} onChange={(e) => setNewBookEnglish(e.target.value)}
                    placeholder="e.g., Genesis" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Luganda Name</label>
                  <input type="text" value={newBookLuganda} onChange={(e) => setNewBookLuganda(e.target.value)}
                    placeholder="e.g., Olubereberye" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Total Chapters</label>
                  <input type="number" value={newBookChapters} onChange={(e) => setNewBookChapters(e.target.value)}
                    placeholder="e.g., 50" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent" />
                </div>
              </div>
              <button onClick={addNewBook} disabled={savingNewBook}
                className="mt-4 w-full bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium">
                {savingNewBook ? 'Adding Book...' : 'Add Book to Database'}
              </button>
            </div>
          )}

          {/* Collapsible Books Table */}
          {showBooksTable && (
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <div className="overflow-auto max-h-72">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-gray-100 z-10">
                    <tr>
                      <th className="px-3 py-2 text-left font-semibold text-gray-600">#</th>
                      <th className="px-3 py-2 text-left font-semibold text-gray-600">English Name</th>
                      <th className="px-3 py-2 text-left font-semibold text-gray-600">Luganda Name</th>
                      <th className="px-3 py-2 text-left font-semibold text-gray-600">Testament</th>
                      <th className="px-3 py-2 text-left font-semibold text-gray-600">Chapters</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allBooks.map((book) => (
                      <tr key={book.id} className="border-t border-gray-100 hover:bg-gray-50">
                        <td className="px-3 py-2 text-gray-500">{book.book_number}</td>
                        <td className="px-3 py-2 font-medium text-gray-800">{book.name_english}</td>
                        <td className="px-3 py-2 text-gray-700">{book.name_luganda}</td>
                        <td className="px-3 py-2">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                            book.testament === 'Old Testament'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}>
                            {book.testament === 'Old Testament' ? 'OT' : 'NT'}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-gray-600">{book.total_chapters}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-3 py-2 bg-gray-50 border-t border-gray-200 text-xs text-gray-500">
                {allBooks.length} books total
              </div>
            </div>
          )}
        </div>

        {/* ── Bible Content ── */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <h2 className="text-2xl font-bold text-gray-800">📖 Bible Content</h2>
            {message && (
              <div className={`px-4 py-2 rounded-lg text-sm font-medium ${
                message.includes('Error') || message.includes('failed') || message.includes('❌')
                  ? 'bg-red-100 text-red-700'
                  : 'bg-green-100 text-green-700'
              }`}>
                {message}
              </div>
            )}
          </div>

          <div className="mb-8 space-y-6">
            <h3 className="text-xl font-semibold text-gray-700 border-b pb-2">
              {editingId ? 'Edit Verse' : 'Add New Content'}
            </h3>

            {/* Book / Chapter / Verse selectors */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Book</label>
                <select
                  value={selectedBook}
                  onChange={(e) => setSelectedBook(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Choose a book...</option>
                  {/* books[].name comes from the API (name_english aliased as name) */}
                  {books.map(book => (
                    <option key={book.id ?? book.book_number} value={book.name}>
                      {book.book_number}. {book.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Chapter</label>
                <input type="number" value={chapter} onChange={(e) => setChapter(e.target.value)}
                  placeholder="1" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Verse No.</label>
                <input type="number" value={verseNumber} onChange={(e) => setVerseNumber(e.target.value)}
                  placeholder="1" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
              </div>
            </div>

            {/* Book Introduction */}
            <div className="border border-amber-300 rounded-lg p-4 bg-amber-50">
              <h4 className="text-lg font-semibold text-amber-900 mb-4 flex items-center gap-2">
                <Music size={20} />
                📖 Book Introduction
              </h4>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">English Introduction</label>
                  <RichTextEditor value={englishBookIntro} onChange={setEnglishBookIntro} placeholder="Introduction to the book..." defaultColor="blue" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Luganda Introduction</label>
                  <RichTextEditor value={lugandaBookIntro} onChange={setLugandaBookIntro} placeholder="Ebikwata ku kitabo..." defaultColor="blue" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Book Introduction Audio URL</label>
                  <input 
                    type="url" 
                    value={bookIntroAudioUrl} 
                    onChange={(e) => setBookIntroAudioUrl(e.target.value)}
                    placeholder="https://example.com/audio/genesis-intro.mp3" 
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Book Closing Prayer Audio URL</label>
                  <input 
                    type="url" 
                    value={bookPrayerAudioUrl} 
                    onChange={(e) => setBookPrayerAudioUrl(e.target.value)}
                    placeholder="https://example.com/audio/genesis-closing-prayer.mp3" 
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent" 
                  />
                </div>
                <button onClick={saveBookIntroduction} disabled={!selectedBook || savingBookIntro}
                  className="w-full bg-amber-600 text-white py-2 px-4 rounded-lg hover:bg-amber-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors">
                  {savingBookIntro ? 'Saving...' : 'Save Book Introduction'}
                </button>
              </div>
            </div>

            {/* Book Outline Section */}
            <div id="book-outline-section" className="border border-teal-300 rounded-lg p-4 bg-teal-50">
              <h4 className="text-lg font-semibold text-teal-900 mb-4">📋 Book Outline</h4>
              
              {/* Language selector */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Language</label>
                <select
                  value={bookOutlineLanguage}
                  onChange={(e) => {
                    setBookOutlineLanguage(e.target.value);
                    if (selectedBook) loadBookOutlines();
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                >
                  <option value="english">English</option>
                  <option value="luganda">Luganda</option>
                </select>
              </div>

              {/* Outline form */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Outline Title</label>
                  <input
                    type="text"
                    value={bookOutlineTitle}
                    onChange={(e) => setBookOutlineTitle(e.target.value)}
                    placeholder="e.g., I. The Creation Story"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Outline Content (Optional)</label>
                  <textarea
                    value={bookOutlineContent}
                    onChange={(e) => setBookOutlineContent(e.target.value)}
                    placeholder="Additional details about this outline section..."
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Order Index</label>
                  <input
                    type="number"
                    value={bookOutlineOrderIndex}
                    onChange={(e) => setBookOutlineOrderIndex(e.target.value)}
                    placeholder="0"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={saveBookOutline}
                    disabled={!selectedBook || savingBookOutline}
                    className="flex-1 bg-teal-600 text-white py-2 px-4 rounded-lg hover:bg-teal-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                  >
                    {savingBookOutline ? 'Saving...' : editingBookOutlineId ? 'Update Book Outline' : 'Add Book Outline'}
                  </button>
                  {editingBookOutlineId && (
                    <button
                      onClick={clearBookOutlineForm}
                      className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>

              {/* Existing book outlines */}
              {bookOutlines.length > 0 && (
                <div className="mt-4 border-t border-teal-200 pt-4">
                  <h5 className="text-sm font-semibold text-teal-900 mb-2">Existing Book Outlines:</h5>
                  <div className="space-y-2">
                    {bookOutlines.map((outline) => (
                      <div key={outline.id} className="flex items-start justify-between bg-white p-3 rounded-lg border border-teal-200">
                        <div className="flex-1">
                          <div className="font-medium text-gray-800">{outline.title}</div>
                          {outline.content && (
                            <div className="text-sm text-gray-600 mt-1">{outline.content}</div>
                          )}
                          <div className="text-xs text-gray-500 mt-1">Order: {outline.order_index}</div>
                        </div>
                        <div className="flex gap-2 ml-2">
                          <button
                            onClick={() => editBookOutline(outline)}
                            className="px-2 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => deleteBookOutline(outline.id)}
                            className="px-2 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Chapter Introduction */}
            <div className="border border-blue-300 rounded-lg p-4 bg-blue-50">
              <h4 className="text-lg font-semibold text-blue-900 mb-4 flex items-center gap-2">
                <Music size={20} />
                📑 Chapter Introduction
              </h4>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">English Introduction</label>
                  <RichTextEditor value={englishChapterIntro} onChange={setEnglishChapterIntro} placeholder="Introduction to this chapter..." defaultColor="blue" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Luganda Introduction</label>
                  <RichTextEditor value={lugandaChapterIntro} onChange={setLugandaChapterIntro} placeholder="Ebikwata ku essuula..." defaultColor="blue" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Chapter Introduction Audio URL</label>
                  <input 
                    type="url" 
                    value={chapterIntroAudioUrl} 
                    onChange={(e) => setChapterIntroAudioUrl(e.target.value)}
                    placeholder="https://example.com/audio/genesis-1-intro.mp3" 
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Full Chapter Audio URL</label>
                  <input 
                    type="url" 
                    value={chapterAudioUrl} 
                    onChange={(e) => setChapterAudioUrl(e.target.value)}
                    placeholder="https://example.com/audio/genesis-1-full.mp3" 
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Chapter Closing Prayer Audio URL</label>
                  <input 
                    type="url" 
                    value={chapterPrayerAudioUrl} 
                    onChange={(e) => setChapterPrayerAudioUrl(e.target.value)}
                    placeholder="https://example.com/audio/genesis-1-prayer.mp3" 
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
                  />
                </div>
                <button onClick={saveChapterIntroduction} disabled={!selectedBook || !chapter || savingChapterIntro}
                  className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors">
                  {savingChapterIntro ? 'Saving...' : 'Save Chapter Introduction & Audio'}
                </button>
              </div>
            </div>

            {/* Chapter Outline Section */}
            <div id="chapter-outline-section" className="border border-cyan-300 rounded-lg p-4 bg-cyan-50">
              <h4 className="text-lg font-semibold text-cyan-900 mb-4">📋 Chapter Outline</h4>
              
              {/* Language selector */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Language</label>
                <select
                  value={chapterOutlineLanguage}
                  onChange={(e) => {
                    setChapterOutlineLanguage(e.target.value);
                    if (selectedBook && chapter) loadChapterOutlines();
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                >
                  <option value="english">English</option>
                  <option value="luganda">Luganda</option>
                </select>
              </div>

              {/* Outline form (separate from book outline) */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Outline Title</label>
                  <input
                    type="text"
                    value={chapterOutlineTitle}
                    onChange={(e) => setChapterOutlineTitle(e.target.value)}
                    placeholder="e.g., I. The Six Days"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Outline Content (Optional)</label>
                  <textarea
                    value={chapterOutlineContent}
                    onChange={(e) => setChapterOutlineContent(e.target.value)}
                    placeholder="Additional details about this outline section..."
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Order Index</label>
                  <input
                    type="number"
                    value={chapterOutlineOrderIndex}
                    onChange={(e) => setChapterOutlineOrderIndex(e.target.value)}
                    placeholder="0"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={saveChapterOutline}
                    disabled={!selectedBook || !chapter || savingChapterOutline}
                    className="flex-1 bg-cyan-600 text-white py-2 px-4 rounded-lg hover:bg-cyan-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                  >
                    {savingChapterOutline ? 'Saving...' : editingChapterOutlineId ? 'Update Chapter Outline' : 'Add Chapter Outline'}
                  </button>
                  {editingChapterOutlineId && (
                    <button
                      onClick={clearChapterOutlineForm}
                      className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>

              {/* Existing chapter outlines */}
              {chapterOutlines.length > 0 && (
                <div className="mt-4 border-t border-cyan-200 pt-4">
                  <h5 className="text-sm font-semibold text-cyan-900 mb-2">Existing Chapter Outlines:</h5>
                  <div className="space-y-2">
                    {chapterOutlines.map((outline) => (
                      <div key={outline.id} className="flex items-start justify-between bg-white p-3 rounded-lg border border-cyan-200">
                        <div className="flex-1">
                          <div className="font-medium text-gray-800">{outline.title}</div>
                          {outline.content && (
                            <div className="text-sm text-gray-600 mt-1">{outline.content}</div>
                          )}
                          <div className="text-xs text-gray-500 mt-1">Order: {outline.order_index}</div>
                        </div>
                        <div className="flex gap-2 ml-2">
                          <button
                            onClick={() => editChapterOutline(outline)}
                            className="px-2 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => deleteChapterOutline(outline.id)}
                            className="px-2 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Verse Text */}
            <div className="border border-gray-300 rounded-lg p-4 bg-gray-50">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">📝 English Text (KJV) &amp; Luganda Text</h4>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">English Text (KJV)</label>
                  <RichTextEditor value={englishText} onChange={setEnglishText} placeholder="Enter verse text in English..." defaultColor="red" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Luganda Text</label>
                  <RichTextEditor value={lugandaText} onChange={setLugandaText} placeholder="Enter verse text in Luganda..." defaultColor="red" />
                </div>
                <button onClick={saveVerse} disabled={!selectedBook || !chapter || !verseNumber || savingVerse}
                  className="w-full bg-gray-800 text-white py-2 px-4 rounded-lg hover:bg-gray-900 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors">
                  {savingVerse ? 'Saving...' : editingId ? 'Update Verse' : 'Save Verse'}
                </button>
              </div>
            </div>

            {/* Commentary Section */}
            <div className="border border-indigo-300 rounded-lg p-4 bg-indigo-50">
              <h4 className="text-lg font-semibold text-indigo-900 mb-4">💬 Verse Commentary</h4>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">English Commentary</label>
                  <RichTextEditor 
                    value={englishCommentary} 
                    onChange={setEnglishCommentary} 
                    placeholder="Enter commentary for this verse in English..." 
                    defaultColor="blue" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Luganda Commentary</label>
                  <RichTextEditor 
                    value={lugandaCommentary} 
                    onChange={setLugandaCommentary} 
                    placeholder="Wandiika ebinnyonnyola ku lunyiriri luno mu Luganda..." 
                    defaultColor="blue" 
                  />
                </div>
                <button 
                  onClick={saveCommentary} 
                  disabled={!selectedBook || !chapter || !verseNumber || savingCommentary}
                  className="w-full bg-indigo-600 text-white py-2 px-4 rounded-lg hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                  {savingCommentary ? 'Saving...' : 'Save Commentary'}
                </button>
              </div>
            </div>

            {/* Chapter Concluding Prayer */}
            <div className="border border-purple-300 rounded-lg p-4 bg-purple-50">
              <h4 className="text-lg font-semibold text-purple-900 mb-4">🙏 Chapter Concluding Prayer</h4>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">English Prayer</label>
                  <RichTextEditor value={englishChapterPrayer} onChange={setEnglishChapterPrayer} placeholder="Concluding prayer for this chapter..." defaultColor="black" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Luganda Prayer</label>
                  <RichTextEditor value={lugandaChapterPrayer} onChange={setLugandaChapterPrayer} placeholder="Okusaba okw'okumaliriza essuula..." defaultColor="black" />
                </div>
                <button onClick={saveChapterPrayer} disabled={!selectedBook || !chapter || savingChapterPrayer}
                  className="w-full bg-purple-600 text-white py-2 px-4 rounded-lg hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors">
                  {savingChapterPrayer ? 'Saving...' : 'Save Chapter Prayer'}
                </button>
              </div>
            </div>

            {/* Book Closing Prayer */}
            <div className="border border-pink-300 rounded-lg p-4 bg-pink-50">
              <h4 className="text-lg font-semibold text-pink-900 mb-4">💝 Book Closing Prayer</h4>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">English Prayer</label>
                  <RichTextEditor value={englishBookPrayer} onChange={setEnglishBookPrayer} placeholder="Closing prayer for the entire book..." defaultColor="black" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Luganda Prayer</label>
                  <RichTextEditor value={lugandaBookPrayer} onChange={setLugandaBookPrayer} placeholder="Okusaba okw'okumaliriza ekitabo..." defaultColor="black" />
                </div>
                <button onClick={saveBookPrayer} disabled={!selectedBook || savingBookPrayer}
                  className="w-full bg-pink-600 text-white py-2 px-4 rounded-lg hover:bg-pink-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors">
                  {savingBookPrayer ? 'Saving...' : 'Save Book Closing Prayer'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ── Recent Updates ── */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-semibold text-gray-700 mb-4">Recent Updates</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-100 border-b">
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">REFERENCE</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">ENGLISH PREVIEW</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">LUGANDA PREVIEW</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {Array.isArray(verses) && verses.length > 0 ? (
                  verses.slice(0, 10).map((verse) => {
                    const englishPreview = stripHtml(verse.english_text ?? '').substring(0, 50);
                    const lugandaPreview = stripHtml(verse.luganda_text ?? '').substring(0, 50);
                    return (
                      <tr key={verse.id} className="border-b hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm font-medium">
                          {verse.book_name ?? ''} {verse.chapter ?? ''}{verse.verse_number != null ? `:${verse.verse_number}` : ''}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">{englishPreview}...</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{lugandaPreview}...</td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            <button onClick={() => editVerse(verse)}
                              className="flex items-center gap-1 px-3 py-1.5 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors text-sm">
                              <Pencil size={14} /> Edit
                            </button>
                            <button onClick={() => deleteVerse(verse.id)}
                              className="flex items-center gap-1 px-3 py-1.5 bg-red-500 text-white rounded hover:bg-red-600 transition-colors text-sm">
                              <Trash2 size={14} /> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                      No verses added yet. Add your first verse above.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
