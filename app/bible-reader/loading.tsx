import { BookOpen } from 'lucide-react';

export default function BibleReaderLoading() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white flex items-center justify-center">
      <div className="text-center">
        <BookOpen className="w-12 h-12 text-amber-600 animate-pulse mx-auto mb-4" />
        <div className="text-xl text-gray-600">Loading Bible books...</div>
      </div>
    </div>
  );
}
