'use client';

import { X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface Commentary {
  id: number;
  book_id: number;
  chapter: number;
  verse_number: number;
  english_commentary: string | null;
  luganda_commentary: string | null;
  created_at: string;
  updated_at: string;
}

interface CommentaryPopupProps {
  bookId: number;
  chapter: number;
  verseNumber: number;
  isOpen: boolean;
  onClose: () => void;
  language?: 'english' | 'luganda' | 'bilingual';
}

export default function CommentaryPopup({ 
  bookId, 
  chapter, 
  verseNumber, 
  isOpen, 
  onClose,
  language: initialLanguage = 'english'
}: CommentaryPopupProps) {
  const [commentary, setCommentary] = useState<Commentary | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState<'english' | 'luganda'>(initialLanguage === 'luganda' ? 'luganda' : 'english');

  useEffect(() => {
    if (isOpen) {
      fetchCommentary();
    }
  }, [isOpen, bookId, chapter, verseNumber]);

  const fetchCommentary = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `/api/commentaries?bookId=${bookId}&chapter=${chapter}&verseNumber=${verseNumber}`
      );
      
      if (response.ok) {
        const data = await response.json();
        console.log('Fetched commentary:', data);
        setCommentary(data);
      }
    } catch (error) {
      console.error('Error fetching commentary:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const hasEnglishCommentary = commentary?.english_commentary && commentary.english_commentary.trim() !== '';
  const hasLugandaCommentary = commentary?.luganda_commentary && commentary.luganda_commentary.trim() !== '';

  return (
    <div 
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div 
        className="bg-blue-50/30 backdrop-blur-xl border border-blue-200/30 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden"
        style={{
          backgroundColor: 'rgba(219, 234, 254, 0.3)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-5 border-b border-blue-200/30 bg-blue-100/20">
          <h3 className="text-xl font-semibold text-blue-900">
            Commentary: Verse {verseNumber}
          </h3>
          <button
            onClick={onClose}
            className="text-blue-700 hover:text-blue-900 hover:bg-blue-200/30 p-1.5 rounded-lg transition-all"
          >
            <X size={24} />
          </button>
        </div>

        {/* Language Toggle */}
        <div className="flex gap-2 p-4 bg-blue-100/10 border-b border-blue-200/20">
          <button
            onClick={() => setSelectedLanguage('english')}
            className={`flex-1 py-2.5 px-4 rounded-lg font-medium transition-all ${
              selectedLanguage === 'english'
                ? 'bg-blue-500 text-white shadow-md'
                : 'bg-white/20 text-blue-700 hover:bg-white/30'
            }`}
          >
            English
          </button>
          <button
            onClick={() => setSelectedLanguage('luganda')}
            className={`flex-1 py-2.5 px-4 rounded-lg font-medium transition-all ${
              selectedLanguage === 'luganda'
                ? 'bg-blue-500 text-white shadow-md'
                : 'bg-white/20 text-blue-700 hover:bg-white/30'
            }`}
          >
            Luganda
          </button>
        </div>
        
        <div className="p-6 overflow-y-auto max-h-[calc(80vh-180px)] custom-scrollbar">
          {loading ? (
            <div className="text-center py-8 text-blue-800 text-lg">Loading commentary...</div>
          ) : (
            <div className="space-y-4">
              {selectedLanguage === 'english' && hasEnglishCommentary && (
                <div className="bg-white/20 backdrop-blur-sm rounded-lg p-5 border border-blue-200/20">
                  <div 
                    className="text-gray-800 leading-relaxed prose prose-base max-w-none"
                    style={{ fontSize: '17px', lineHeight: '1.7' }}
                    dangerouslySetInnerHTML={{ __html: commentary.english_commentary || '' }}
                  />
                </div>
              )}
              
              {selectedLanguage === 'luganda' && hasLugandaCommentary && (
                <div className="bg-white/20 backdrop-blur-sm rounded-lg p-5 border border-blue-200/20">
                  <div 
                    className="text-gray-800 leading-relaxed prose prose-base max-w-none"
                    style={{ fontSize: '17px', lineHeight: '1.7' }}
                    dangerouslySetInnerHTML={{ __html: commentary.luganda_commentary || '' }}
                  />
                </div>
              )}

              {selectedLanguage === 'english' && !hasEnglishCommentary && (
                <div className="text-center py-8 text-blue-700 bg-white/20 rounded-lg text-base">
                  No English commentary available for this verse.
                </div>
              )}

              {selectedLanguage === 'luganda' && !hasLugandaCommentary && (
                <div className="text-center py-8 text-blue-700 bg-white/20 rounded-lg text-base">
                  Tewali nnyonnyola ya Luganda ku kibuuzo kino.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      
      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(191, 219, 254, 0.2);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(59, 130, 246, 0.5);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(59, 130, 246, 0.7);
        }
      `}</style>
    </div>
  );
}
