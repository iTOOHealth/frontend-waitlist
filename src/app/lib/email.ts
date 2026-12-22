import {Resend} from 'resend';

const resend = new  Resend(process.env.RESEND_API_KEY);


export const sendWelcomeEmail = async ({
    name, 
    email, 
    position, 
    referralCode, 
}: {
    name: string,
    email: string, 
    position:number, 
    referralCode:string,
}) => {
    if(!process.env.RESEND_API_KEY || !process.env.RESEND_FROM_EMAIL){
        console.error('Missing Credentials');
        return;
    }

    const { data, error } = await resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL,
        to : email, 
        subject: 'Welcome to the Waitlist',
        html: `

        <!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; background-color: #f4f5f7; font-family: Arial, Helvetica, sans-serif;">

  <!-- Outer wrapper to center the email and provide background padding -->
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #f4f5f7;">
    <tr>
      <td align="center" style="padding: 40px 15px;">

        <!-- Main Email Card with rounded corners and border -->
        <div style="max-width: 600px; width: 100%; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e1e4e8; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">

          <!-- Blue Header with "iTOO" aligned right -->
          <div style="background-color: #0056b3; padding: 24px 30px; text-align: right;">
            <span style="color: #ffffff; font-size: 24px; font-weight: bold; letter-spacing: 1px;">
              iTOO
            </span>
          </div>

          <!-- Email Body -->
          <div style="padding: 35px 30px; text-align: left; color: #333333; line-height: 1.6; font-size: 16px;">
            <h1 style="margin-top: 0; margin-bottom: 16px; color: #111111; font-size: 20px;">
                Welcome, ${name} !
            </h1>
            <p style="margin-top: 0; margin-bottom: 16px;">
              Welcome to iTOO! You're #${position} on the waitlist <br>
              Your referral code: <strong>${referralCode}</strong> </strong>
            </p>
            <p style="margin-top: 0; margin-bottom: 0;">
              Best regards,<br>
              <strong>The iTOO Team</strong>
            </p>
          </div>

        </div>
        <!-- End Main Email Card -->

      </td>
    </tr>
  </table>

</body>
</html>
        `,
    });

    if (error){
        console.error('Resend error', error);
    }
}