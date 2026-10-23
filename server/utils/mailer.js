// ---------------------------------------------------------------------------
// mailer.js
// Sends the "reset your password" email.
//   - SMTP configured (SMTP_HOST in .env): sends a real email with nodemailer.
//   - Not configured (development): no email is sent; the reset link is printed
//     in the server console and kept in `sentMessages` (the tests read it).
// ---------------------------------------------------------------------------
import nodemailer from 'nodemailer';
import { config } from '../config/env.js';

const { smtp } = config;
export const mailConfigured = Boolean(smtp.host && smtp.user && smtp.pass);

// Only created when SMTP is configured
const transporter = mailConfigured
  ? nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.secure,
      auth: { user: smtp.user, pass: smtp.pass },
    })
  : null;

// Messages that were NOT really sent (development / tests): newest last
export const sentMessages = [];

// Sends any email: real SMTP when configured, otherwise recorded in `sentMessages`
export const sendEmail = async ({ to, subject, text, html }) => {
  if (transporter) {
    await transporter.sendMail({ from: smtp.from, to, subject, text, html });
    return;
  }
  sentMessages.push({ to, subject, text });
  if (sentMessages.length > 20) sentMessages.shift();
  if (config.nodeEnv !== 'test') console.log(`\n[email not configured] "${subject}" for ${to}\n`);
};

export const sendPasswordResetEmail = async ({ to, name, link }) => {
  const subject = 'Reset your Heaven Apparel password';
  const text =
    `Hello ${name},\n\nWe received a request to reset your password. ` +
    `Open this link within 30 minutes to choose a new one:\n\n${link}\n\n` +
    'If you did not ask for this, you can ignore this email; your password will not change.\n\nHeaven Apparel';
  const html =
    `<p>Hello ${name},</p><p>We received a request to reset your password. Click the button within 30 minutes to choose a new one.</p>` +
    `<p><a href="${link}" style="background:#6B1D2A;color:#fff;padding:12px 22px;text-decoration:none;display:inline-block">Reset password</a></p>` +
    `<p>Or paste this link into your browser:<br>${link}</p>` +
    '<p>If you did not ask for this, you can ignore this email; your password will not change.</p><p>Heaven Apparel</p>';

  if (transporter) {
    await transporter.sendMail({ from: smtp.from, to, subject, text, html });
    return;
  }

  // Development fallback: show the link where the developer can see it
  sentMessages.push({ to, subject, link });
  if (sentMessages.length > 20) sentMessages.shift();
  // A reset link is a login credential: print it only on a developer's own machine, never into production logs
  if (config.nodeEnv === 'development') {
    console.log(`\n[email not configured] Password reset link for ${to}:\n${link}\n`);
  }
};
