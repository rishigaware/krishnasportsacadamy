import nodemailer from "nodemailer";
import { getServerAccountEmail } from "@/config/accountConfig";
import { callSheetsDb, isSheetsDbConfigured } from "@/lib/sheetsDb";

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

function formatFileBytes(bytes) {
  const b = Number(bytes || 0);
  if (!b) return "";
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / (1024 * 1024)).toFixed(2)} MB`;
}

function getFileBadge(mimeType = "", fileName = "") {
  const t = String(mimeType).toLowerCase();
  const n = String(fileName).toLowerCase();
  if (t.includes("pdf") || n.endsWith(".pdf")) {
    return { text: "PDF", bg: "#FEE2E2", fg: "#B91C1C", border: "#FECACA" };
  }
  if (t.startsWith("image/") || /\.(jpg|jpeg|png|webp)$/.test(n)) {
    return { text: "IMG", bg: "#DBEAFE", fg: "#1D4ED8", border: "#BFDBFE" };
  }
  return { text: "DOC", bg: "#E2E8F0", fg: "#334155", border: "#CBD5E1" };
}

function buildDocumentsSectionHtml(uploadedFiles = [], driveFolderUrl = "") {
  if (!uploadedFiles.length) {
    return `
      <div style="margin-top:20px;padding:14px 16px;background:#f8fafc;border:1px dashed #cbd5e1;border-radius:8px;font-size:13px;color:#64748b;">
        No documents were attached with this application.
      </div>
    `;
  }

  const cards = uploadedFiles
    .map((f) => {
      const badge = getFileBadge(f.type, f.name);
      const sizeText = formatFileBytes(f.size);
      const meta = `${escapeHtml(f.name || "Attached file")}${sizeText ? ` &bull; ${escapeHtml(sizeText)}` : ""}`;
      const action = f.url
        ? `<a href="${escapeHtml(f.url)}" target="_blank" style="display:inline-block;padding:7px 14px;background:#C81E2E;color:#FFFFFF;text-decoration:none;font-size:12px;font-weight:bold;border-radius:6px;white-space:nowrap;">View File &#8599;</a>`
        : `<span style="display:inline-block;padding:6px 12px;background:#F1F5F9;color:#64748B;font-size:11px;font-weight:bold;border-radius:6px;white-space:nowrap;">Metadata only</span>`;

      return `
        <tr>
          <td style="padding:0 0 8px 0;">
            <table role="presentation" style="width:100%;border-collapse:collapse;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:8px;">
              <tr>
                <td style="width:54px;padding:12px 0 12px 12px;vertical-align:middle;">
                  <div style="width:42px;height:42px;line-height:42px;text-align:center;border-radius:8px;font-size:11px;font-weight:bold;letter-spacing:0.5px;background:${badge.bg};color:${badge.fg};border:1px solid ${badge.border};">
                    ${badge.text}
                  </div>
                </td>
                <td style="padding:12px 10px;vertical-align:middle;">
                  <div style="font-size:13px;font-weight:bold;color:#0F172A;line-height:1.3;">${escapeHtml(f.label || "Document")}</div>
                  <div style="font-size:11px;color:#64748B;margin-top:2px;word-break:break-all;">${meta}</div>
                </td>
                <td style="padding:12px 12px 12px 6px;vertical-align:middle;text-align:right;width:115px;">
                  ${action}
                </td>
              </tr>
            </table>
          </td>
        </tr>
      `;
    })
    .join("");

  const folderBtn = driveFolderUrl
    ? `<div style="margin-top:8px;text-align:right;">
         <a href="${escapeHtml(driveFolderUrl)}" target="_blank" style="display:inline-block;padding:8px 16px;background:#0F1318;color:#FFFFFF;text-decoration:none;font-size:12px;font-weight:bold;border-radius:6px;">Open Application Folder in Drive &#8599;</a>
       </div>`
    : "";

  return `
    <div style="margin-top:22px;padding:16px;background:#F8FAFC;border:1px solid #E2E8F0;border-left:4px solid #C81E2E;border-radius:8px;">
      <div style="font-size:12px;font-weight:bold;text-transform:uppercase;letter-spacing:0.8px;color:#0F172A;margin-bottom:12px;">
        &#128206; Uploaded Documents (${uploadedFiles.length})
      </div>
      <table role="presentation" style="width:100%;border-collapse:collapse;">
        ${cards}
      </table>
      ${folderBtn}
    </div>
  `;
}

function buildEmailHtml({ title, badge, uniqueId, sheetTab, fields, driveFolderUrl, replyEmail, replyName, uploadedFiles = [], type = "contact" }) {
  const showDocCards = type === "admission" || uploadedFiles.length > 0;
  const rowsHtml = fields
    .filter((f) => !(showDocCards && f.label === "Documents"))
    .map(
      (f) => `
        <tr>
          <td style="padding: 9px 12px; font-weight: bold; width: 155px; background: #f8fafc; border: 1px solid #e2e8f0; vertical-align: top; color: #334155;">${escapeHtml(f.label)}</td>
          <td style="padding: 9px 12px; border: 1px solid #e2e8f0; white-space: pre-wrap; color: #0f172a;">${f.isLink && f.value ? `<a href="${escapeHtml(f.href || f.value)}">${escapeHtml(f.value)}</a>` : escapeHtml(f.value || "—")}</td>
        </tr>
      `
    )
    .join("");

  const docsHtml = showDocCards ? buildDocumentsSectionHtml(uploadedFiles, driveFolderUrl) : "";

  const driveHtml =
    driveFolderUrl && !showDocCards
      ? `<div style="margin: 18px 0 0; padding: 12px 14px; background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; font-size: 13px;">
           <strong>Google Drive Folder:</strong> <a href="${escapeHtml(driveFolderUrl)}" style="color: #1d4ed8; font-weight: bold; text-decoration: none;">Open Application Folder (${escapeHtml(uniqueId)}) &#8599;</a>
         </div>`
      : "";

  return `
    <div style="font-family: Arial, sans-serif; max-width: 650px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; background: #ffffff;">
      <div style="background: #0f1318; color: #ffffff; padding: 20px 24px; border-bottom: 4px solid #c81e2e;">
        <h2 style="margin: 0; font-size: 20px; letter-spacing: 0.4px;">Krishna Sports Academy</h2>
        <p style="margin: 5px 0 0; font-size: 11px; color: #fbbf24; text-transform: uppercase; letter-spacing: 1.2px;">${escapeHtml(badge)}</p>
      </div>
      <div style="padding: 22px 24px; background: #ffffff; color: #1e293b;">
        <p style="margin: 0 0 14px; font-size: 14px;">${escapeHtml(title)} (Sheet Tab: <strong>${escapeHtml(sheetTab)}</strong>)</p>
        <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
          ${rowsHtml}
        </table>
        ${docsHtml}
        ${driveHtml}
      </div>
      <div style="background: #f1f5f9; padding: 12px 24px; font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0;">
        ${replyEmail ? `Reply directly to this email to reach ${escapeHtml(replyName || replyEmail)} (${escapeHtml(replyEmail)}).` : "Automated notification from Krishna Sports Academy."}
      </div>
    </div>
  `;
}

function buildEmailText({ title, sheetTab, fields, driveFolderUrl, uploadedFiles = [] }) {
  const lines = [title, `Sheet Tab: ${sheetTab}`, ""];
  for (const f of fields) {
    if (uploadedFiles.length > 0 && f.label === "Documents") continue;
    lines.push(`${f.label}: ${f.value || "—"}`);
  }
  if (uploadedFiles.length > 0) {
    lines.push("", "Uploaded Documents:");
    for (const u of uploadedFiles) {
      lines.push(`- ${u.label} (${u.name})${u.url ? `: ${u.url}` : ""}`);
    }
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
 * 1) Sends data to Google Apps Script webhook -> creates organized Drive folder + appends row to tab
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
  let recipient = getServerAccountEmail();
  if (isSheetsDbConfigured()) {
    try {
      const authCfg = await callSheetsDb("getAdminAuth");
      if (authCfg?.recipientEmail) recipient = String(authCfg.recipientEmail).trim();
    } catch {
      // Fallback to config/env default if Apps Script isn't updated yet
    }
  }
  const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  const dedicatedEmailConfigured = hasDedicatedEmailConfig();

  const errors = [];
  let sheetSaved = false;
  let driveFolderUrl = "";
  let uploadedFiles = [];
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
      uploadedFiles = Array.isArray(data.uploadedFiles) ? data.uploadedFiles : [];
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
    const fallbackDocs =
      uploadedFiles.length > 0
        ? uploadedFiles
        : documents.map((d) => ({
            label: d.label,
            name: d.name,
            type: d.type,
            size: d.size,
            url: "",
          }));

    const emailHtml = buildEmailHtml({
      title: emailTitle,
      badge: emailBadge,
      uniqueId,
      sheetTab,
      fields,
      driveFolderUrl,
      replyEmail: replyTo,
      replyName,
      uploadedFiles: fallbackDocs,
      type,
    });
    const emailText = buildEmailText({
      title: emailTitle,
      sheetTab,
      fields,
      driveFolderUrl,
      uploadedFiles: fallbackDocs,
    });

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
    uploadedFiles,
    recipient,
    emailSent,
    emailProvider,
    sheetSaved,
    driveSaved: Boolean(driveFolderUrl),
    configured,
    warnings: errors.length > 0 ? errors : undefined,
    message: !configured
      ? `Validated in demo mode (${sheetTab} tab). Configure GOOGLE_SHEETS_WEBHOOK_URL and/or an email provider in .env.local or Vercel to enable live Sheets, Drive folders, and emails to ${recipient}.`
      : "Submission processed successfully.",
  };
}
