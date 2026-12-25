import { NextResponse } from 'next/server';
import { db } from '@/db';
import { waitlist } from '@/db/schema';
import { asc, eq, sql } from 'drizzle-orm';
import { sendWelcomeEmail, sendWelcomeEmailsBatch } from '@/app/lib/email';

function isAuthorized(request: Request): boolean {
  const adminKey = request.headers.get('x-admin-key');
  const secretKey = process.env.ADMIN_SECRET_KEY || 'itoo_admin_secret_2026';
  return Boolean(adminKey && adminKey === secretKey);
}

function getRequestOrigin(request: Request): string {
  const originHeader = request.headers.get('origin');
  if (originHeader) return originHeader.replace(/\/$/, '');
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  const proto = request.headers.get('x-forwarded-proto') || (host?.startsWith('localhost') ? 'http' : 'https');
  if (host) return `${proto}://${host}`;
  return '';
}

export async function POST(request: Request) {
  try {
    if (!isAuthorized(request)) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Invalid Admin Key' },
        { status: 401 }
      );
    }

    const requestOrigin = getRequestOrigin(request);
    const body = await request.json();
    const { id, sendAll } = body as { id?: number; sendAll?: boolean };

    // Single user resend
    if (typeof id === 'number' && Number.isInteger(id) && id > 0) {
      const users = await db
        .select()
        .from(waitlist)
        .where(eq(waitlist.id, id))
        .limit(1);

      if (users.length === 0) {
        return NextResponse.json(
          { success: false, error: 'Waitlist user not found.' },
          { status: 404 }
        );
      }

      const user = users[0];
      const positionResult = await db
        .select({ count: sql<number>`count(*)` })
        .from(waitlist)
        .where(sql`${waitlist.id} <= ${user.id}`);

      const position = Number(positionResult[0]?.count || 1);
      const result = await sendWelcomeEmail({
        name: user.name,
        email: user.email,
        position,
        referralCode: user.referralCode,
        origin: requestOrigin,
      });

      if (!result.success) {
        return NextResponse.json(
          { success: false, error: result.error || 'Failed to send email.' },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        sent: 1,
        failed: 0,
        email: user.email,
      });
    }

    // Bulk send to all waitlist users using Resend's Batch API (up to 100 emails per request)
    if (sendAll === true) {
      const users = await db
        .select()
        .from(waitlist)
        .orderBy(asc(waitlist.id));

      const recipients = users.map((user, i) => ({
        name: user.name,
        email: user.email,
        position: i + 1,
        referralCode: user.referralCode,
      }));

      const result = await sendWelcomeEmailsBatch(recipients, requestOrigin);

      return NextResponse.json({
        success: true,
        ...result,
      });
    }

    return NextResponse.json(
      { success: false, error: 'Provide either a user id or sendAll: true.' },
      { status: 400 }
    );
  } catch (err) {
    console.error('Admin Send Email API Error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to process email send request.' },
      { status: 500 }
    );
  }
}
