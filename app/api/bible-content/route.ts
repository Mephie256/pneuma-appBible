import { NextRequest, NextResponse } from 'next/server';
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL!);

export const dynamic = 'force-dynamic';
export const runtime = 'edge';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const book = searchParams.get('book');
    const chapter = searchParams.get('chapter');
    const type = searchParams.get('type'); // 'book_prayer' or 'chapter_prayer'

    if (type === 'book_prayer' && book) {
      // Get book prayer
      const result = await sql`
        SELECT bp.en_prayer as english_content, bp.lu_prayer as luganda_content 
        FROM book_prayers bp 
        JOIN bible_books bb ON bp.book_id = bb.id 
        WHERE bb.name_english = ${book}
        ORDER BY bp.id DESC LIMIT 1
      `;
      
      return NextResponse.json(result[0] || {});
    } else if (type === 'chapter_prayer' && book && chapter) {
      // Get chapter prayer
      const chapterNum = parseInt(chapter);
      const result = await sql`
        SELECT cp.en_prayer as english_content, cp.lu_prayer as luganda_content 
        FROM chapter_prayers cp 
        JOIN bible_books bb ON cp.book_id = bb.id 
        WHERE bb.name_english = ${book} AND cp.chapter = ${chapterNum}
        ORDER BY cp.id DESC LIMIT 1
      `;
      
      return NextResponse.json(result[0] || {});
    } else {
      return NextResponse.json({ error: 'Invalid parameters' }, { status: 400 });
    }
  } catch (error) {
    console.error('[bible-content GET] Error:', error);
    return NextResponse.json({ error: 'Failed to fetch content' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { book, chapter, type, english_content, luganda_content } = body;

    if (!book || !type) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Get book_id from book name
    const bookResult = await sql`
      SELECT id FROM bible_books WHERE name_english = ${book}
    `;

    if (bookResult.length === 0) {
      return NextResponse.json({ error: 'Book not found' }, { status: 404 });
    }

    const bookId = bookResult[0].id;

    if (type === 'book_prayer') {
      // Save/update book prayer
      const existing = await sql`
        SELECT id FROM book_prayers WHERE book_id = ${bookId}
      `;

      if (existing.length > 0) {
        // Update existing
        await sql`
          UPDATE book_prayers 
          SET en_prayer = ${english_content}, lu_prayer = ${luganda_content}, updated_at = CURRENT_TIMESTAMP 
          WHERE book_id = ${bookId}
        `;
      } else {
        // Insert new
        await sql`
          INSERT INTO book_prayers (book_id, en_prayer, lu_prayer) 
          VALUES (${bookId}, ${english_content}, ${luganda_content})
        `;
      }

      return NextResponse.json({ message: 'Book prayer saved successfully' });
    } else if (type === 'chapter_prayer' && chapter) {
      // Save/update chapter prayer
      const chapterNum = parseInt(chapter);
      const existing = await sql`
        SELECT id FROM chapter_prayers WHERE book_id = ${bookId} AND chapter = ${chapterNum}
      `;

      if (existing.length > 0) {
        // Update existing
        await sql`
          UPDATE chapter_prayers 
          SET en_prayer = ${english_content}, lu_prayer = ${luganda_content}, updated_at = CURRENT_TIMESTAMP 
          WHERE book_id = ${bookId} AND chapter = ${chapterNum}
        `;
      } else {
        // Insert new
        await sql`
          INSERT INTO chapter_prayers (book_id, chapter, en_prayer, lu_prayer) 
          VALUES (${bookId}, ${chapterNum}, ${english_content}, ${luganda_content})
        `;
      }

      return NextResponse.json({ message: 'Chapter prayer saved successfully' });
    } else {
      return NextResponse.json({ error: 'Invalid type or missing chapter' }, { status: 400 });
    }
  } catch (error) {
    console.error('[bible-content POST] Error:', error);
    return NextResponse.json({ error: 'Failed to save content' }, { status: 500 });
  }
}
