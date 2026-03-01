import { create } from 'zustand';

interface BibleStore {
  selectedBook: string | null;
  selectedChapter: number | null;
  setSelectedBook: (book: string) => void;
  setSelectedChapter: (chapter: number) => void;
  fontSize: number;
  setFontSize: (size: number) => void;
  fontFamily: string;
  setFontFamily: (family: string) => void;
}

interface TranslationStore {
  selectedTranslation: 'english' | 'luganda' | 'both';
  setSelectedTranslation: (translation: 'english' | 'luganda' | 'both') => void;
}

export const useBibleStore = create<BibleStore>((set) => ({
  selectedBook: null,
  selectedChapter: null,
  setSelectedBook: (book) => set({ selectedBook: book }),
  setSelectedChapter: (chapter) => set({ selectedChapter: chapter }),
  fontSize: 16,
  setFontSize: (size) => set({ fontSize: size }),
  fontFamily: 'serif',
  setFontFamily: (family) => set({ fontFamily: family }),
}));

export const useTranslationStore = create<TranslationStore>((set) => ({
  selectedTranslation: 'both',
  setSelectedTranslation: (translation) => set({ selectedTranslation: translation }),
}));
