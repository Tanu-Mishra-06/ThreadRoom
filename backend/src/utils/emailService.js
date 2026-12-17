const nodemailer = require("nodemailer");

const buildOtpEmailContent = ({ otp, username }) => {
  const subject = "Your ThreadRoom Verification OTP";
  const text = `Hi @${username},\n\nYour ThreadRoom verification OTP is: ${otp}\n\nThis code is valid for 10 minutes. Do not share it with anyone.\n\n— ThreadRoom`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; background: #111827; color: #f8fafc; border-radius: 12px;">
      <h2 style="margin-top: 0; color: #ff4d4d;">ThreadRoom Email Verification</h2>
      <p>Hi <strong>@${username}</strong>,</p>
      <p>Use the OTP below to verify your NIT Silchar email address and finish creating your account:</p>
      <div style="margin: 24px 0; padding: 16px; background: #1f2937; border: 1px solid #374151; border-radius: 10px; text-align: center; font-size: 28px; font-weight: 700; letter-spacing: 6px; color: #ffffff;">
        ${otp}
      </div>
      <p style="color: #cbd5e1; font-size: 14px;">This OTP expires in <strong>10 minutes</strong>. If you did not request this, you can safely ignore this email.</p>
    </div>
  `;

  return { subject, text, html };
};

const sendViaWebhook = async ({ to, subject, text, html }) => {
  const webhookUrl = process.env.EMAIL_WEBHOOK_URL?.trim();
  const webhookSecret = process.env.EMAIL_WEBHOOK_SECRET?.trim() || "";

  const response = await fetch(webhookUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      secret: webhookSecret,
      to,
      subject,
      text,
      html,
    }),
    signal: AbortSignal.timeout(15000),
  });

  const rawBody = await response.text();
  let parsedBody = null;
  try {
    parsedBody = JSON.parse(rawBody);
  } catch {
    parsedBody = null;
  }

  if (!response.ok || (parsedBody && parsedBody.ok === false)) {
    const detail =
      parsedBody?.error ||
      `Email webhook failed with status ${response.status}`;
    const err = new Error(detail);
    err.status = 500;
    throw err;
  }

  if (!parsedBody || parsedBody.ok !== true) {
    const err = new Error(
      "Email webhook returned an unexpected response. Ensure your Apps Script Web App is deployed with access set to 'Anyone'."
    );
    err.status = 500;
    throw err;
  }
};

const sendViaSmtp = async ({ to, subject, text, html }) => {
  const emailUser = process.env.EMAIL_USER?.trim();
  const emailPass = process.env.EMAIL_PASS?.replace(/\s+/g, "");
  const port = Number(process.env.SMTP_PORT) || 465;

  const transporter = nodemailer.createTransport({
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

  const fromAddress = (process.env.EMAIL_FROM || emailUser).trim();

  await transporter.sendMail({
    from: `"ThreadRoom" <${fromAddress}>`,
    to,
    subject,
    text,
    html,
  });
};

const sendSignupOtpEmail = async ({ to, otp, username }) => {
  const { subject, text, html } = buildOtpEmailContent({ otp, username });

  if (process.env.EMAIL_WEBHOOK_URL?.trim()) {
    await sendViaWebhook({ to, subject, text, html });
    return;
  }

  if (process.env.EMAIL_USER?.trim() && process.env.EMAIL_PASS?.trim()) {
    await sendViaSmtp({ to, subject, text, html });
    return;
  }

  const err = new Error(
    "Email service is not configured on the server. Set EMAIL_WEBHOOK_URL (or EMAIL_USER and EMAIL_PASS)."
  );
  err.status = 500;
  throw err;
};

module.exports = {
  sendSignupOtpEmail,
};
