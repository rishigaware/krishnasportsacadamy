import nodemailer from "nodemailer";

const DEFAULT_RECIPIENT = "tyrion.mastermind@gmail.com";

export function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function isValidEmail(email = "") {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
}

export function getDateStamp() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}${m}${day}`;
}

export function generateUniqueId(prefix = "REQ") {
  const date = getDateStamp();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${date}-${num}${rand}`;
}

export function resolveCourseSheetTab(course = "") {
  const normalized = String(course || "").trim().toLowerCase();
  if (normalized === "karate") return "Karate";
  if (normalized === "taekwondo") return "Taekwondo";
  if (normalized === "both" || normalized.includes("dual")) return "Both (Dual Track)";
  // Sanitize any future custom CMS course name for Google Sheets tab & Drive folder naming
  const cleaned = String(course || "General Admissions")
    .replace(/[\\/?*[\]:]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 60);
  return cleaned || "General Admissions";
}

function buildEmailHtml({ title, badge, uniqueId, sheetTab, fields, driveFolderUrl, replyEmail, replyName }) {
  const rowsHtml = fields
    .map(
      (f) => `
        <tr>
          <td style="padding: 8px 10px; font-weight: bold; width: 155px; background: #f8fafc; border: 1px solid #e2e8f0; vertical-align: top;">${escapeHtml(f.label)}</td>
          <td style="padding: 8px 10px; border: 1px solid #e2e8f0; white-space: pre-wrap;">${f.isLink && f.value ? `<a href="${escapeHtml(f.href || f.value)}">${escapeHtml(f.value)}</a>` : escapeHtml(f.value || "—")}</td>
        </tr>
      `
    )
    .join("");

  const driveHtml = driveFolderUrl
    ? `<p style="margin: 16px 0 0; padding: 12px; background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 6px; font-size: 13px;">
         <strong>Google Drive Folder:</strong> <a href="${escapeHtml(driveFolderUrl)}">Open segregated folder for ${escapeHtml(uniqueId)}</a>
       </p>`
    : "";

  return `
    <div style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden;">
      <div style="background: #0f1318; color: #ffffff; padding: 20px 24px; border-bottom: 4px solid #c81e2e;">
        <h2 style="margin: 0; font-size: 20px; letter-spacing: 0.5px;">Krishna Sports Academy</h2>
        <p style="margin: 4px 0 0; font-size: 12px; color: #fbbf24; text-transform: uppercase; letter-spacing: 1.2px;">${escapeHtml(badge)}</p>
      </div>
      <div style="padding: 24px; background: #ffffff; color: #1e293b;">
        <p style="margin: 0 0 14px; font-size: 14px;">${escapeHtml(title)} (Sheet Tab: <strong>${escapeHtml(sheetTab)}</strong>)</p>
        <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
          ${rowsHtml}
        </table>
        ${driveHtml}
      </div>
      <div style="background: #f1f5f9; padding: 12px 24px; font-size: 12px; color: #64748b;">
        ${replyEmail ? `Reply directly to this email to reach ${escapeHtml(replyName || replyEmail)} (${escapeHtml(replyEmail)}).` : "Automated notification from Krishna Sports Academy."}
      </div>
    </div>
  `;
}

function buildEmailText({ title, sheetTab, fields, driveFolderUrl }) {
  const lines = [title, `Sheet Tab: ${sheetTab}`, ""];
  for (const f of fields) {
    lines.push(`${f.label}: ${f.value || "—"}`);
  }
  if (driveFolderUrl) {
    lines.push("", `Google Drive Folder: ${driveFolderUrl}`);
  }
  return lines.join("\n");
}

async function sendViaSmtp({ emailSubject, emailHtml, emailText, replyTo, recipient }) {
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
    replyTo: replyTo || undefined,
    subject: emailSubject,
    text: emailText,
    html: emailHtml,
  });

  return { attempted: true, ok: true, provider: "smtp" };
}

async function sendViaWeb3Forms({ emailSubject, fields, replyTo, recipient }) {
  const accessKey = process.env.WEB3FORMS_ACCESS_KEY;
  if (!accessKey) return { attempted: false, ok: false };

  const payload = {
    access_key: accessKey,
    subject: emailSubject,
    from_name: "Krishna Sports Academy Website",
    replyto: replyTo || undefined,
    to_email: recipient,
  };
  for (const f of fields) {
    payload[f.label] = f.value || "—";
  }

  const res = await fetch("https://api.web3forms.com/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === false) {
    throw new Error(data.message || "Web3Forms email delivery failed.");
  }
  return { attempted: true, ok: true, provider: "web3forms" };
}

async function sendViaFormSubmit({ emailSubject, fields, replyTo, recipient }) {
  if (process.env.FORMSUBMIT_ENABLED !== "true") return { attempted: false, ok: false };
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://krishnasportsacademy.in";
  const payload = {
    _subject: emailSubject,
    _replyto: replyTo || undefined,
    _template: "table",
  };
  for (const f of fields) {
    payload[f.label] = f.value || "—";
  }
  const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(recipient)}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Referer: siteUrl,
      Origin: siteUrl,
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === "false" || data.success === false) {
    throw new Error(data.message || "FormSubmit email delivery failed.");
  }
  return { attempted: true, ok: true, provider: "formsubmit" };
}

function hasDedicatedEmailConfig() {
  return Boolean(
    (process.env.SMTP_USER && process.env.SMTP_PASS) ||
      process.env.WEB3FORMS_ACCESS_KEY ||
      process.env.FORMSUBMIT_ENABLED === "true"
  );
}

/**
 * Unified server-side dispatcher for ALL forms (Contact + Karate/Taekwondo/Both admissions).
 * 1) Sends data to Google Apps Script webhook -> creates segregated Drive folder + appends row to tab
 * 2) Sends email notification to tyrion.mastermind@gmail.com (with zero duplicates)
 */
export async function dispatchSubmission({
  type, // "contact" | "admission"
  uniqueId,
  sheetTab,
  folderCategory,
  emailSubject,
  emailBadge,
  emailTitle,
  replyTo,
  replyName,
  fields,
  rowData,
  documents = [],
}) {
  const recipient = process.env.CONTACT_RECIPIENT_EMAIL || DEFAULT_RECIPIENT;
  const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  const dedicatedEmailConfigured = hasDedicatedEmailConfig();

  const errors = [];
  let sheetSaved = false;
  let driveFolderUrl = "";
  let emailSent = false;
  let emailProvider = null;

  // Let Apps Script send the email ONLY when no dedicated SMTP/Web3Forms/FormSubmit is configured
  // (advantage: Apps Script email includes the newly created Google Drive folder link automatically!)
  const sendEmailViaAppsScript =
    !dedicatedEmailConfigured && process.env.SEND_EMAIL_VIA_APPS_SCRIPT !== "false";

  if (webhookUrl) {
    try {
      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        redirect: "follow",
        body: JSON.stringify({
          type,
          uniqueId,
          sheetTab,
          folderCategory: folderCategory || sheetTab,
          record: rowData,
          fields,
          documents,
          recipientEmail: recipient,
          emailSubject,
          sendEmail: sendEmailViaAppsScript,
          secret: process.env.GOOGLE_SHEETS_WEBHOOK_SECRET || "",
        }),
      });
      const text = await res.text();
      let data = {};
      try {
        data = JSON.parse(text);
      } catch {
        // leave empty if HTML response from misconfigured deployment permissions
      }
      if (!res.ok || data.ok === false) {
        throw new Error(data.error || "Google Sheets webhook rejected the request.");
      }
      sheetSaved = true;
      driveFolderUrl = data.driveFolderUrl || "";
      if (data.emailSent) {
        emailSent = true;
        emailProvider = "google-apps-script";
      }
    } catch (err) {
      errors.push(`Google Sheets/Drive: ${err.message}`);
    }
  }

  // If dedicated email provider is configured (or Apps Script didn't send email), try dedicated providers
  if (!emailSent) {
    const emailHtml = buildEmailHtml({
      title: emailTitle,
      badge: emailBadge,
      uniqueId,
      sheetTab,
      fields,
      driveFolderUrl,
      replyEmail: replyTo,
      replyName,
    });
    const emailText = buildEmailText({ title: emailTitle, sheetTab, fields, driveFolderUrl });

    const senders = [
      () => sendViaSmtp({ emailSubject, emailHtml, emailText, replyTo, recipient }),
      () => sendViaWeb3Forms({ emailSubject, fields, replyTo, recipient }),
      () => sendViaFormSubmit({ emailSubject, fields, replyTo, recipient }),
    ];

    for (const run of senders) {
      try {
        const result = await run();
        if (result.attempted && result.ok) {
          emailSent = true;
          emailProvider = result.provider;
          break;
        }
      } catch (err) {
        errors.push(`Email delivery: ${err.message}`);
      }
    }
  }

  const configured = Boolean(webhookUrl || dedicatedEmailConfigured);

  return {
    ok: !configured || emailSent || sheetSaved,
    id: uniqueId,
    sheetTab,
    folderCategory: folderCategory || sheetTab,
    driveFolderUrl,
    recipient,
    emailSent,
    emailProvider,
    sheetSaved,
    driveSaved: Boolean(driveFolderUrl),
    configured,
    warnings: errors.length > 0 ? errors : undefined,
    message: !configured
      ? `Validated in demo mode (${sheetTab} tab). Configure GOOGLE_SHEETS_WEBHOOK_URL and/or an email provider in .env.local or Vercel to enable live Sheets, Drive folder segregation, and emails to ${recipient}.`
      : "Submission processed successfully.",
  };
}
