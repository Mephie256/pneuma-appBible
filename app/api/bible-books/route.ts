import { NextRequest, NextResponse } from 'next/server';
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL!);

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const id = searchParams.get('id');
    const language = searchParams.get('language') || 'english';
    const full = searchParams.get('full');

    // If requesting a specific book by ID
    if (id) {
      const bookId = parseInt(id);
      if (isNaN(bookId)) {
        return NextResponse.json(
          { success: false, message: 'Invalid book ID' },
          { status: 400 }
        );
      }

      const books = await sql`
        SELECT 
          id,
          book_number,
          name_english,
          name_luganda,
          abbreviation_english,
          abbreviation_luganda,
          testament,
          total_chapters AS chapters
        FROM bible_books 
        WHERE id = ${bookId}
      `;

      if (books.length === 0) {
        return NextResponse.json(
          { success: false, message: 'Book not found' },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: true,
        book: books[0]
      });
    }

    // If full=true, return all book details (for admin panel)
    if (full === 'true') {
      const books = await sql`
        SELECT 
          id,
          book_number,
          name_english,
          name_luganda,
          abbreviation_english,
          abbreviation_luganda,
          testament,
          total_chapters
        FROM bible_books 
        ORDER BY book_number
      `;
      return NextResponse.json(books);
    }

    // Otherwise, return books with proper field names for the bible-reader page
    let books;
    if (language === 'luganda') {
      books = await sql`
        SELECT 
          id,
          book_number,
          name_luganda AS name,
          abbreviation_luganda AS abbreviation,
          testament,
          total_chapters
        FROM bible_books 
        ORDER BY book_number
      `;
    } else {
      books = await sql`
        SELECT 
          id,
          book_number,
          name_english AS name,
          abbreviation_english AS abbreviation,
          testament,
          total_chapters
        FROM bible_books 
        ORDER BY book_number
      `;
    }

    return NextResponse.json(books);
  } catch (error) {
    console.error('Error fetching Bible books:', error);
    return NextResponse.json(
      { error: 'Failed to fetch Bible books' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { bookName, bookNumber, luBookName, testament, chapters } = body;

    // Validate required fields
    if (!bookName || !bookNumber || !luBookName || !testament || !chapters) {
      return NextResponse.json(
        { success: false, message: 'All fields are required' },
        { status: 400 }
      );
    }

    // Check if book number already exists
    const existing = await sql`
      SELECT id FROM bible_books WHERE book_number = ${bookNumber}
    `;

    if (existing.length > 0) {
      return NextResponse.json(
        { success: false, message: 'Book number already exists' },
        { status: 400 }
      );
    }

    // Generate abbreviations (first 4 letters or less)
    const enAbbr = bookName.substring(0, Math.min(4, bookName.length));
    const luAbbr = luBookName.substring(0, Math.min(4, luBookName.length));

    // Insert the new book
    await sql`
      INSERT INTO bible_books (
        book_number,
        name_english,
        name_luganda,
        abbreviation_english,
        abbreviation_luganda,
        testament,
        total_chapters
      ) VALUES (
        ${bookNumber},
        ${bookName},
        ${luBookName},
        ${enAbbr},
        ${luAbbr},
        ${testament},
        ${chapters}
      )
    `;

    return NextResponse.json({
      success: true,
      message: 'Book added successfully'
    });
  } catch (error) {
    console.error('Error adding Bible book:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to add book' },
      { status: 500 }
    );
  }
}
