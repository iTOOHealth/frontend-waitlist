import { NextResponse } from 'next/server';
import { db } from '@/db';
import { waitlist } from '@/db/schema';
import { asc, eq, sql } from 'drizzle-orm';
import { sendWelcomeEmail } from '@/app/lib/email';

function isAuthorized(request: Request): boolean {
  const adminKey = request.headers.get('x-admin-key');
  const secretKey = process.env.ADMIN_SECRET_KEY || 'itoo_admin_secret_2026';
  return Boolean(adminKey && adminKey === secretKey);
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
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

    // Bulk send to all waitlist users (chronological order so ranks are exact)
    if (sendAll === true) {
      const users = await db
        .select()
        .from(waitlist)
        .orderBy(asc(waitlist.id));

      let sent = 0;
      let failed = 0;
      const errors: Array<{ email: string; error: string }> = [];

      for (let i = 0; i < users.length; i++) {
        const user = users[i];
        const position = i + 1;

        try {
          const result = await sendWelcomeEmail({
            name: user.name,
            email: user.email,
            position,
            referralCode: user.referralCode,
            origin: requestOrigin,
          });

          if (result.success) {
            sent += 1;
          } else {
            failed += 1;
            errors.push({ email: user.email, error: result.error || 'Unknown error' });
          }
        } catch (err) {
          failed += 1;
          errors.push({
            email: user.email,
            error: err instanceof Error ? err.message : 'Send failed',
          });
        }

        // Small pause between sends to respect Resend rate limits (~4 emails/sec)
        if (i < users.length - 1) {
          await sleep(250);
        }
      }

      return NextResponse.json({
        success: true,
        total: users.length,
        sent,
        failed,
        errors,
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
