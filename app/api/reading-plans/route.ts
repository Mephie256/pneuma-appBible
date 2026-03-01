import { NextRequest, NextResponse } from 'next/server';
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL!);

export async function GET(request: NextRequest) {
  try {
    const plans = await sql`
      SELECT * FROM reading_plans ORDER BY duration_days ASC
    `;

    return NextResponse.json({ plans });
  } catch (error) {
    console.error('Error fetching reading plans:', error);
    return NextResponse.json(
      { error: 'Failed to fetch reading plans' },
      { status: 500 }
    );
  }
}
