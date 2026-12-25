import { Resend } from 'resend';
import fs from 'fs';
import path from 'path';

const resend = new Resend(process.env.RESEND_API_KEY);

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getBannerAttachment() {
  try {
    const bannerPath = path.join(process.cwd(), 'public', 'images', 'christmas-banner.gif');
    const content = fs.readFileSync(bannerPath);
    return {
      filename: 'christmas-banner.gif',
      content,
      contentId: 'christmas-banner',
      contentType: 'image/gif',
    };
  } catch (err) {
    console.error('Could not load christmas-banner.gif:', err);
    return null;
  }
}

function resolveBaseUrl(origin?: string): { baseUrl: string; isLocalhost: boolean } {
  const rawSiteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    process.env.URL?.trim() ||
    process.env.DEPLOY_PRIME_URL?.trim() ||
    origin?.trim() ||
    '';
  const baseUrl = (rawSiteUrl || 'http://localhost:3000').replace(/\/$/, '');
  const isLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(baseUrl);
  return { baseUrl, isLocalhost };
}

function buildWelcomeEmailHtml({
  name,
  position,
  referralCode,
  bannerSrc,
  triviaUrl,
}: {
  name: string;
  position: number;
  referralCode: string;
  bannerSrc: string;
  triviaUrl: string;
}): string {
  const safeName = escapeHtml(name);
  const safeCode = escapeHtml(referralCode);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>A little Christmas gift from iTOO</title>
  <style>
    /* Gentle snowfall for email clients that support CSS animations (Apple Mail, iOS Mail) */
    @keyframes snowFall {
      0% { transform: translateY(-10px) translateX(0px); opacity: 0; }
      15% { opacity: 0.9; }
      50% { transform: translateY(45px) translateX(8px); opacity: 0.8; }
      85% { opacity: 0.85; }
      100% { transform: translateY(95px) translateX(-4px); opacity: 0; }
    }
    .snow-stage {
      position: relative;
      overflow: hidden;
    }
    .flake {
      position: absolute;
      top: -12px;
      color: #ffffff;
      font-size: 14px;
      line-height: 1;
      pointer-events: none;
      animation: snowFall 4.5s linear infinite;
    }
    .flake.f1 { left: 8%; font-size: 11px; animation-duration: 5.2s; animation-delay: 0s; }
    .flake.f2 { left: 22%; font-size: 15px; animation-duration: 4.1s; animation-delay: 1.1s; }
    .flake.f3 { left: 39%; font-size: 12px; animation-duration: 5.8s; animation-delay: 0.4s; }
    .flake.f4 { left: 56%; font-size: 16px; animation-duration: 4.6s; animation-delay: 2.0s; }
    .flake.f5 { left: 73%; font-size: 12px; animation-duration: 5.0s; animation-delay: 0.8s; }
    .flake.f6 { left: 88%; font-size: 14px; animation-duration: 4.3s; animation-delay: 1.6s; }
    @media only screen and (max-width: 600px) {
      .email-body { padding: 26px 20px !important; }
      .stat-cell { display: block !important; width: 100% !important; padding: 8px 0 !important; }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #061a23; font-family: Arial, Helvetica, sans-serif;">

  <!-- Outer winter-night wrapper -->
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #061a23;">
    <tr>
      <td align="center" style="padding: 36px 14px;">

        <!-- Main Email Card -->
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="max-width: 600px; width: 100%; background-color: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #164e63; box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35);">

          <!-- Festive Holiday Stripe -->
          <tr>
            <td style="height: 6px; font-size: 0; line-height: 0; background: linear-gradient(90deg, #c41e3a 0%, #c41e3a 33%, #0f766e 33%, #0f766e 66%, #eab308 66%, #eab308 100%); background-color: #c41e3a;">
              &nbsp;
            </td>
          </tr>

          <!-- Animated Christmas Hero Banner (falling snow, snowman with Santa hat, snow pile) -->
          <tr>
            <td class="snow-stage" style="background-color: #061a23; padding: 0; line-height: 0; text-align: center;">
              ${
                bannerSrc
                  ? `<img src="${bannerSrc}" alt="Merry Christmas from iTOO — falling snow and a cheerful snowman in a Santa hat" width="600" style="display: block; width: 100%; max-width: 600px; height: auto; border: 0;" />`
                  : `<div style="padding: 34px 24px; color: #ffffff; text-align: left;">
                      <span style="display: inline-block; background-color: #c41e3a; color: #ffffff; font-size: 13px; font-weight: bold; padding: 5px 14px; border-radius: 99px; letter-spacing: 1px;">iTOO</span>
                      <div style="font-size: 32px; font-weight: bold; margin-top: 12px; color: #ffffff;">Merry <span style="color: #fde047;">Christmas!</span></div>
                      <div style="font-size: 14px; color: #d4f1ef; margin-top: 6px;">A festive hello from the iTOO team</div>
                    </div>`
              }
            </td>
          </tr>

          <!-- Subtle CSS Snowfall Band (renders as a clean frosty accent in all clients, animates in Apple Mail / iOS Mail) -->
          <tr>
            <td class="snow-stage" style="background-color: #eff6ff; border-bottom: 1px solid #dbeafe; padding: 10px 24px; text-align: center; font-size: 12px; color: #0f766e; letter-spacing: 0.4px; font-weight: bold;">
              <span class="flake f1" aria-hidden="true">&#10052;</span>
              <span class="flake f2" aria-hidden="true">&#8226;</span>
              <span class="flake f3" aria-hidden="true">&#10052;</span>
              <span class="flake f4" aria-hidden="true">&#8226;</span>
              <span class="flake f5" aria-hidden="true">&#10052;</span>
              <span class="flake f6" aria-hidden="true">&#8226;</span>
              &#10052; &nbsp; SEASON'S GREETINGS &amp; WARM WISHES &nbsp; &#10052;
            </td>
          </tr>

          <!-- Email Body -->
          <tr>
            <td class="email-body" style="padding: 34px 32px 26px 32px; text-align: left; color: #1f2937; line-height: 1.65; font-size: 15px;">

              <h1 style="margin: 0 0 14px 0; color: #061a23; font-size: 22px; line-height: 1.3;">
                Hello, ${safeName}! &#127876;
              </h1>

              <p style="margin: 0 0 16px 0;">
                It's Christmas, and we couldn't think of a better time to say our very first hello!
                Thank you for joining the <strong>iTOO</strong> waitlist &mdash; your interest in what we're building means a lot to us, and we're excited to have you along on this journey.
              </p>

              <!-- Festive Waitlist Gift Badge -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin: 22px 0; background-color: #f0fdfa; border: 1px dashed #0f766e; border-radius: 12px;">
                <tr>
                  <td class="stat-cell" width="50%" align="center" style="padding: 16px 12px;">
                    <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #0f766e; font-weight: bold;">
                      Your Waitlist Spot
                    </div>
                    <div style="font-size: 26px; font-weight: bold; color: #061a23; margin-top: 4px;">
                      #${position}
                    </div>
                  </td>
                  <td class="stat-cell" width="50%" align="center" style="padding: 16px 12px; border-left: 1px dashed #99f6e4;">
                    <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #c41e3a; font-weight: bold;">
                      Your Referral Code
                    </div>
                    <div style="font-size: 22px; font-weight: bold; color: #c41e3a; letter-spacing: 2px; margin-top: 6px; font-family: 'Courier New', monospace;">
                      ${safeCode}
                    </div>
                  </td>
                </tr>
              </table>

              <p style="margin: 0 0 14px 0;">
                As we celebrate the season, we've prepared something a little different for you!
              </p>

              <p style="margin: 0 0 22px 0;">
                We've put together a fun little <strong>eye-health trivia game</strong>. It's a chance to test what you know, learn something new, and share a few thoughts that could help us shape the future of eye care. No pressure, no exams &mdash; just a little fun with a meaningful purpose.
              </p>

              <!-- Trivia CTA Button -->
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin: 0 auto 26px auto;">
                <tr>
                  <td align="center" style="border-radius: 999px; background-color: #c41e3a;">
                    <a href="${triviaUrl}" target="_blank" style="display: inline-block; padding: 14px 30px; font-size: 15px; font-weight: bold; color: #ffffff; text-decoration: none; border-radius: 999px; letter-spacing: 0.3px;">
                      &#127873; Play the Christmas Trivia Game &rarr;
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin: 0;">
                Warmest wishes for the holidays,<br>
                <strong style="color: #061a23;">The iTOO Team</strong> &#10084;&#65039;
              </p>

            </td>
          </tr>

          <!-- Snowy Pile Footer -->
          <tr>
            <td style="background-color: #eff6ff; border-top: 3px solid #dbeafe; padding: 18px 24px; text-align: center; color: #475569; font-size: 12px; line-height: 1.5;">
              <div style="font-size: 16px; margin-bottom: 4px; letter-spacing: 6px;">&#9924; &#127876; &#10052;</div>
              Share your referral code <strong style="color: #0f766e;">${safeCode}</strong> with friends to spread the cheer!
              <br>
              <span style="color: #94a3b8;">&copy; ${new Date().getFullYear()} iTOO. All rights reserved.</span>
            </td>
          </tr>

        </table>
        <!-- End Main Email Card -->

      </td>
    </tr>
  </table>

</body>
</html>`;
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

  const { baseUrl, isLocalhost } = resolveBaseUrl(origin);
  const bannerAttachment = isLocalhost ? getBannerAttachment() : null;
  const bannerSrc = isLocalhost
    ? bannerAttachment
      ? 'cid:christmas-banner'
      : ''
    : `${baseUrl}/images/christmas-banner.gif`;
  const triviaUrl = `${baseUrl}/trivia?ref=${encodeURIComponent(referralCode)}`;

  const { data, error } = await resend.emails.send({
    from: fromEmail,
    to: email.trim(),
    subject: 'A little Christmas gift from iTOO 🎄',
    attachments: bannerAttachment ? [bannerAttachment] : undefined,
    html: buildWelcomeEmailHtml({ name, position, referralCode, bannerSrc, triviaUrl }),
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
 * Note: Resend's Batch API does not support attachments, so hosted banner URL is used on public domains.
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

  const { baseUrl, isLocalhost } = resolveBaseUrl(origin);
  const bannerSrc = isLocalhost ? '' : `${baseUrl}/images/christmas-banner.gif`;

  const BATCH_SIZE = 100;
  let sent = 0;
  let failed = 0;
  const errors: Array<{ email: string; error: string }> = [];

  for (let start = 0; start < recipients.length; start += BATCH_SIZE) {
    const chunk = recipients.slice(start, start + BATCH_SIZE);
    const payload = chunk.map((user) => ({
      from: fromEmail,
      to: user.email.trim(),
      subject: 'A little Christmas gift from iTOO 🎄',
      html: buildWelcomeEmailHtml({
        name: user.name,
        position: user.position,
        referralCode: user.referralCode,
        bannerSrc,
        triviaUrl: `${baseUrl}/trivia?ref=${encodeURIComponent(user.referralCode)}`,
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
