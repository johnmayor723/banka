import { Resend } from "resend";

const resend = new Resend(
  process.env.RESEND_API_KEY
);

export async function sendOTPEmail(
  email: string,
  otp: string
) {
  await resend.emails.send({
    from: process.env.EMAIL_FROM!,
    to: email,
    subject: "AZSA Verification Code",

    html: `
      <h2>Verification Code</h2>
      <p>Your OTP is:</p>
      <h1>${otp}</h1>
      <p>Expires in 10 minutes.</p>
    `,
  });
}