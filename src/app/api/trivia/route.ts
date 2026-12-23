import { NextResponse } from 'next/server';
import { db } from '@/db';
import { triviaResponses } from '@/db/schema';
import { ROUND_1_QUESTIONS } from '@/app/lib/triviaConfig';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      referralCode,
      r1q1Answer,
      r1q2Answer,
      r2q1Challenge,
      r2q2Action,
      r2q2Other,
      r2q3Value,
      r2q4Hesitation,
    } = body;

    if (
      (r1q1Answer !== 'Yes' && r1q1Answer !== 'No') ||
      (r1q2Answer !== 'Yes' && r1q2Answer !== 'No')
    ) {
      return NextResponse.json(
        { success: false, error: 'Please complete both Round 1 questions.' },
        { status: 400 }
      );
    }

    if (
      !r2q1Challenge ||
      !r2q2Action ||
      !r2q3Value ||
      !r2q4Hesitation ||
      typeof r2q1Challenge !== 'string' ||
      typeof r2q2Action !== 'string' ||
      typeof r2q3Value !== 'string' ||
      typeof r2q4Hesitation !== 'string'
    ) {
      return NextResponse.json(
        { success: false, error: 'Please complete all Round 2 questions.' },
        { status: 400 }
      );
    }

    // Compute score server-side from config
    let score = 0;
    if (r1q1Answer === ROUND_1_QUESTIONS[0].correctAnswer) score += 1;
    if (r1q2Answer === ROUND_1_QUESTIONS[1].correctAnswer) score += 1;

    const cleanRef =
      typeof referralCode === 'string' && referralCode.trim()
        ? referralCode.trim().toUpperCase().slice(0, 32)
        : null;

    const cleanOther =
      typeof r2q2Other === 'string' && r2q2Other.trim()
        ? r2q2Other.trim().slice(0, 500)
        : null;

    const [inserted] = await db
      .insert(triviaResponses)
      .values({
        referralCode: cleanRef,
        r1q1Answer,
        r1q2Answer,
        r1Score: score,
        r2q1Challenge: r2q1Challenge.trim(),
        r2q2Action: r2q2Action.trim(),
        r2q2Other: cleanOther,
        r2q3Value: r2q3Value.trim(),
        r2q4Hesitation: r2q4Hesitation.trim(),
      })
      .returning();

    return NextResponse.json({
      success: true,
      id: inserted.id,
      r1Score: score,
    });
  } catch (err) {
    console.error('Trivia Submit API Error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to save your trivia responses.' },
      { status: 500 }
    );
  }
}
