import { NextResponse } from 'next/server';
import { neon } from '@neondatabase/serverless';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const sql = neon(process.env.DATABASE_URL!);
    
    // Get a deterministic verse based on today's date (same verse all day)
    const today = new Date();
    const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000);
    
    // Get total verse count
    const countResult = await sql`
      SELECT COUNT(*) as total FROM bible_verses
    `;
    const totalVerses = parseInt(countResult[0].total);
    
    // Use day of year to select a verse (wraps around after 365 days)
    const verseIndex = dayOfYear % totalVerses;
    
    // Get the verse
    const verses = await sql`
      SELECT 
        v.id,
        v.book_id,
        v.chapter,
        v.verse,
        v.text_english,
        v.text_luganda,
        b.name_english,
        b.name_luganda
      FROM bible_verses v
      JOIN bible_books b ON v.book_id = b.id
      ORDER BY v.id
      LIMIT 1 OFFSET ${verseIndex}
    `;
    
    if (verses.length === 0) {
      return NextResponse.json({ error: 'No verses found' }, { status: 404 });
    }
    
    return NextResponse.json(verses[0]);
  } catch (error) {
    console.error('Error fetching verse of the day:', error);
    return NextResponse.json(
      { error: 'Failed to fetch verse of the day' },
      { status: 500 }
    );
  }
}
