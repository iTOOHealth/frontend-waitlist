import { NextResponse } from 'next/server';
import { db } from '@/db';
import { triviaResponses, waitlist } from '@/db/schema';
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

    const [records, waitlistUsers] = await Promise.all([
      db.select().from(triviaResponses).orderBy(asc(triviaResponses.id)),
      db.select().from(waitlist),
    ]);

    const userByRef = new Map<string, { name: string; email: string }>();
    for (const u of waitlistUsers) {
      userByRef.set(u.referralCode.toUpperCase(), { name: u.name, email: u.email });
    }

    const csvRows: string[] = [];
    csvRows.push(
      [
        'ID',
        'Player Name',
        'Player Email',
        'Referral Code',
        'R1 Q1 (Silent Eye Condition)',
        'R1 Q2 (Diabetes & Eyesight)',
        'R1 Score (out of 2)',
        'R2 Q1 (Biggest Challenge)',
        'R2 Q2 (Typical Action)',
        'R2 Q2 (Other Details)',
        'R2 Q3 (Most Valuable Service)',
        'R2 Q4 (Hesitation)',
        'Submitted At',
      ]
        .map(sanitizeCsvField)
        .join(',')
    );

    records.forEach((row) => {
      const matched = row.referralCode
        ? userByRef.get(row.referralCode.toUpperCase())
        : undefined;
      const submittedAt = row.createdAt ? new Date(row.createdAt).toISOString() : '';

      csvRows.push(
        [
          row.id,
          sanitizeCsvField(matched?.name || 'Anonymous'),
          sanitizeCsvField(matched?.email || ''),
          sanitizeCsvField(row.referralCode || ''),
          sanitizeCsvField(row.r1q1Answer),
          sanitizeCsvField(row.r1q2Answer),
          row.r1Score,
          sanitizeCsvField(row.r2q1Challenge),
          sanitizeCsvField(row.r2q2Action),
          sanitizeCsvField(row.r2q2Other || ''),
          sanitizeCsvField(row.r2q3Value),
          sanitizeCsvField(row.r2q4Hesitation),
          sanitizeCsvField(submittedAt),
        ].join(',')
      );
    });

    // Prefix with UTF-8 BOM so Microsoft Excel opens characters cleanly
    const csvContent = '\uFEFF' + csvRows.join('\n');
    const filename = `itoo_trivia_responses_${new Date().toISOString().slice(0, 10)}.csv`;

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      },
    });
  } catch (err) {
    console.error('Trivia CSV Export API Error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to generate trivia CSV export.' },
      { status: 500 }
    );
  }
}
