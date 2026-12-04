import nodemailer from "nodemailer";
import { BUSINESS } from "@/data/business";

// Requests by email (app/api/request), once DELIVER is on (lib/leads).
// Server-side secrets, from .env.local here and the host's Environment
// Variables live:
//
//   EMAIL_USER       the Gmail account it's sent from
//   EMAIL_PASS       that account's Gmail app password
//   RECEIVER_EMAIL   where it's delivered (else BUSINESS.email)

export const emailConfigured = () =>
  Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASS && (process.env.RECEIVER_EMAIL || BUSINESS.email));

// Form values go into the email's HTML, so they're escaped.
const escapeHtml = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char],
  );

// An email to the shop: a heading and `text`, with `replyTo` the visitor and
// any `attachments` ({ filename, content }). Throws if it couldn't be sent.
export async function sendShopEmail({ subject, heading, text, replyTo, attachments }) {
  const transporter = nodemailer.createTransport({
    service: "Gmail",
    // Google shows app passwords in groups of four; with or without the
    // spaces, it's the same password
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS.replace(/\s+/g, "") },
  });
  await transporter.sendMail({
    from: `"${BUSINESS.name} Website" <${process.env.EMAIL_USER}>`,
    ...(replyTo ? { replyTo } : {}),
    to: process.env.RECEIVER_EMAIL || BUSINESS.email,
    subject,
    text,
    attachments,
    html: `
  <div style="font-family: Arial, sans-serif; background-color: #f6f3ee; padding: 32px; border-radius: 12px; max-width: 640px; margin: auto; color: #141414;">
    <p style="margin: 0; font-size: 12px; text-transform: uppercase; letter-spacing: 2px; color: #c8282e; text-align: center;">${escapeHtml(BUSINESS.name)} · Website</p>
    <h1 style="margin: 8px 0 24px; font-size: 24px; font-weight: 700; color: #141414; text-align: center;">${escapeHtml(heading)}</h1>
    <div style="background-color: #fff; padding: 24px; border-radius: 8px; border: 1px solid #e3ddd2; font-size: 15px; line-height: 1.7; white-space: pre-wrap;">${escapeHtml(text)}</div>
    <p style="margin-top: 28px; text-align: center; font-size: 12px; color: #6e6960;">Sent from the ${escapeHtml(BUSINESS.name)} website</p>
  </div>`,
  });
}
