import { NextRequest, NextResponse } from 'next/server';
import { Pool } from '@neondatabase/serverless';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const language = searchParams.get('language') || 'english';
    const bookId = searchParams.get('book_id');
    const chapter = searchParams.get('chapter');

    let query = `
      SELECT o.*, b.name_english as book_name, b.abbreviation_english as abbreviation
      FROM bible_outlines o 
      LEFT JOIN bible_books b ON o.book_id = b.id 
      WHERE o.language = $1
    `;
    const params: any[] = [language];

    if (bookId) {
      query += ' AND o.book_id = $2';
      params.push(parseInt(bookId));

      if (chapter) {
        // If chapter is specified, get only chapter-specific outlines
        query += ' AND o.chapter = $3';
        params.push(parseInt(chapter));
      } else {
        // If no chapter specified, get only book-level outlines (where chapter is null)
        query += ' AND o.chapter IS NULL';
      }
    }

    query += ' ORDER BY o.book_id, o.chapter, o.order_index';

    const result = await pool.query(query, params);

    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('Error fetching outlines:', error);
    return NextResponse.json({ error: 'Failed to fetch outlines' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { book_id, chapter, title, content, language, order_index } = body;

    if (!book_id || !title || !language) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const result = await pool.query(
      `INSERT INTO bible_outlines (book_id, chapter, title, content, language, order_index) 
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [book_id, chapter || null, title, content || '', language, order_index || 0]
    );

    return NextResponse.json(result.rows[0]);
  } catch (error) {
    console.error('Error creating outline:', error);
    return NextResponse.json({ error: 'Failed to create outline' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, title, content, order_index } = body;

    if (!id || !title) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const result = await pool.query(
      `UPDATE bible_outlines SET title = $1, content = $2, order_index = $3 WHERE id = $4 RETURNING *`,
      [title, content || '', order_index || 0, id]
    );

    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'Outline not found' }, { status: 404 });
    }

    return NextResponse.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating outline:', error);
    return NextResponse.json({ error: 'Failed to update outline' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Missing outline ID' }, { status: 400 });
    }

    await pool.query('DELETE FROM bible_outlines WHERE id = $1', [parseInt(id)]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting outline:', error);
    return NextResponse.json({ error: 'Failed to delete outline' }, { status: 500 });
  }
}
