import { NextResponse } from 'next/server';
import { db } from '@/db';
import { waitlist } from '@/db/schema';
import { desc, eq } from 'drizzle-orm';

function isAuthorized(request: Request): boolean {
  const adminKey = request.headers.get('x-admin-key');
  const secretKey = process.env.ADMIN_SECRET_KEY || 'itoo_admin_secret_2026';
  return Boolean(adminKey && adminKey === secretKey);
}

export async function GET(request: Request) {
  try {
    if (!isAuthorized(request)) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Invalid Admin Key' },
        { status: 401 }
      );
    }

    const entries = await db
      .select()
      .from(waitlist)
      .orderBy(desc(waitlist.id));

    const startOfToday = new Date();
    startOfToday.setUTCHours(0, 0, 0, 0);

    const total = entries.length;
    const todayCount = entries.filter(
      (e) => new Date(e.createdAt) >= startOfToday
    ).length;
    const referredCount = entries.filter((e) => Boolean(e.referredBy)).length;

    return NextResponse.json({
      success: true,
      stats: { total, todayCount, referredCount },
      entries,
    });
  } catch (err) {
    console.error('Admin Waitlist API Error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch waitlist entries.' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    if (!isAuthorized(request)) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Invalid Admin Key' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const idParam = searchParams.get('id');
    const id = Number(idParam);

    if (!idParam || !Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { success: false, error: 'Valid numeric id is required.' },
        { status: 400 }
      );
    }

    const deleted = await db
      .delete(waitlist)
      .where(eq(waitlist.id, id))
      .returning();

    if (deleted.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Waitlist entry not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, deletedId: id });
  } catch (err) {
    console.error('Admin Waitlist Delete Error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to delete waitlist entry.' },
      { status: 500 }
    );
  }
}
