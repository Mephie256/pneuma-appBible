import { NextRequest, NextResponse } from 'next/server';
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL!);

export async function GET(req: NextRequest) {
  try {
    // Get total users
    const totalUsersResult = await sql`SELECT COUNT(*) as count FROM users`;
    const totalUsers = parseInt(totalUsersResult[0].count);

    // Get new signups today
    const todaySignupsResult = await sql`
      SELECT COUNT(*) as count FROM users 
      WHERE created_at >= CURRENT_DATE
    `;
    const todaySignups = parseInt(todaySignupsResult[0].count);

    // Get new signups this week
    const weekSignupsResult = await sql`
      SELECT COUNT(*) as count FROM users 
      WHERE created_at >= CURRENT_DATE - INTERVAL '7 days'
    `;
    const weekSignups = parseInt(weekSignupsResult[0].count);

    // Get active users (active in last 24 hours)
    const activeUsersResult = await sql`
      SELECT COUNT(*) as count FROM users 
      WHERE last_active >= NOW() - INTERVAL '24 hours'
    `;
    const activeUsers = parseInt(activeUsersResult[0].count);

    // Get users by location
    const locationStats = await sql`
      SELECT country, city, COUNT(*) as count 
      FROM users 
      WHERE country IS NOT NULL 
      GROUP BY country, city 
      ORDER BY count DESC 
      LIMIT 10
    `;

    // Get recent signups with details
    const recentSignups = await sql`
      SELECT id, name, email, country, city, created_at, last_active, is_active
      FROM users 
      ORDER BY created_at DESC 
      LIMIT 20
    `;

    // Get unread contact messages count
    const unreadMessagesResult = await sql`
      SELECT COUNT(*) as count FROM contact_messages 
      WHERE status = 'unread'
    `;
    const unreadMessages = parseInt(unreadMessagesResult[0].count);

    return NextResponse.json({
      totalUsers,
      todaySignups,
      weekSignups,
      activeUsers,
      locationStats,
      recentSignups,
      unreadMessages
    });
  } catch (error: any) {
    console.error('Dashboard stats error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch dashboard statistics' },
      { status: 500 }
    );
  }
}
