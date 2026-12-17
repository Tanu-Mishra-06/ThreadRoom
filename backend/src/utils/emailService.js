const nodemailer = require("nodemailer");

const createTransporter = () => {
  const emailUser = process.env.EMAIL_USER?.trim();
  const emailPass = process.env.EMAIL_PASS?.replace(/\s+/g, "");

  if (!emailUser || !emailPass) {
    const err = new Error(
      "Email service is not configured on the server. Please set EMAIL_USER and EMAIL_PASS."
    );
    err.status = 500;
    throw err;
  }

  const port = Number(process.env.SMTP_PORT) || 465;

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port,
    secure: port === 465,
    auth: {
      user: emailUser,
      pass: emailPass,
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
};

const sendSignupOtpEmail = async ({ to, otp, username }) => {
  const transporter = createTransporter();
  const fromAddress = (process.env.EMAIL_FROM || process.env.EMAIL_USER).trim();

  await transporter.sendMail({
    from: `"ThreadRoom" <${fromAddress}>`,
    to,
    subject: "Your ThreadRoom Verification OTP",
    text: `Hi @${username},\n\nYour ThreadRoom verification OTP is: ${otp}\n\nThis code is valid for 10 minutes. Do not share it with anyone.\n\n— ThreadRoom`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; background: #111827; color: #f8fafc; border-radius: 12px;">
        <h2 style="margin-top: 0; color: #ff4d4d;">ThreadRoom Email Verification</h2>
        <p>Hi <strong>@${username}</strong>,</p>
        <p>Use the OTP below to verify your NIT Silchar email address and finish creating your account:</p>
        <div style="margin: 24px 0; padding: 16px; background: #1f2937; border: 1px solid #374151; border-radius: 10px; text-align: center; font-size: 28px; font-weight: 700; letter-spacing: 6px; color: #ffffff;">
          ${otp}
        </div>
        <p style="color: #cbd5e1; font-size: 14px;">This OTP expires in <strong>10 minutes</strong>. If you did not request this, you can safely ignore this email.</p>
      </div>
    `,
  });
};

module.exports = {
  sendSignupOtpEmail,
};
