import { NextRequest, NextResponse } from 'next/server';
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL!);

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;

    const bookId = searchParams.get('bookId');
    const chapter = searchParams.get('chapter');
    const recent = searchParams.get('recent');

    // Get recent verses
    if (recent) {
      const limit = parseInt(recent);
      const verses = await sql`
        SELECT 
          v.id,
          v.book_id,
          v.chapter,
          v.verse        AS verse_number,
          v.text_english AS english_text,
          v.text_luganda AS luganda_text,
          v.created_at,
          COALESCE(b.name_english, '') AS book_name
        FROM bible_verses v
        LEFT JOIN bible_books b ON v.book_id = b.id
        ORDER BY v.created_at DESC
        LIMIT ${limit}
      `;
      return NextResponse.json({ success: true, verses });
    }

    // Get verses by book and chapter
    if (bookId && chapter) {
      const bookIdInt = parseInt(bookId);
      const chapterInt = parseInt(chapter);

      if (isNaN(bookIdInt) || isNaN(chapterInt)) {
        return NextResponse.json(
          { success: false, message: `Invalid parameters: bookId="${bookId}", chapter="${chapter}"` },
          { status: 400 }
        );
      }

      console.log(`📖 Fetching verses for bookId=${bookIdInt}, chapter=${chapterInt}`);

      const verses = await sql`
        SELECT 
          id,
          book_id,
          chapter,
          verse as verse_number,
          text_english as en_text,
          text_luganda as lu_text,
          created_at
        FROM bible_verses 
        WHERE book_id = ${bookIdInt} AND chapter = ${chapterInt} 
        ORDER BY verse ASC
      `;

      console.log(`📊 Found ${verses.length} verses:`, verses);

      return NextResponse.json({ success: true, verses: verses || [] });
    }

    return NextResponse.json(
      { success: false, message: `Missing required parameters. Received: bookId="${bookId}", chapter="${chapter}"` },
      { status: 400 }
    );
  } catch (error) {
    console.error('Error fetching verses:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch verses', error: String(error) },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { book, chapter, verse_number, english_text, luganda_text, id } = body;

    if (!book || !chapter || !verse_number) {
      return NextResponse.json(
        { success: false, message: 'Book, chapter, and verse number are required' },
        { status: 400 }
      );
    }

    // Get book_id from book name
    const bookResult = await sql`
      SELECT id FROM bible_books WHERE name_english = ${book}
    `;

    if (bookResult.length === 0) {
      return NextResponse.json(
        { success: false, message: `Book "${book}" not found` },
        { status: 404 }
      );
    }

    const bookId = bookResult[0].id;

    // Check if verse already exists
    const existing = await sql`
      SELECT id FROM bible_verses 
      WHERE book_id = ${bookId} AND chapter = ${chapter} AND verse = ${verse_number}
    `;

    if (existing.length > 0) {
      // Update existing verse
      await sql`
        UPDATE bible_verses 
        SET text_english = ${english_text}, text_luganda = ${luganda_text}, created_at = NOW()
        WHERE book_id = ${bookId} AND chapter = ${chapter} AND verse = ${verse_number}
      `;
      return NextResponse.json({ success: true, message: 'Verse updated successfully' });
    } else {
      // Insert new verse
      await sql`
        INSERT INTO bible_verses (book_id, chapter, verse, text_english, text_luganda)
        VALUES (${bookId}, ${chapter}, ${verse_number}, ${english_text}, ${luganda_text})
      `;
      return NextResponse.json({ success: true, message: 'Verse saved successfully' });
    }
  } catch (error) {
    console.error('Error saving verse:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to save verse', error: String(error) },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, book, chapter, verse_number, english_text, luganda_text } = body;

    if (!id || !book || !chapter || !verse_number) {
      return NextResponse.json(
        { success: false, message: 'ID, book, chapter, and verse number are required' },
        { status: 400 }
      );
    }

    // Get book_id from book name
    const bookResult = await sql`
      SELECT id FROM bible_books WHERE name_english = ${book}
    `;

    if (bookResult.length === 0) {
      return NextResponse.json(
        { success: false, message: `Book "${book}" not found` },
        { status: 404 }
      );
    }

    const bookId = bookResult[0].id;

    // Update the verse
    await sql`
      UPDATE bible_verses 
      SET book_id = ${bookId}, chapter = ${chapter}, verse = ${verse_number}, 
          text_english = ${english_text}, text_luganda = ${luganda_text}, created_at = NOW()
      WHERE id = ${id}
    `;

    return NextResponse.json({ success: true, message: 'Verse updated successfully' });
  } catch (error) {
    console.error('Error updating verse:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to update verse', error: String(error) },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'Verse ID is required' },
        { status: 400 }
      );
    }

    await sql`DELETE FROM bible_verses WHERE id = ${parseInt(id)}`;

    return NextResponse.json({ success: true, message: 'Verse deleted successfully' });
  } catch (error) {
    console.error('Error deleting verse:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to delete verse' },
      { status: 400 }
    );
  }
}
