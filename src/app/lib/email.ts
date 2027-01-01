import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildWelcomeEmailHtml({
  name,
  position,
  referralCode,
}: {
  name: string;
  position: number;
  referralCode: string;
}): string {
  const safeName = escapeHtml(name);
  const safeCode = escapeHtml(referralCode);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>A New Year, A Shared Vision</title>
</head>
<body style="margin: 0; padding: 0; background-color: #eff6ff; font-family: Arial, Helvetica, sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #eff6ff;">
    <tr>
      <td align="center" style="padding: 36px 14px;">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="max-width: 600px; width: 100%; background-color: #ffffff; border-radius: 16px; overflow: hidden; border: 3px solid #0A1E5E; box-shadow: 8px 8px 0 #FFE600;">
          <tr>
            <td style="height: 8px; font-size: 0; line-height: 0; background-color: #1D4ED8;">
              &nbsp;
            </td>
          </tr>
          <tr>
            <td style="padding: 40px 32px 36px 32px; text-align: left; color: #1f2937; line-height: 1.7; font-size: 15px;">
              <p style="margin: 0 0 18px 0;"><strong style="color: #0A1E5E;">Hello! ${safeName}</strong></p>
              <p style="margin: 0 0 18px 0;"><span style="display: inline-block; background-color: #FFE600; color: #0A1E5E; border: 2px solid #0A1E5E; border-radius: 999px; padding: 5px 12px; font-weight: bold;">Happy New Year from all of us at iTOO! &#128156;</span></p>
              <p style="margin: 0 0 18px 0;">As we step into 2027, we want to take a moment to appreciate you for being part of our journey.</p>
              <p style="margin: 0 0 18px 0;">Your interest in iTOO means something to us. Every person who joins our community reinforces why we're committed to rethinking how people access, understand, and take care of their eye health.</p>
              <p style="margin: 0 0 18px 0;">Our vision remains clear: to make preventive eye care more accessible, affordable, and connected.</p>
              <p style="margin: 0 0 18px 0;">We believe eye care should go beyond treating problems when they arise. It should involve awareness, early detection, access to professional care, and continuous support.</p>
              <p style="margin: 0 0 18px 0;">This year, we're taking intentional steps towards bringing that vision to life. There will be learning, building, collaboration, and exciting developments along the way.</p>
              <p style="margin: 0 0 18px 0;">And we're glad to have you here as part of the journey.</p>
              <p style="margin: 0 0 18px 0;">Here's to a year of better vision, better access, and better possibilities.</p>
              <p style="margin: 0 0 20px 0;">Welcome to 2027.</p>

              <p style="margin: 26px 0 0 0;">
                With purpose,<br>
                <strong style="color: #1D4ED8;">Team iTOO</strong><br>
                Rethinking preventive eye care.
              </p>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin: 24px 0 0 0; background-color: #1D4ED8; border: 3px solid #0A1E5E; border-radius: 12px;">
                <tr>
                  <td width="50%" align="center" style="padding: 16px 12px;">
                    <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #dbeafe; font-weight: bold;">Your Waitlist Spot</div>
                    <div style="font-size: 26px; font-weight: bold; color: #FFE600; margin-top: 4px;">#${position}</div>
                  </td>
                  <td width="50%" align="center" style="padding: 16px 12px; border-left: 2px solid #FFE600;">
                    <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #dbeafe; font-weight: bold;">Your Referral Code</div>
                    <div style="font-size: 22px; font-weight: bold; color: #FFE600; letter-spacing: 2px; margin-top: 6px; font-family: 'Courier New', monospace;">${safeCode}</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildWelcomeEmailText({
  name,
  position,
  referralCode,
}: {
  name: string;
  position: number;
  referralCode: string;
}): string {
  return `Hello! ${name}

Happy New Year from all of us at iTOO! 💜

As we step into 2027, we want to take a moment to appreciate you for being part of our journey.

Your interest in iTOO means something to us. Every person who joins our community reinforces why we're committed to rethinking how people access, understand, and take care of their eye health.

Our vision remains clear: to make preventive eye care more accessible, affordable, and connected.

We believe eye care should go beyond treating problems when they arise. It should involve awareness, early detection, access to professional care, and continuous support.

This year, we're taking intentional steps towards bringing that vision to life. There will be learning, building, collaboration, and exciting developments along the way.

And we're glad to have you here as part of the journey.

Here's to a year of better vision, better access, and better possibilities.

Welcome to 2027.

With purpose,

Team iTOO
Rethinking preventive eye care.

Your Waitlist Spot: #${position}
Your Referral Code: ${referralCode}`;
}

export const sendWelcomeEmail = async ({
  name,
  email,
  position,
  referralCode,
  origin,
}: {
  name: string;
  email: string;
  position: number;
  referralCode: string;
  origin?: string;
}): Promise<{ success: boolean; id?: string; error?: string }> => {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail = process.env.RESEND_FROM_EMAIL?.trim();
  if (!apiKey || !fromEmail) {
    console.error('Missing Credentials');
    return { success: false, error: 'Missing RESEND_API_KEY or RESEND_FROM_EMAIL' };
  }

  const { data, error } = await resend.emails.send({
    from: fromEmail,
    to: email.trim(),
    subject: 'A New Year, A Shared Vision',
    html: buildWelcomeEmailHtml({ name, position, referralCode }),
    text: buildWelcomeEmailText({ name, position, referralCode }),
  });

  if (error) {
    console.error('Resend error', error);
    return { success: false, error: error.message || 'Resend API error' };
  }

  console.log('Resend email sent:', { id: data?.id, to: email.trim(), from: fromEmail });
  return { success: true, id: data?.id };
};

export interface BatchRecipient {
  name: string;
  email: string;
  position: number;
  referralCode: string;
}

/**
 * Sends welcome emails in batches of up to 100 using Resend's Batch API.
 * Avoids serverless timeouts and per-request rate limits.
 */
export const sendWelcomeEmailsBatch = async (
  recipients: BatchRecipient[],
  origin?: string
): Promise<{
  total: number;
  sent: number;
  failed: number;
  errors: Array<{ email: string; error: string }>;
}> => {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail = process.env.RESEND_FROM_EMAIL?.trim();
  if (!apiKey || !fromEmail) {
    return {
      total: recipients.length,
      sent: 0,
      failed: recipients.length,
      errors: [{ email: 'ALL', error: 'Missing RESEND_API_KEY or RESEND_FROM_EMAIL' }],
    };
  }

  const BATCH_SIZE = 100;
  let sent = 0;
  let failed = 0;
  const errors: Array<{ email: string; error: string }> = [];

  for (let start = 0; start < recipients.length; start += BATCH_SIZE) {
    const chunk = recipients.slice(start, start + BATCH_SIZE);
    const payload = chunk.map((user) => ({
      from: fromEmail,
      to: user.email.trim(),
      subject: 'A New Year, A Shared Vision',
      html: buildWelcomeEmailHtml({
        name: user.name,
        position: user.position,
        referralCode: user.referralCode,
      }),
      text: buildWelcomeEmailText({
        name: user.name,
        position: user.position,
        referralCode: user.referralCode,
      }),
    }));

    const { data, error } = await resend.batch.send(payload, {
      batchValidation: 'permissive',
    });

    if (error) {
      console.error('Resend batch error:', error);
      failed += chunk.length;
      errors.push({
        email: `batch ${Math.floor(start / BATCH_SIZE) + 1}`,
        error: error.message || 'Resend batch API error',
      });
    } else {
      const batchErrors = (data as { errors?: Array<{ index: number; message: string }> } | null)?.errors || [];
      const failedIndices = new Set(batchErrors.map((e) => e.index));
      sent += chunk.length - failedIndices.size;
      failed += failedIndices.size;
      for (const be of batchErrors) {
        const recipient = chunk[be.index];
        errors.push({
          email: recipient?.email || `index ${be.index}`,
          error: be.message || 'Failed in batch',
        });
      }
    }

    // Small pause between 100-email chunks to stay well under Resend rate limits
    if (start + BATCH_SIZE < recipients.length) {
      await new Promise((resolve) => setTimeout(resolve, 600));
    }
  }

  return { total: recipients.length, sent, failed, errors };
};
