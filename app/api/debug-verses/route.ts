import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  
  // Get all parameters
  const bookId = searchParams.get('bookId');
  const chapter = searchParams.get('chapter');
  
  // Log full URL
  const fullUrl = request.url;
  
  return NextResponse.json({
    debug: true,
    timestamp: new Date().toISOString(),
    fullUrl,
    searchParams: Object.fromEntries(searchParams.entries()),
    bookId,
    chapter,
    bookIdType: typeof bookId,
    chapterType: typeof chapter,
    bookIdNull: bookId === null,
    chapterNull: chapter === null,
    parsedBookId: bookId ? parseInt(bookId) : null,
    parsedChapter: chapter ? parseInt(chapter) : null
  });
}
