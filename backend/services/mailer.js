const nodemailer = require('nodemailer');

const transporter = process.env.SMTP_HOST
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    })
  : null;

async function sendPasswordResetEmail({ to, name, link }) {
  const text = [
    `Assalam o Alaikum ${name || ''},`,
    '',
    'We received a request to reset your DwellGB password.',
    'Open this link to choose a new password (valid for 30 minutes):',
    link,
    '',
    'If you did not request this, ignore this email. Your password will not change.',
  ].join('\n');

  if (!transporter) {
    console.log(`[mail] Password reset for ${to}: ${link}`);
    return;
  }

  await transporter.sendMail({
    from: process.env.MAIL_FROM || 'DwellGB <no-reply@dwellgb.com>',
    to,
    subject: 'Reset your DwellGB password',
    text,
  });
}

module.exports = { sendPasswordResetEmail };