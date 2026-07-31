import { NextResponse } from 'next/server';
import { db } from '@/db';
import { waitlist } from '@/db/schema';
import { asc } from 'drizzle-orm';

function sanitizeCsvField(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '""';
  const str = String(value).replace(/"/g, '""');
  return `"${str}"`;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const queryKey = searchParams.get('key');
    const headerKey = request.headers.get('x-admin-key');
    const adminKey = queryKey || headerKey;
    const secretKey = process.env.ADMIN_SECRET_KEY || 'itoo_admin_secret_2026';

    if (!adminKey || adminKey !== secretKey) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Invalid Admin Key' },
        { status: 401 }
      );
    }

    // Query all entries in chronological registration order (ID ascending)
    const records = await db
      .select()
      .from(waitlist)
      .orderBy(asc(waitlist.id));

    // CSV Header row
    const csvRows: string[] = [];
    csvRows.push(['Waitlist Rank', 'Full Name', 'Email Address', 'Referral Code', 'Referred By', 'Joined Date'].join(','));

    // Format each record row
    records.forEach((row, index) => {
      const rank = index + 1;
      const joinedDate = row.createdAt ? new Date(row.createdAt).toISOString() : '';
      csvRows.push([
        rank,
        sanitizeCsvField(row.name),
        sanitizeCsvField(row.email),
        sanitizeCsvField(row.referralCode),
        sanitizeCsvField(row.referredBy || 'Direct'),
        sanitizeCsvField(joinedDate),
      ].join(','));
    });

    const csvContent = csvRows.join('\n');
    const filename = `itoo_waitlist_export_${new Date().toISOString().slice(0, 10)}.csv`;

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      },
    });

  } catch (err: any) {
    console.error('CSV Export API Error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to generate CSV export.' },
      { status: 500 }
    );
  }
}
