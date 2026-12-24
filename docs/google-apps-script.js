/**
 * Krishna Sports Academy — Unified Google Sheets + Drive Folder Segregation + Email Webhook
 * ------------------------------------------------------------------------------------------
 * One single free Google Apps Script handles:
 *   1) Contact Form Inquiries     -> Tab: "Contact Inquiries" | Drive: .../Contact Inquiries/<ID> - <Name>
 *   2) Karate Admissions          -> Tab: "Karate"            | Drive: .../Karate/<ID> - <Student>
 *   3) Taekwondo Admissions       -> Tab: "Taekwondo"         | Drive: .../Taekwondo/<ID> - <Student>
 *   4) Dual Track Admissions      -> Tab: "Both (Dual Track)" | Drive: .../Both (Dual Track)/<ID> - <Student>
 *   5) Any future custom course   -> Auto-creates a matching Sheet Tab + Drive Subfolder!
 *
 * SETUP:
 *   Open Google Sheet -> Extensions -> Apps Script -> paste this into Code.gs -> Save
 *   Deploy -> New deployment -> Web app -> Execute as: Me -> Who has access: Anyone
 *   Paste the /exec URL into `.env.local` and Vercel as GOOGLE_SHEETS_WEBHOOK_URL.
 *
 * FREE MAIL QUOTAS (Google MailApp):
 *   - Standard Gmail: 100 emails/day free
 *   - Google Workspace: 1,500 emails/day free
 */

var RECIPIENT_EMAIL = "tyrion.mastermind@gmail.com";
var ROOT_DRIVE_FOLDER_NAME = "Krishna Sports Academy - Submissions";
var OPTIONAL_SHARED_SECRET = ""; // Match GOOGLE_SHEETS_WEBHOOK_SECRET if set

var CONTACT_HEADERS = [
  "Timestamp",
  "Inquiry ID",
  "Name",
  "Phone",
  "Email",
  "Subject",
  "Message",
  "Source",
  "Status",
  "Drive Folder URL",
];

var ADMISSION_HEADERS = [
  "Timestamp",
  "Application ID",
  "Student Name",
  "Date of Birth",
  "Gender",
  "Parent/Guardian",
  "Phone",
  "Alt Phone",
  "Email",
  "Address",
  "Course",
  "Preferred Batch",
  "Experience",
  "Medical Info",
  "Message",
  "Documents",
  "Drive Folder URL",
  "Status",
];

function sanitizeName_(str) {
  return String(str || "")
    .replace(/[\\/?*[\]:<>|"]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 70);
}

/**
 * Prevent Google Sheets from treating phone numbers like "+91..." as formulas
 * (and defend against spreadsheet formula injection).
 */
function asPlainText_(val) {
  var str = String(val === null || val === undefined ? "" : val);
  if (/^[=+\-@\t\r]/.test(str)) {
    return "'" + str;
  }
  return str;
}

function escapeHtml_(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getOrCreateTab_(tabName, headers) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var safeTab = sanitizeName_(tabName) || "General";
  var sheet = ss.getSheetByName(safeTab);
  if (!sheet) {
    sheet = ss.insertSheet(safeTab);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length)
      .setFontWeight("bold")
      .setBackground("#0F1318")
      .setFontColor("#FFFFFF")
      .setHorizontalAlignment("center");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function getOrCreateFolder_(parent, folderName) {
  var safeName = sanitizeName_(folderName) || "Untitled";
  var existing = parent.getFoldersByName(safeName);
  if (existing.hasNext()) return existing.next();
  return parent.createFolder(safeName);
}

function createSegregatedSubmissionFolder_(categoryName, uniqueId, personName, fields, documents) {
  var root = getOrCreateFolder_(DriveApp.getRootFolder(), ROOT_DRIVE_FOLDER_NAME);
  var categoryFolder = getOrCreateFolder_(root, categoryName);
  var recordFolderName = sanitizeName_(uniqueId + " - " + (personName || "Submission"));
  var recordFolder = categoryFolder.createFolder(recordFolderName);

  // Save a readable summary file inside the unique submission folder
  var lines = [
    "Krishna Sports Academy — Segregated Submission Record",
    "Category / Tab: " + categoryName,
    "Unique ID: " + uniqueId,
    "------------------------------------------------------------",
  ];
  for (var i = 0; i < (fields || []).length; i++) {
    lines.push(fields[i].label + ": " + (fields[i].value || "—"));
  }
  recordFolder.createFile("submission-details.txt", lines.join("\n"), MimeType.PLAIN_TEXT);

  // Save any uploaded documents (base64 data URLs) into this unique folder
  for (var j = 0; j < (documents || []).length; j++) {
    var doc = documents[j];
    if (doc && doc.dataUrl && String(doc.dataUrl).indexOf("data:") === 0) {
      try {
        var parts = String(doc.dataUrl).split(",");
        if (parts.length === 2) {
          var mimeMatch = parts[0].match(/data:([^;]+);base64/);
          var contentType = (mimeMatch && mimeMatch[1]) || doc.type || "application/octet-stream";
          var bytes = Utilities.base64Decode(parts[1]);
          var fileName = sanitizeName_((doc.label || "doc") + "_" + (doc.name || "file"));
          var blob = Utilities.newBlob(bytes, contentType, fileName);
          recordFolder.createFile(blob);
        }
      } catch (fileErr) {
        // Record error note without aborting sheet append
        recordFolder.createFile(
          "upload-note.txt",
          "Could not save " + (doc.name || "file") + ": " + fileErr.message,
          MimeType.PLAIN_TEXT
        );
      }
    }
  }

  return recordFolder.getUrl();
}

function sendNotificationEmail_(recipient, subject, fields, sheetTab, driveFolderUrl, replyTo) {
  var rowsHtml = "";
  var textLines = ["Sheet Tab: " + sheetTab, ""];

  for (var i = 0; i < (fields || []).length; i++) {
    var f = fields[i];
    rowsHtml +=
      "<tr>" +
      '<td style="padding:8px 10px;font-weight:bold;width:155px;background:#f8fafc;border:1px solid #e2e8f0;vertical-align:top;">' +
      escapeHtml_(f.label) +
      "</td>" +
      '<td style="padding:8px 10px;border:1px solid #e2e8f0;white-space:pre-wrap;">' +
      escapeHtml_(f.value || "—") +
      "</td></tr>";
    textLines.push(f.label + ": " + (f.value || "—"));
  }

  var driveBlock = "";
  if (driveFolderUrl) {
    driveBlock =
      '<p style="margin:16px 0 0;padding:12px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:6px;font-size:13px;">' +
      '<strong>Google Drive Folder:</strong> <a href="' + escapeHtml_(driveFolderUrl) + '">Open segregated folder</a></p>';
    textLines.push("", "Google Drive Folder: " + driveFolderUrl);
  }

  var htmlBody =
    '<div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;">' +
    '<div style="background:#0f1318;color:#fff;padding:18px 22px;border-bottom:4px solid #c81e2e;">' +
    '<h2 style="margin:0;font-size:18px;">Krishna Sports Academy</h2>' +
    '<p style="margin:4px 0 0;font-size:11px;color:#fbbf24;text-transform:uppercase;letter-spacing:1px;">Sheet Tab: ' +
    escapeHtml_(sheetTab) +
    "</p></div>" +
    '<div style="padding:20px 22px;font-size:13px;color:#1e293b;">' +
    '<table style="width:100%;border-collapse:collapse;">' +
    rowsHtml +
    "</table>" +
    driveBlock +
    "</div></div>";

  MailApp.sendEmail({
    to: recipient,
    replyTo: replyTo || undefined,
    subject: subject,
    body: textLines.join("\n"),
    htmlBody: htmlBody,
  });
}

function doPost(e) {
  try {
    var payload = JSON.parse((e.postData && e.postData.contents) || "{}");

    if (OPTIONAL_SHARED_SECRET && payload.secret !== OPTIONAL_SHARED_SECRET) {
      return ContentService
        .createTextOutput(JSON.stringify({ ok: false, error: "Unauthorized webhook request." }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    var type = String(payload.type || "contact");
    var uniqueId = String(payload.uniqueId || "REQ-" + new Date().getTime());
    var sheetTab = String(payload.sheetTab || (type === "admission" ? "Karate" : "Contact Inquiries"));
    var folderCategory = String(payload.folderCategory || sheetTab);
    var rec = payload.record || {};
    var fields = payload.fields || [];
    var documents = payload.documents || [];
    var recipient = String(payload.recipientEmail || RECIPIENT_EMAIL).trim();
    var personName = type === "admission" ? rec.studentName : rec.name;

    // 1. Create unique segregated folder inside Google Drive under Root -> Course/Contact Category -> UniqueID - Name
    var driveFolderUrl = createSegregatedSubmissionFolder_(
      folderCategory,
      uniqueId,
      personName,
      fields,
      documents
    );

    // 2. Append row to the matching Sheet Tab (auto-creates tab if it's a brand new CMS course)
    var sheet;
    if (type === "admission") {
      sheet = getOrCreateTab_(sheetTab, ADMISSION_HEADERS);
      sheet.appendRow([
        rec.timestamp || new Date().toISOString(),
        uniqueId,
        asPlainText_(rec.studentName || ""),
        asPlainText_(rec.dateOfBirth || ""),
        asPlainText_(rec.gender || ""),
        asPlainText_(rec.parentName || ""),
        asPlainText_(rec.phone || ""),
        asPlainText_(rec.altPhone || ""),
        asPlainText_(rec.email || ""),
        asPlainText_(rec.address || ""),
        asPlainText_(rec.course || sheetTab),
        asPlainText_(rec.preferredBatch || ""),
        asPlainText_(rec.experience || "Beginner"),
        asPlainText_(rec.medicalInfo || "None"),
        asPlainText_(rec.message || ""),
        asPlainText_(rec.documentsSummary || "No documents attached"),
        driveFolderUrl,
        rec.status || "New",
      ]);
    } else {
      sheet = getOrCreateTab_(sheetTab, CONTACT_HEADERS);
      sheet.appendRow([
        rec.timestamp || new Date().toISOString(),
        uniqueId,
        asPlainText_(rec.name || ""),
        asPlainText_(rec.phone || ""),
        asPlainText_(rec.email || ""),
        asPlainText_(rec.subject || "General Website Inquiry"),
        asPlainText_(rec.message || ""),
        asPlainText_(rec.source || "Website Contact Form"),
        rec.status || "New",
        driveFolderUrl,
      ]);
    }

    // 3. Send email notification to tyrion.mastermind@gmail.com (includes clickable Drive folder link!)
    var emailSent = false;
    if (payload.sendEmail !== false && recipient) {
      sendNotificationEmail_(
        recipient,
        payload.emailSubject || ("[KSA " + sheetTab + " " + uniqueId + "] " + (personName || "")),
        fields,
        sheetTab,
        driveFolderUrl,
        rec.email
      );
      emailSent = true;
    }

    return ContentService
      .createTextOutput(
        JSON.stringify({
          ok: true,
          uniqueId: uniqueId,
          sheetTab: sheetTab,
          driveFolderUrl: driveFolderUrl,
          emailSent: emailSent,
        })
      )
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  return ContentService
    .createTextOutput(
      JSON.stringify({ ok: true, service: "Krishna Sports Academy Unified Webhook (Sheets + Drive + Email)" })
    )
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Optional 1-click setup helper:
 * Select "setupFoldersAndTabs" in the Apps Script toolbar and click Run
 * to pre-create the root Drive folder, all course subfolders, and all Sheet tabs right now.
 */
function setupFoldersAndTabs() {
  var root = getOrCreateFolder_(DriveApp.getRootFolder(), ROOT_DRIVE_FOLDER_NAME);
  var categories = ["Contact Inquiries", "Karate", "Taekwondo", "Both (Dual Track)"];
  for (var i = 0; i < categories.length; i++) {
    getOrCreateFolder_(root, categories[i]);
    if (categories[i] === "Contact Inquiries") {
      getOrCreateTab_(categories[i], CONTACT_HEADERS);
    } else {
      getOrCreateTab_(categories[i], ADMISSION_HEADERS);
    }
  }
  Logger.log("Setup complete! Root Drive Folder URL: " + root.getUrl());
}
