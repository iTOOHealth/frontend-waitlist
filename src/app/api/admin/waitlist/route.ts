import { NextResponse } from 'next/server';
import { db } from '@/db';
import { waitlist } from '@/db/schema';
import { desc, isNotNull, gte, sql } from 'drizzle-orm';

export async function GET(request: Request) {
  try {
    const adminKey = request.headers.get('x-admin-key');
    const secretKey = process.env.ADMIN_SECRET_KEY || 'itoo_admin_secret_2026';

    if (!adminKey || adminKey !== secretKey) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Invalid Admin Key' },
        { status: 401 }
      );
    }

    // Query all waitlist entries ordered by ID descending (newest first)
    const entries = await db
      .select()
      .from(waitlist)
      .orderBy(desc(waitlist.id));

    // Compute start of today (UTC)
    const startOfToday = new Date();
    startOfToday.setUTCHours(0, 0, 0, 0);

    // Compute stats
    const total = entries.length;
    const todayCount = entries.filter(
      (e) => new Date(e.createdAt) >= startOfToday
    ).length;
    const referredCount = entries.filter((e) => Boolean(e.referredBy)).length;

    return NextResponse.json({
      success: true,
      stats: {
        total,
        todayCount,
        referredCount,
      },
      entries,
    });

  } catch (err: any) {
    console.error('Admin Waitlist API Error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch waitlist entries.' },
      { status: 500 }
    );
  }
}
