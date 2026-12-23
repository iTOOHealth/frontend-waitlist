import { NextResponse } from 'next/server';
import { db } from '@/db';
import { waitlist } from '@/db/schema';
import { eq, sql } from 'drizzle-orm';
import crypto from 'crypto';

import { sendWelcomeEmail } from '@/app/lib/email';

// Helper to generate unique 6-character referral code
function generateReferralCode(): string {
  return crypto.randomBytes(3).toString('hex').toUpperCase();
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, referredBy } = body;

    // 1. Input validation
    if (!name || typeof name !== 'string' || !name.trim()) {
      return NextResponse.json(
        { success: false, error: 'Please enter a valid name.' },
        { status: 400 }
      );
    }

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json(
        { success: false, error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanReferredBy = typeof referredBy === 'string' ? referredBy.trim() : null;

    // 2. Check if user with email already exists
    const existingUsers = await db
      .select()
      .from(waitlist)
      .where(eq(waitlist.email, cleanEmail))
      .limit(1);

    if (existingUsers.length > 0) {
      const existingUser = existingUsers[0];
      
      // Calculate position of existing user (how many users were created before/at the same time)
      const positionResult = await db
        .select({ count: sql<number>`count(*)` })
        .from(waitlist)
        .where(sql`${waitlist.id} <= ${existingUser.id}`);
      
      const position = Number(positionResult[0]?.count || 1);

      return NextResponse.json({
        success: true,
        isExisting: true,
        name: existingUser.name,
        email: existingUser.email,
        referralCode: existingUser.referralCode,
        position,
        message: 'You are already on the waitlist!',
      });
    }

    // 3. New user registration: generate referral code and insert into Neon DB
    let referralCode = generateReferralCode();
    let isCodeUnique = false;
    let attempts = 0;

    while (!isCodeUnique && attempts < 5) {
      attempts++;
      const existingCode = await db
        .select()
        .from(waitlist)
        .where(eq(waitlist.referralCode, referralCode))
        .limit(1);

      if (existingCode.length === 0) {
        isCodeUnique = true;
      } else {
        referralCode = generateReferralCode();
      }
    }

    // Insert new user
    const insertedUsers = await db
      .insert(waitlist)
      .values({
        name: cleanName,
        email: cleanEmail,
        referralCode,
        referredBy: cleanReferredBy,
      })
      .returning();

    const newUser = insertedUsers[0];

    // Calculate total count for position rank
    const totalResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(waitlist);
    
    const position = Number(totalResult[0]?.count || 1);

      try{
        const res = await sendWelcomeEmail({
          name: newUser.name,
          email: newUser.email,
          position,
          referralCode:newUser.referralCode,
          origin: request.headers.get('origin') || undefined
        });

        if (!res.success) console.error(res.error);
      } catch (err) {
        console.error('Request Failed', err);
      }

    return NextResponse.json({
      success: true,
      isExisting: false,
      name: newUser.name,
      email: newUser.email,
      referralCode: newUser.referralCode,
      position,
      message: 'Successfully joined the waitlist!',
    });

  } catch (err: any) {
    console.error('Waitlist API Error:', err);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to join waitlist. Please try again in a moment.',
      },
      { status: 500 }
    );
  }
}
