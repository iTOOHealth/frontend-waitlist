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
            <h1> Welcome, ${name} !</h1>
            <p> we welcome you to iToo , you're # ${position} on the waitlist </p>
            <p> Your referral code : <strong> ${referralCode} </strong> </p>
        `,
    });

    if (error){
        console.error('Resend error', error);
    }
}