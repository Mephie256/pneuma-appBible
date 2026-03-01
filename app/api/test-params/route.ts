import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  
  return NextResponse.json({
    url: request.url,
    searchParams: Object.fromEntries(searchParams.entries()),
    allParams: {
      bookId: searchParams.get('bookId'),
      chapter: searchParams.get('chapter'),
    },
    headers: Object.fromEntries(request.headers.entries()),
  });
}
