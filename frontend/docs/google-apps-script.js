/**
 * Krishna Sports Academy — Free Google Sheets + Email Webhook (Google Apps Script)
 * --------------------------------------------------------------------------------
 * Paste this entire script into your Google Sheet:
 *   Extensions -> Apps Script -> Code.gs -> Save -> Deploy -> New deployment -> Web app
 *     - Execute as: Me
 *     - Who has access: Anyone
 * Copy the Web App URL into `.env.local` and Vercel env vars as:
 *   GOOGLE_SHEETS_WEBHOOK_URL=<your-web-app-url>
 *
 * Free quotas (Google MailApp):
 *   - Standard Gmail: 100 emails/day free
 *   - Google Workspace: 1,500 emails/day free
 */

var RECIPIENT_EMAIL = "admin@techyugam.com";
var SHEET_NAME = "Contact Inquiries";
var OPTIONAL_SHARED_SECRET = ""; // Match GOOGLE_SHEETS_WEBHOOK_SECRET if set

var HEADERS = [
  "Timestamp",
  "Inquiry ID",
  "Name",
  "Phone",
  "Email",
  "Subject",
  "Message",
  "Source",
  "Status",
];

function getOrCreateSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.getSheets()[0];
    sheet.setName(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length)
      .setFontWeight("bold")
      .setBackground("#0F1318")
      .setFontColor("#FFFFFF");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function escapeHtml_(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function doPost(e) {
  try {
    var payload = JSON.parse((e.postData && e.postData.contents) || "{}");

    if (OPTIONAL_SHARED_SECRET && payload.secret !== OPTIONAL_SHARED_SECRET) {
      return ContentService
        .createTextOutput(JSON.stringify({ ok: false, error: "Unauthorized webhook request." }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    var sheet = getOrCreateSheet_();
    var timestamp = payload.timestamp || new Date().toISOString();
    var inquiryId = payload.inquiryId || "INQ-" + new Date().getTime().toString().slice(-6);
    var name = String(payload.name || "").trim();
    var phone = String(payload.phone || "").trim();
    var email = String(payload.email || "").trim();
    var subject = String(payload.subject || "General Website Inquiry").trim();
    var message = String(payload.message || "").trim();
    var source = String(payload.source || "Website Contact Form").trim();
    var recipient = String(payload.recipientEmail || RECIPIENT_EMAIL).trim();

    sheet.appendRow([
      timestamp,
      inquiryId,
      name,
      phone,
      email,
      subject,
      message,
      source,
      "New",
    ]);

    var emailSent = false;
    if (payload.sendEmail !== false && recipient) {
      var htmlBody =
        '<div style="font-family:Arial,sans-serif;max-width:600px;border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;">' +
        '<div style="background:#0f1318;color:#fff;padding:18px 22px;border-bottom:4px solid #c81e2e;">' +
        '<h2 style="margin:0;font-size:18px;">Krishna Sports Academy</h2>' +
        '<p style="margin:4px 0 0;font-size:11px;color:#fbbf24;text-transform:uppercase;letter-spacing:1px;">New Contact Inquiry</p>' +
        '</div>' +
        '<div style="padding:20px 22px;font-size:14px;color:#1e293b;">' +
        '<p><strong>Inquiry ID:</strong> ' + escapeHtml_(inquiryId) + '</p>' +
        '<p><strong>Name:</strong> ' + escapeHtml_(name) + '</p>' +
        '<p><strong>Phone:</strong> ' + escapeHtml_(phone) + '</p>' +
        '<p><strong>Email:</strong> ' + escapeHtml_(email) + '</p>' +
        '<p><strong>Subject:</strong> ' + escapeHtml_(subject) + '</p>' +
        '<p><strong>Message:</strong><br/>' + escapeHtml_(message).replace(/\n/g, "<br/>") + '</p>' +
        '<p style="font-size:12px;color:#64748b;margin-top:16px;">Submitted: ' + escapeHtml_(timestamp) + '</p>' +
        '</div></div>';

      MailApp.sendEmail({
        to: recipient,
        replyTo: email || undefined,
        subject: "[KSA Inquiry " + inquiryId + "] " + subject,
        body:
          "New Contact Inquiry (" + inquiryId + ")\n" +
          "Name: " + name + "\n" +
          "Phone: " + phone + "\n" +
          "Email: " + email + "\n" +
          "Subject: " + subject + "\n\n" +
          message,
        htmlBody: htmlBody,
      });
      emailSent = true;
    }

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, inquiryId: inquiryId, emailSent: emailSent }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, service: "Krishna Sports Academy Contact Webhook" }))
    .setMimeType(ContentService.MimeType.JSON);
}
