import { NextResponse } from 'next/server';
import { db } from '@/db';
import { triviaResponses, waitlist } from '@/db/schema';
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

    const [responses, waitlistUsers] = await Promise.all([
      db.select().from(triviaResponses).orderBy(desc(triviaResponses.id)),
      db.select().from(waitlist),
    ]);

    const userByRef = new Map<string, { name: string; email: string }>();
    for (const u of waitlistUsers) {
      userByRef.set(u.referralCode.toUpperCase(), { name: u.name, email: u.email });
    }

    const entries = responses.map((row) => {
      const matched = row.referralCode
        ? userByRef.get(row.referralCode.toUpperCase())
        : undefined;
      return {
        ...row,
        playerName: matched?.name || null,
        playerEmail: matched?.email || null,
      };
    });

    const startOfToday = new Date();
    startOfToday.setUTCHours(0, 0, 0, 0);

    const total = entries.length;
    const todayCount = entries.filter(
      (e) => new Date(e.createdAt) >= startOfToday
    ).length;
    const linkedCount = entries.filter((e) => Boolean(e.playerEmail)).length;
    const avgScore =
      total > 0
        ? Number(
            (entries.reduce((sum, e) => sum + e.r1Score, 0) / total).toFixed(1)
          )
        : 0;

    return NextResponse.json({
      success: true,
      stats: { total, todayCount, linkedCount, avgScore },
      entries,
    });
  } catch (err) {
    console.error('Admin Trivia API Error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch trivia responses.' },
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
      .delete(triviaResponses)
      .where(eq(triviaResponses.id, id))
      .returning();

    if (deleted.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Trivia response not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, deletedId: id });
  } catch (err) {
    console.error('Admin Trivia Delete Error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to delete trivia response.' },
      { status: 500 }
    );
  }
}
