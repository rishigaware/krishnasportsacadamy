import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

export const runtime = "nodejs";

const DEFAULT_RECIPIENT = "admin@techyugam.com";

function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isValidEmail(email = "") {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function buildEmailHtml(inquiry) {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden;">
      <div style="background: #0f1318; color: #ffffff; padding: 20px 24px; border-bottom: 4px solid #c81e2e;">
        <h2 style="margin: 0; font-size: 20px; letter-spacing: 0.5px;">Krishna Sports Academy</h2>
        <p style="margin: 4px 0 0; font-size: 12px; color: #fbbf24; text-transform: uppercase; letter-spacing: 1.2px;">New Contact Form Inquiry</p>
      </div>
      <div style="padding: 24px; background: #ffffff; color: #1e293b;">
        <p style="margin: 0 0 16px; font-size: 14px;">You received a new inquiry from the website contact form:</p>
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr>
            <td style="padding: 8px 10px; font-weight: bold; width: 130px; background: #f8fafc; border: 1px solid #e2e8f0;">Inquiry ID</td>
            <td style="padding: 8px 10px; border: 1px solid #e2e8f0; font-family: monospace;">${escapeHtml(inquiry.inquiryId)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 10px; font-weight: bold; background: #f8fafc; border: 1px solid #e2e8f0;">Name</td>
            <td style="padding: 8px 10px; border: 1px solid #e2e8f0;">${escapeHtml(inquiry.name)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 10px; font-weight: bold; background: #f8fafc; border: 1px solid #e2e8f0;">Phone</td>
            <td style="padding: 8px 10px; border: 1px solid #e2e8f0;">${escapeHtml(inquiry.phone)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 10px; font-weight: bold; background: #f8fafc; border: 1px solid #e2e8f0;">Email</td>
            <td style="padding: 8px 10px; border: 1px solid #e2e8f0;"><a href="mailto:${escapeHtml(inquiry.email)}">${escapeHtml(inquiry.email)}</a></td>
          </tr>
          <tr>
            <td style="padding: 8px 10px; font-weight: bold; background: #f8fafc; border: 1px solid #e2e8f0;">Subject</td>
            <td style="padding: 8px 10px; border: 1px solid #e2e8f0;">${escapeHtml(inquiry.subject)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 10px; font-weight: bold; background: #f8fafc; border: 1px solid #e2e8f0; vertical-align: top;">Message</td>
            <td style="padding: 8px 10px; border: 1px solid #e2e8f0; white-space: pre-wrap;">${escapeHtml(inquiry.message)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 10px; font-weight: bold; background: #f8fafc; border: 1px solid #e2e8f0;">Submitted At</td>
            <td style="padding: 8px 10px; border: 1px solid #e2e8f0;">${escapeHtml(inquiry.timestamp)}</td>
          </tr>
        </table>
      </div>
      <div style="background: #f1f5f9; padding: 12px 24px; font-size: 12px; color: #64748b;">
        Reply directly to this email to reach ${escapeHtml(inquiry.name)} (${escapeHtml(inquiry.email)}).
      </div>
    </div>
  `;
}

async function sendViaSmtp(inquiry, recipient) {
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || 465);
  const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : port === 465;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!user || !pass) return { attempted: false, ok: false };

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM || `"Krishna Sports Academy" <${user}>`,
    to: recipient,
    replyTo: inquiry.email,
    subject: `[KSA Inquiry ${inquiry.inquiryId}] ${inquiry.subject}`,
    text: [
      `New Contact Inquiry (${inquiry.inquiryId})`,
      `Name: ${inquiry.name}`,
      `Phone: ${inquiry.phone}`,
      `Email: ${inquiry.email}`,
      `Subject: ${inquiry.subject}`,
      `Submitted: ${inquiry.timestamp}`,
      "",
      inquiry.message,
    ].join("\n"),
    html: buildEmailHtml(inquiry),
  });

  return { attempted: true, ok: true, provider: "smtp" };
}

async function sendViaWeb3Forms(inquiry, recipient) {
  const accessKey = process.env.WEB3FORMS_ACCESS_KEY;
  if (!accessKey) return { attempted: false, ok: false };

  const res = await fetch("https://api.web3forms.com/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      access_key: accessKey,
      subject: `[KSA Inquiry ${inquiry.inquiryId}] ${inquiry.subject}`,
      from_name: "Krishna Sports Academy Website",
      replyto: inquiry.email,
      to_email: recipient,
      inquiry_id: inquiry.inquiryId,
      name: inquiry.name,
      phone: inquiry.phone,
      email: inquiry.email,
      message: inquiry.message,
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === false) {
    throw new Error(data.message || "Web3Forms email delivery failed.");
  }
  return { attempted: true, ok: true, provider: "web3forms" };
}

async function sendViaFormSubmit(inquiry, recipient) {
  if (process.env.FORMSUBMIT_ENABLED !== "true") {
    return { attempted: false, ok: false };
  }
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://krishnasportsacademy.in";
  const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(recipient)}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Referer: siteUrl,
      Origin: siteUrl,
    },
    body: JSON.stringify({
      _subject: `[KSA Inquiry ${inquiry.inquiryId}] ${inquiry.subject}`,
      _replyto: inquiry.email,
      _template: "table",
      "Inquiry ID": inquiry.inquiryId,
      Name: inquiry.name,
      Phone: inquiry.phone,
      Email: inquiry.email,
      Subject: inquiry.subject,
      Message: inquiry.message,
      Submitted: inquiry.timestamp,
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === "false" || data.success === false) {
    throw new Error(data.message || "FormSubmit email delivery failed.");
  }
  return { attempted: true, ok: true, provider: "formsubmit" };
}

async function saveToGoogleSheets(inquiry, recipient, sendEmailViaScript) {
  const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  if (!webhookUrl) return { attempted: false, ok: false, emailSentByScript: false };

  const res = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    redirect: "follow",
    body: JSON.stringify({
      ...inquiry,
      recipientEmail: recipient,
      sendEmail: sendEmailViaScript,
      secret: process.env.GOOGLE_SHEETS_WEBHOOK_SECRET || "",
    }),
  });

  const text = await res.text();
  let data = {};
  try {
    data = JSON.parse(text);
  } catch {
    // Apps Script sometimes returns plain text/HTML if deployment access is wrong
  }

  if (!res.ok || data.ok === false) {
    throw new Error(data.error || "Google Sheets webhook rejected the request.");
  }

  return {
    attempted: true,
    ok: true,
    emailSentByScript: Boolean(data.emailSent),
  };
}

export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ ok: false, error: "Invalid request payload." }, { status: 400 });
    }

    // Simple honeypot check against bots
    if (body.website) {
      return NextResponse.json({ ok: true, id: `INQ-SKIPPED`, emailSent: false, sheetSaved: false });
    }

    const name = String(body.name || "").trim();
    const phone = String(body.phone || "").trim();
    const email = String(body.email || "").trim();
    const subject = String(body.subject || "General Website Inquiry").trim() || "General Website Inquiry";
    const message = String(body.message || "").trim();

    if (!name || !phone || !email || !message) {
      return NextResponse.json(
        { ok: false, error: "Name, phone, email, and message are required." },
        { status: 400 }
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { ok: false, error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    const recipient = process.env.CONTACT_RECIPIENT_EMAIL || DEFAULT_RECIPIENT;
    const inquiry = {
      inquiryId: `INQ-${Date.now().toString().slice(-6)}`,
      timestamp: new Date().toISOString(),
      name,
      phone,
      email,
      subject,
      message,
      source: "Krishna Sports Academy Website (/contact)",
    };

    const errors = [];
    let emailSent = false;
    let emailProvider = null;

    // 1. Try configured dedicated free email provider (SMTP -> Web3Forms -> FormSubmit)
    const emailSenders = [sendViaSmtp, sendViaWeb3Forms, sendViaFormSubmit];
    for (const sender of emailSenders) {
      try {
        const result = await sender(inquiry, recipient);
        if (result.attempted && result.ok) {
          emailSent = true;
          emailProvider = result.provider;
          break;
        }
      } catch (err) {
        errors.push(`Email (${sender.name}): ${err.message}`);
      }
    }

    // 2. Store in Google Sheets via Apps Script webhook
    // If no dedicated email provider sent the email, allow Apps Script MailApp to send it for free!
    let sheetSaved = false;
    const shouldEmailViaScript =
      !emailSent && process.env.SEND_EMAIL_VIA_APPS_SCRIPT !== "false";

    try {
      const sheetRes = await saveToGoogleSheets(inquiry, recipient, shouldEmailViaScript);
      if (sheetRes.attempted && sheetRes.ok) {
        sheetSaved = true;
        if (sheetRes.emailSentByScript) {
          emailSent = true;
          emailProvider = "google-apps-script";
        }
      }
    } catch (err) {
      errors.push(`Google Sheets: ${err.message}`);
    }

    const hasAnyConfig = Boolean(
      (process.env.SMTP_USER && process.env.SMTP_PASS) ||
        process.env.WEB3FORMS_ACCESS_KEY ||
        process.env.FORMSUBMIT_ENABLED === "true" ||
        process.env.GOOGLE_SHEETS_WEBHOOK_URL
    );

    if (!hasAnyConfig) {
      return NextResponse.json({
        ok: true,
        id: inquiry.inquiryId,
        recipient,
        emailSent: false,
        sheetSaved: false,
        configured: false,
        message:
          "Inquiry validated in demo mode. Configure GOOGLE_SHEETS_WEBHOOK_URL and/or an email provider in .env.local or Vercel to enable live delivery to " +
          recipient +
          ".",
      });
    }

    if (!emailSent && !sheetSaved) {
      return NextResponse.json(
        {
          ok: false,
          error: "Could not deliver inquiry. " + (errors.join(" | ") || "Please check server configuration."),
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      id: inquiry.inquiryId,
      recipient,
      emailSent,
      emailProvider,
      sheetSaved,
      configured: true,
      warnings: errors.length > 0 ? errors : undefined,
      message: "Inquiry submitted successfully.",
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Unexpected server error." },
      { status: 500 }
    );
  }
}
