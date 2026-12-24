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

function formatBytes_(bytes) {
  var b = Number(bytes || 0);
  if (!b) return "";
  if (b < 1024) return b + " B";
  if (b < 1024 * 1024) return (b / 1024).toFixed(1) + " KB";
  return (b / (1024 * 1024)).toFixed(2) + " MB";
}

function getFileBadge_(mimeType, fileName) {
  var t = String(mimeType || "").toLowerCase();
  var n = String(fileName || "").toLowerCase();
  if (t.indexOf("pdf") !== -1 || n.slice(-4) === ".pdf") {
    return { text: "PDF", bg: "#FEE2E2", fg: "#B91C1C", border: "#FECACA" };
  }
  if (t.indexOf("image/") === 0 || /\.(jpg|jpeg|png|webp)$/.test(n)) {
    return { text: "IMG", bg: "#DBEAFE", fg: "#1D4ED8", border: "#BFDBFE" };
  }
  return { text: "DOC", bg: "#E2E8F0", fg: "#334155", border: "#CBD5E1" };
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

  // Save any uploaded documents (base64 data URLs) and capture exact Drive links
  var uploadedFiles = [];
  for (var j = 0; j < (documents || []).length; j++) {
    var doc = documents[j];
    if (!doc) continue;
    if (doc.dataUrl && String(doc.dataUrl).indexOf("data:") === 0) {
      try {
        var parts = String(doc.dataUrl).split(",");
        if (parts.length === 2) {
          var mimeMatch = parts[0].match(/data:([^;]+);base64/);
          var contentType = (mimeMatch && mimeMatch[1]) || doc.type || "application/octet-stream";
          var bytes = Utilities.base64Decode(parts[1]);
          var fileName = sanitizeName_((doc.label || "doc") + "_" + (doc.name || "file"));
          var blob = Utilities.newBlob(bytes, contentType, fileName);
          var savedFile = recordFolder.createFile(blob);
          uploadedFiles.push({
            label: doc.label || "Document",
            name: doc.name || fileName,
            type: contentType,
            size: doc.size || bytes.length,
            url: savedFile.getUrl(),
          });
        }
      } catch (fileErr) {
        recordFolder.createFile(
          "upload-note.txt",
          "Could not save " + (doc.name || "file") + ": " + fileErr.message,
          MimeType.PLAIN_TEXT
        );
        uploadedFiles.push({
          label: doc.label || "Document",
          name: doc.name || "file",
          type: doc.type || "",
          size: doc.size || 0,
          url: "",
          error: fileErr.message,
        });
      }
    } else if (doc.name) {
      uploadedFiles.push({
        label: doc.label || "Document",
        name: doc.name,
        type: doc.type || "",
        size: doc.size || 0,
        url: "",
      });
    }
  }

  return {
    driveFolderUrl: recordFolder.getUrl(),
    uploadedFiles: uploadedFiles,
  };
}

function buildDocumentsHtml_(uploadedFiles, driveFolderUrl) {
  if (!uploadedFiles || uploadedFiles.length === 0) {
    return (
      '<div style="margin-top:20px;padding:14px 16px;background:#f8fafc;border:1px dashed #cbd5e1;border-radius:8px;font-size:13px;color:#64748b;">' +
      "No documents were attached with this application." +
      "</div>"
    );
  }

  var cards = "";
  for (var i = 0; i < uploadedFiles.length; i++) {
    var f = uploadedFiles[i];
    var badge = getFileBadge_(f.type, f.name);
    var sizeText = formatBytes_(f.size);
    var metaLine = escapeHtml_(f.name || "Attached file") + (sizeText ? " &bull; " + escapeHtml_(sizeText) : "");
    var actionCell = f.url
      ? '<a href="' +
        escapeHtml_(f.url) +
        '" target="_blank" style="display:inline-block;padding:7px 14px;background:#C81E2E;color:#FFFFFF;text-decoration:none;font-size:12px;font-weight:bold;border-radius:6px;white-space:nowrap;">View File &#8599;</a>'
      : '<span style="display:inline-block;padding:6px 12px;background:#F1F5F9;color:#64748B;font-size:11px;font-weight:bold;border-radius:6px;white-space:nowrap;">' +
        (f.error ? "Upload failed" : "Metadata only") +
        "</span>";

    cards +=
      '<tr><td style="padding:0 0 8px 0;">' +
      '<table role="presentation" style="width:100%;border-collapse:collapse;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:8px;">' +
      "<tr>" +
      '<td style="width:54px;padding:12px 0 12px 12px;vertical-align:middle;">' +
      '<div style="width:42px;height:42px;line-height:42px;text-align:center;border-radius:8px;font-size:11px;font-weight:bold;letter-spacing:0.5px;background:' +
      badge.bg +
      ";color:" +
      badge.fg +
      ";border:1px solid " +
      badge.border +
      ';">' +
      badge.text +
      "</div></td>" +
      '<td style="padding:12px 10px;vertical-align:middle;">' +
      '<div style="font-size:13px;font-weight:bold;color:#0F172A;line-height:1.3;">' +
      escapeHtml_(f.label || "Document") +
      "</div>" +
      '<div style="font-size:11px;color:#64748B;margin-top:2px;word-break:break-all;">' +
      metaLine +
      "</div></td>" +
      '<td style="padding:12px 12px 12px 6px;vertical-align:middle;text-align:right;width:115px;">' +
      actionCell +
      "</td></tr></table></td></tr>";
  }

  var folderLinkFooter = driveFolderUrl
    ? '<div style="margin-top:8px;text-align:right;">' +
      '<a href="' +
      escapeHtml_(driveFolderUrl) +
      '" target="_blank" style="display:inline-block;padding:8px 16px;background:#0F1318;color:#FFFFFF;text-decoration:none;font-size:12px;font-weight:bold;border-radius:6px;">Open Full Student Folder in Drive &#8599;</a>' +
      "</div>"
    : "";

  return (
    '<div style="margin-top:22px;padding:16px;background:#F8FAFC;border:1px solid #E2E8F0;border-left:4px solid #C81E2E;border-radius:8px;">' +
    '<div style="font-size:12px;font-weight:bold;text-transform:uppercase;letter-spacing:0.8px;color:#0F172A;margin-bottom:12px;">' +
    "&#128206; Uploaded Documents (" +
    uploadedFiles.length +
    ")</div>" +
    '<table role="presentation" style="width:100%;border-collapse:collapse;">' +
    cards +
    "</table>" +
    folderLinkFooter +
    "</div>"
  );
}

function sendNotificationEmail_(recipient, subject, fields, sheetTab, driveFolderUrl, replyTo, uploadedFiles, type) {
  var rowsHtml = "";
  var textLines = ["Sheet Tab: " + sheetTab, ""];

  var hasDocs = type === "admission" || (uploadedFiles && uploadedFiles.length > 0);
  for (var i = 0; i < (fields || []).length; i++) {
    var f = fields[i];
    // Skip raw inline "Documents" summary row when showing styled document cards below
    if (hasDocs && f.label === "Documents") continue;
    rowsHtml +=
      "<tr>" +
      '<td style="padding:9px 12px;font-weight:bold;width:155px;background:#f8fafc;border:1px solid #e2e8f0;vertical-align:top;color:#334155;">' +
      escapeHtml_(f.label) +
      "</td>" +
      '<td style="padding:9px 12px;border:1px solid #e2e8f0;white-space:pre-wrap;color:#0f172a;">' +
      escapeHtml_(f.value || "—") +
      "</td></tr>";
    textLines.push(f.label + ": " + (f.value || "—"));
  }

  var documentsHtml = "";
  if (hasDocs) {
    documentsHtml = buildDocumentsHtml_(uploadedFiles || [], driveFolderUrl);
    textLines.push("", "Uploaded Documents:");
    if (!uploadedFiles || uploadedFiles.length === 0) {
      textLines.push("- No documents attached");
    } else {
      for (var d = 0; d < uploadedFiles.length; d++) {
        var uf = uploadedFiles[d];
        textLines.push("- " + uf.label + " (" + uf.name + ")" + (uf.url ? ": " + uf.url : ""));
      }
    }
  }

  var driveBlock = "";
  if (driveFolderUrl && !hasDocs) {
    driveBlock =
      '<div style="margin:18px 0 0;padding:12px 14px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;font-size:13px;">' +
      '<strong>Google Drive Folder:</strong> <a href="' + escapeHtml_(driveFolderUrl) + '" style="color:#1d4ed8;font-weight:bold;text-decoration:none;">Open segregated folder &#8599;</a></div>';
    textLines.push("", "Google Drive Folder: " + driveFolderUrl);
  } else if (driveFolderUrl) {
    textLines.push("", "Full Google Drive Folder: " + driveFolderUrl);
  }

  var htmlBody =
    '<div style="font-family:Arial,sans-serif;max-width:650px;margin:0 auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;background:#ffffff;">' +
    '<div style="background:#0f1318;color:#fff;padding:20px 24px;border-bottom:4px solid #c81e2e;">' +
    '<h2 style="margin:0;font-size:20px;letter-spacing:0.4px;">Krishna Sports Academy</h2>' +
    '<p style="margin:5px 0 0;font-size:11px;color:#fbbf24;text-transform:uppercase;letter-spacing:1.2px;">Sheet Tab: ' +
    escapeHtml_(sheetTab) +
    "</p></div>" +
    '<div style="padding:22px 24px;font-size:13px;color:#1e293b;">' +
    '<table style="width:100%;border-collapse:collapse;">' +
    rowsHtml +
    "</table>" +
    documentsHtml +
    driveBlock +
    "</div>" +
    '<div style="background:#f1f5f9;padding:12px 24px;font-size:12px;color:#64748b;border-top:1px solid #e2e8f0;">' +
    (replyTo
      ? "Reply directly to this email to contact " + escapeHtml_(replyTo) + "."
      : "Automated notification from Krishna Sports Academy.") +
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
    var folderResult = createSegregatedSubmissionFolder_(
      folderCategory,
      uniqueId,
      personName,
      fields,
      documents
    );
    var driveFolderUrl = folderResult.driveFolderUrl;
    var uploadedFiles = folderResult.uploadedFiles || [];

    // 2. Append row to the matching Sheet Tab (auto-creates tab if it's a brand new CMS course)
    var sheet;
    if (type === "admission") {
      var docsCell = uploadedFiles.length > 0
        ? uploadedFiles.map(function (uf) {
            return uf.label + ": " + uf.name + (uf.url ? " (" + uf.url + ")" : "");
          }).join("\n")
        : (rec.documentsSummary || "No documents attached");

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
        asPlainText_(docsCell),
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

    // 3. Send email notification to tyrion.mastermind@gmail.com (with styled document cards + Drive links!)
    var emailSent = false;
    if (payload.sendEmail !== false && recipient) {
      sendNotificationEmail_(
        recipient,
        payload.emailSubject || ("[KSA " + sheetTab + " " + uniqueId + "] " + (personName || "")),
        fields,
        sheetTab,
        driveFolderUrl,
        rec.email,
        uploadedFiles,
        type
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
          uploadedFiles: uploadedFiles,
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
