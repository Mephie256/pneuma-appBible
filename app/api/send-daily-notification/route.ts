import { NextResponse } from 'next/server';
import { neon } from '@neondatabase/serverless';

export const dynamic = 'force-dynamic';

// This endpoint can be called by a cron job to send daily notifications
export async function POST() {
  try {
    const sql = neon(process.env.DATABASE_URL!);
    
    // Get today's verse
    const today = new Date();
    const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000);
    
    const countResult = await sql`
      SELECT COUNT(*) as total FROM bible_verses
    `;
    const totalVerses = parseInt(countResult[0].total);
    const verseIndex = dayOfYear % totalVerses;
    
    const verses = await sql`
      SELECT 
        v.text_english,
        v.chapter,
        v.verse,
        b.name_english
      FROM bible_verses v
      JOIN bible_books b ON v.book_id = b.id
      ORDER BY v.id
      LIMIT 1 OFFSET ${verseIndex}
    `;
    
    if (verses.length === 0) {
      return NextResponse.json({ error: 'No verses found' }, { status: 404 });
    }

    const verse = verses[0];
    
    // Return the notification payload
    return NextResponse.json({
      title: 'Daily Verse from Pray Read Bible',
      body: `"${verse.text_english}" - ${verse.name_english} ${verse.chapter}:${verse.verse}`,
      icon: '/logo.png',
      badge: '/logo.png'
    });
  } catch (error) {
    console.error('Error preparing notification:', error);
    return NextResponse.json(
      { error: 'Failed to prepare notification' },
      { status: 500 }
    );
  }
}
