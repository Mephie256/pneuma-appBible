import { NextRequest, NextResponse } from 'next/server';
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL!);

// GET - Fetch highlights
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const bookId = searchParams.get('bookId');
    const chapter = searchParams.get('chapter');
    const type = searchParams.get('type');

    if (type === 'text' && bookId && chapter) {
      // Fetch text highlights for a specific chapter
      const highlights = await sql`
        SELECT * FROM text_highlights 
        WHERE book_id = ${parseInt(bookId)}
        AND chapter = ${parseInt(chapter)}
        ORDER BY verse_number ASC, start_offset ASC
      `;
      return NextResponse.json({ success: true, highlights });
    }

    // Fetch all highlights for backward compatibility
    const highlights = await sql`
      SELECT * FROM text_highlights
      ORDER BY created_at DESC
    `;

    return NextResponse.json({ success: true, highlights });
  } catch (error) {
    console.error('Error fetching highlights:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch highlights' },
      { status: 500 }
    );
  }
}

// POST - Save a highlight
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { bookId, chapter, verseNumber, startOffset, endOffset, highlightColor, textContent, type } = body;

    if (!bookId || !chapter || !verseNumber || startOffset === undefined || endOffset === undefined) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Insert highlight
    const inserted = await sql`
      INSERT INTO text_highlights (
        book_id, 
        chapter, 
        verse_number, 
        start_offset, 
        end_offset, 
        highlight_color, 
        text_content,
        created_at,
        updated_at
      )
      VALUES (
        ${parseInt(bookId)}, 
        ${parseInt(chapter)}, 
        ${parseInt(verseNumber)}, 
        ${parseInt(startOffset)}, 
        ${parseInt(endOffset)}, 
        ${highlightColor || 'yellow'}, 
        ${textContent || ''},
        NOW(),
        NOW()
      )
      RETURNING *
    `;

    return NextResponse.json({ success: true, highlight: inserted[0] });
  } catch (error) {
    console.error('Error saving highlight:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to save highlight' },
      { status: 500 }
    );
  }
}

// DELETE - Remove a highlight
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const highlightId = searchParams.get('highlightId');
    const type = searchParams.get('type');

    if (!highlightId) {
      return NextResponse.json(
        { success: false, error: 'Missing highlightId' },
        { status: 400 }
      );
    }

    if (type === 'text') {
      await sql`
        DELETE FROM text_highlights 
        WHERE id = ${parseInt(highlightId)}
      `;
      return NextResponse.json({ success: true, message: 'Highlight removed' });
    }

    return NextResponse.json(
      { success: false, error: 'Invalid type' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Error deleting highlight:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete highlight' },
      { status: 500 }
    );
  }
}
