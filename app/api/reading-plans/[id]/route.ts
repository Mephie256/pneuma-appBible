import { NextRequest, NextResponse } from 'next/server';
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL!);

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const planId = parseInt(params.id);

    const [plan] = await sql`
      SELECT * FROM reading_plans WHERE id = ${planId}
    `;

    if (!plan) {
      return NextResponse.json(
        { error: 'Reading plan not found' },
        { status: 404 }
      );
    }

    const days = await sql`
      SELECT * FROM reading_plan_days 
      WHERE plan_id = ${planId} 
      ORDER BY day_number ASC
    `;

    return NextResponse.json({ plan, days });
  } catch (error) {
    console.error('Error fetching reading plan:', error);
    return NextResponse.json(
      { error: 'Failed to fetch reading plan' },
      { status: 500 }
    );
  }
}
