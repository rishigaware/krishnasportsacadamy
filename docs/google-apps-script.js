/**
 * Krishna Sports Academy — COMPLETE Google Sheets + Google Drive + Email Backend Bridge
 * ------------------------------------------------------------------------------------------
 * Single free Google Apps Script backing your Next.js App Router API routes on Vercel.
 * NO MongoDB, NO PostgreSQL, NO Supabase, NO Firebase — 100% Google Sheets + Google Drive.
 *
 * DATABASE TABS (same Google Sheet):
 *   - Contact Inquiries   (contact form submissions)
 *   - Karate              (Karate course admissions)
 *   - Taekwondo           (Taekwondo course admissions)
 *   - Both (Dual Track)   (Dual-discipline course admissions)
 *   - CMS_Data            (key/value JSON rows per CMS section — avoids 50k char limit!)
 *   - Theme_Config        (published + draft theme JSON)
 *   - Activity_Log        (admin audit log)
 *   - Admin_Profile       (Super Admin display profile — never stores passwords!)
 *
 * GOOGLE DRIVE FOLDERS:
 *   Krishna Sports Academy - Submissions/
 *     ├── Contact Inquiries/<INQ-ID> - <Name>/
 *     ├── Karate/<KSA-ID> - <Student>/
 *     ├── Taekwondo/<KSA-ID> - <Student>/
 *     ├── Both (Dual Track)/<KSA-ID> - <Student>/
 *     └── Website Assets/ (publicly viewable CMS images uploaded via /api/upload)
 *
 * SETUP / UPDATE:
 *   Google Sheet -> Extensions -> Apps Script -> paste into Code.gs -> Save
 *   Deploy -> Manage deployments -> Edit -> Version: New version -> Deploy
 *   (or New deployment -> Web app -> Execute as: Me -> Who has access: Anyone)
 */

var RECIPIENT_EMAIL = "tyrion.mastermind@gmail.com";
var ROOT_DRIVE_FOLDER_NAME = "Krishna Sports Academy - Submissions";
var WEBSITE_ASSETS_FOLDER_NAME = "Website Assets";
var OPTIONAL_SHARED_SECRET = ""; // Match GOOGLE_SHEETS_WEBHOOK_SECRET in Vercel if set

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
  "Internal Notes",
];

var KV_HEADERS = ["key", "value_json", "updated_at", "updated_by"];
var CRED_HEADERS = ["key", "value", "updated_at"];
var ADMIN_USERS_HEADERS = [
  "username",
  "display_name",
  "role",
  "password_hash",
  "status",
  "created_at",
  "updated_at",
];
var ACTIVITY_HEADERS = ["id", "type", "title", "detail", "timestamp"];

var SYSTEM_TABS = {
  "Contact Inquiries": true,
  "CMS_Data": true,
  "Theme_Config": true,
  "Activity_Log": true,
  "Admin_Profile": true,
  "Admin_Credentials": true,
  "Admin_Users": true,
};

function sanitizeName_(str) {
  return String(str || "")
    .replace(/[\\/?*[\]:<>|"]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 70);
}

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

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function getOrCreateTab_(tabName, headers) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var safeTab = sanitizeName_(tabName) || "General";
  var sheet = ss.getSheetByName(safeTab);
  if (!sheet) {
    sheet = ss.insertSheet(safeTab);
  }
  if (sheet.getLastRow() === 0 && headers && headers.length) {
    sheet.appendRow(headers);
    sheet
      .getRange(1, 1, 1, headers.length)
      .setFontWeight("bold")
      .setBackground("#0F1318")
      .setFontColor("#FFFFFF")
      .setHorizontalAlignment("center");
    sheet.setFrozenRows(1);
  } else if (headers && headers.length && sheet.getLastColumn() < headers.length) {
    // Ensure newly added trailing columns (like Internal Notes) exist
    for (var c = sheet.getLastColumn(); c < headers.length; c++) {
      sheet.getRange(1, c + 1).setValue(headers[c]).setFontWeight("bold").setBackground("#0F1318").setFontColor("#FFFFFF");
    }
  }
  return sheet;
}

function getOrCreateFolder_(parent, folderName) {
  var safeName = sanitizeName_(folderName) || "Untitled";
  var existing = parent.getFoldersByName(safeName);
  if (existing.hasNext()) return existing.next();
  return parent.createFolder(safeName);
}

function readCredentialsTable_() {
  var sheet = getOrCreateTab_("Admin_Credentials", CRED_HEADERS);
  var lastRow = sheet.getLastRow();
  var creds = {};
  if (lastRow < 2) return creds;
  var values = sheet.getRange(2, 1, lastRow - 1, 2).getValues();
  for (var i = 0; i < values.length; i++) {
    var k = String(values[i][0] || "").trim();
    if (!k) continue;
    creds[k] = String(values[i][1] || "").trim();
  }
  return creds;
}

function upsertCredentials_(entriesObj) {
  var sheet = getOrCreateTab_("Admin_Credentials", CRED_HEADERS);
  var lastRow = sheet.getLastRow();
  var existingKeys = {};
  if (lastRow >= 2) {
    var keyCol = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
    for (var i = 0; i < keyCol.length; i++) {
      var k = String(keyCol[i][0] || "").trim();
      if (k) existingKeys[k] = i + 2;
    }
  }
  var now = new Date().toISOString();
  var keys = Object.keys(entriesObj || {});
  for (var j = 0; j < keys.length; j++) {
    var key = keys[j];
    var val = asPlainText_(entriesObj[key]);
    var rowNum = existingKeys[key];
    if (rowNum) {
      sheet.getRange(rowNum, 2, 1, 2).setValues([[val, now]]);
    } else {
      sheet.appendRow([key, val, now]);
    }
  }
  return now;
}

/* -------------------------------------------------------------------------- */
/* Basic Admin Users Helpers (Admin_Users tab — managed by Super Admin)       */
/* -------------------------------------------------------------------------- */

function listAdminUsers_(includeHashes) {
  var sheet = getOrCreateTab_("Admin_Users", ADMIN_USERS_HEADERS);
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  var values = sheet.getRange(2, 1, lastRow - 1, ADMIN_USERS_HEADERS.length).getValues();
  var users = [];
  for (var i = 0; i < values.length; i++) {
    var r = values[i];
    var username = String(r[0] || "").trim().toLowerCase();
    if (!username) continue;
    var item = {
      username: username,
      displayName: String(r[1] || username).trim(),
      role: String(r[2] || "admin").trim().toLowerCase(),
      status: String(r[4] || "active").trim().toLowerCase(),
      createdAt: r[5] ? String(r[5]) : "",
      updatedAt: r[6] ? String(r[6]) : "",
    };
    if (includeHashes) {
      item.passwordHash = String(r[3] || "").trim();
    }
    users.push(item);
  }
  return users;
}

function upsertAdminUser_(userObj, updatedBy) {
  var sheet = getOrCreateTab_("Admin_Users", ADMIN_USERS_HEADERS);
  var username = String(userObj.username || "").trim().toLowerCase();
  if (!username) throw new Error("Username is required.");
  var lastRow = sheet.getLastRow();
  var rowNum = -1;
  var existing = null;
  if (lastRow >= 2) {
    var values = sheet.getRange(2, 1, lastRow - 1, ADMIN_USERS_HEADERS.length).getValues();
    for (var i = 0; i < values.length; i++) {
      if (String(values[i][0] || "").trim().toLowerCase() === username) {
        rowNum = i + 2;
        existing = values[i];
        break;
      }
    }
  }
  var now = new Date().toISOString();
  var displayName =
    userObj.displayName !== undefined
      ? String(userObj.displayName || username).trim()
      : existing
      ? String(existing[1] || username)
      : username;
  var role = "admin";
  var passwordHash =
    userObj.passwordHash !== undefined && String(userObj.passwordHash).trim() !== ""
      ? String(userObj.passwordHash).trim()
      : existing
      ? String(existing[3] || "").trim()
      : "";
  var status =
    userObj.status !== undefined
      ? String(userObj.status).trim().toLowerCase() === "disabled"
        ? "disabled"
        : "active"
      : existing
      ? String(existing[4] || "active").trim().toLowerCase()
      : "active";
  var createdAt = existing && existing[5] ? String(existing[5]) : now;

  var rowValues = [
    asPlainText_(username),
    asPlainText_(displayName),
    role,
    asPlainText_(passwordHash),
    status,
    createdAt,
    now,
  ];
  if (rowNum > 0) {
    sheet.getRange(rowNum, 1, 1, ADMIN_USERS_HEADERS.length).setValues([rowValues]);
    appendActivity_("auth", "Admin user updated", username + " (" + status + ") by " + (updatedBy || "superadmin"));
  } else {
    if (!passwordHash) throw new Error("Password is required for a new admin user.");
    sheet.appendRow(rowValues);
    appendActivity_("auth", "Basic admin created", username + " added by " + (updatedBy || "superadmin"));
  }
  return {
    username: username,
    displayName: displayName,
    role: role,
    status: status,
    createdAt: createdAt,
    updatedAt: now,
  };
}

function deleteAdminUser_(username, updatedBy) {
  var sheet = getOrCreateTab_("Admin_Users", ADMIN_USERS_HEADERS);
  var target = String(username || "").trim().toLowerCase();
  if (!target) throw new Error("Username is required.");
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return false;
  var col = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (var i = 0; i < col.length; i++) {
    if (String(col[i][0] || "").trim().toLowerCase() === target) {
      sheet.deleteRow(i + 2);
      appendActivity_("auth", "Basic admin deleted", target + " removed by " + (updatedBy || "superadmin"));
      return true;
    }
  }
  return false;
}

/* -------------------------------------------------------------------------- */
/* Key-Value Table Helpers (CMS_Data, Theme_Config, Admin_Profile)            */
/* -------------------------------------------------------------------------- */

function readKvTable_(tabName) {
  var sheet = getOrCreateTab_(tabName, KV_HEADERS);
  var lastRow = sheet.getLastRow();
  var map = {};
  var latestUpdatedAt = null;
  if (lastRow < 2) return { map: map, updatedAt: null };

  var values = sheet.getRange(2, 1, lastRow - 1, 4).getValues();
  for (var i = 0; i < values.length; i++) {
    var k = String(values[i][0] || "").trim();
    if (!k) continue;
    var raw = String(values[i][1] || "{}");
    var updated = values[i][2] ? String(values[i][2]) : null;
    try {
      map[k] = JSON.parse(raw);
    } catch (e) {
      map[k] = null;
    }
    if (updated && (!latestUpdatedAt || updated > latestUpdatedAt)) {
      latestUpdatedAt = updated;
    }
  }
  return { map: map, updatedAt: latestUpdatedAt };
}

function upsertKvEntries_(tabName, entriesObj, updatedBy) {
  var sheet = getOrCreateTab_(tabName, KV_HEADERS);
  var lastRow = sheet.getLastRow();
  var existingKeys = {};
  if (lastRow >= 2) {
    var keyCol = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
    for (var i = 0; i < keyCol.length; i++) {
      var existingKey = String(keyCol[i][0] || "").trim();
      if (existingKey) existingKeys[existingKey] = i + 2;
    }
  }

  var now = new Date().toISOString();
  var keys = Object.keys(entriesObj || {});
  for (var j = 0; j < keys.length; j++) {
    var key = keys[j];
    var serialized = JSON.stringify(entriesObj[key]);
    if (serialized.length > 49000) {
      throw new Error(
        "Section '" + key + "' exceeds Google Sheets cell limit (49KB). Upload large images via Google Drive instead of inline base64."
      );
    }
    var rowNum = existingKeys[key];
    if (rowNum) {
      sheet.getRange(rowNum, 2, 1, 3).setValues([[serialized, now, String(updatedBy || "admin")]]);
    } else {
      sheet.appendRow([key, serialized, now, String(updatedBy || "admin")]);
    }
  }
  return now;
}

function clearKvTable_(tabName) {
  var sheet = getOrCreateTab_(tabName, KV_HEADERS);
  var lastRow = sheet.getLastRow();
  if (lastRow >= 2) {
    sheet.deleteRows(2, lastRow - 1);
  }
}

/* -------------------------------------------------------------------------- */
/* Activity Log Helpers                                                       */
/* -------------------------------------------------------------------------- */

function appendActivity_(type, title, detail) {
  var sheet = getOrCreateTab_("Activity_Log", ACTIVITY_HEADERS);
  var id = "act-" + new Date().getTime().toString(36) + "-" + Math.random().toString(36).slice(2, 6);
  var now = new Date().toISOString();
  sheet.appendRow([id, String(type || "system"), String(title || ""), String(detail || ""), now]);
  return { id: id, type: type, title: title, detail: detail, timestamp: now };
}

function listActivities_(limit) {
  var sheet = getOrCreateTab_("Activity_Log", ACTIVITY_HEADERS);
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  var count = Math.min(limit || 30, lastRow - 1);
  var startRow = Math.max(2, lastRow - count + 1);
  var values = sheet.getRange(startRow, 1, lastRow - startRow + 1, 5).getValues();
  var list = [];
  for (var i = values.length - 1; i >= 0; i--) {
    list.push({
      id: String(values[i][0] || ""),
      type: String(values[i][1] || "system"),
      title: String(values[i][2] || ""),
      detail: String(values[i][3] || ""),
      timestamp: String(values[i][4] || ""),
    });
  }
  return list;
}

/* -------------------------------------------------------------------------- */
/* Admissions CRUD Helpers Across All Course Tabs                             */
/* -------------------------------------------------------------------------- */

function parseDocumentsCell_(raw) {
  var text = String(raw || "").trim();
  if (!text || text.toLowerCase().indexOf("no documents") === 0) return [];
  var lines = text.split("\n");
  var docs = [];
  for (var i = 0; i < lines.length; i++) {
    var line = lines[i].trim();
    if (!line) continue;
    var urlMatch = line.match(/\((https?:\/\/[^)]+)\)\s*$/);
    var url = urlMatch ? urlMatch[1] : "";
    var clean = urlMatch ? line.slice(0, urlMatch.index).trim() : line;
    var colonIdx = clean.indexOf(":");
    var label = colonIdx > 0 ? clean.slice(0, colonIdx).trim() : "Document";
    var name = colonIdx > 0 ? clean.slice(colonIdx + 1).trim() : clean;
    docs.push({
      id: "doc-" + (i + 1),
      label: label,
      name: name,
      type: /\.pdf$/i.test(name) ? "application/pdf" : "image/jpeg",
      size: 0,
      url: url,
      isDemoAsset: Boolean(url),
    });
  }
  return docs;
}

function getAllAdmissions_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheets = ss.getSheets();
  var admissions = [];

  for (var s = 0; s < sheets.length; s++) {
    var sh = sheets[s];
    var tabName = sh.getName();
    if (SYSTEM_TABS[tabName]) continue;
    var lastRow = sh.getLastRow();
    if (lastRow < 2) continue;

    var cols = Math.max(19, sh.getLastColumn());
    var rows = sh.getRange(2, 1, lastRow - 1, cols).getValues();
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      var appId = String(r[1] || "").trim();
      if (!appId) continue;
      admissions.push({
        id: appId,
        applicationId: appId,
        submittedAt: r[0] ? String(r[0]) : "",
        studentName: String(r[2] || ""),
        dateOfBirth: String(r[3] || ""),
        gender: String(r[4] || ""),
        parentName: String(r[5] || ""),
        phone: String(r[6] || ""),
        altPhone: String(r[7] || ""),
        email: String(r[8] || ""),
        address: String(r[9] || ""),
        course: String(r[10] || tabName),
        preferredBatch: String(r[11] || ""),
        experience: String(r[12] || "Beginner"),
        medicalInfo: String(r[13] || "None"),
        message: String(r[14] || ""),
        documents: parseDocumentsCell_(r[15]),
        driveFolderUrl: String(r[16] || ""),
        status: String(r[17] || "New"),
        internalNotes: String(r[18] || ""),
        sheetTab: tabName,
      });
    }
  }

  admissions.sort(function (a, b) {
    return String(b.submittedAt).localeCompare(String(a.submittedAt));
  });
  return admissions;
}

function findAdmissionRow_(applicationId) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheets = ss.getSheets();
  var target = String(applicationId || "").trim();
  for (var s = 0; s < sheets.length; s++) {
    var sh = sheets[s];
    if (SYSTEM_TABS[sh.getName()]) continue;
    var lastRow = sh.getLastRow();
    if (lastRow < 2) continue;
    var idCol = sh.getRange(2, 2, lastRow - 1, 1).getValues();
    for (var i = 0; i < idCol.length; i++) {
      if (String(idCol[i][0] || "").trim() === target) {
        return { sheet: sh, rowNum: i + 2, tabName: sh.getName() };
      }
    }
  }
  return null;
}

/* -------------------------------------------------------------------------- */
/* Google Drive Folder & Asset Upload Helpers                                 */
/* -------------------------------------------------------------------------- */

function uploadPublicAsset_(fileName, contentType, dataUrl) {
  var root = getOrCreateFolder_(DriveApp.getRootFolder(), ROOT_DRIVE_FOLDER_NAME);
  var assetsFolder = getOrCreateFolder_(root, WEBSITE_ASSETS_FOLDER_NAME);
  var parts = String(dataUrl || "").split(",");
  if (parts.length !== 2) throw new Error("Invalid base64 data URL.");
  var mimeMatch = parts[0].match(/data:([^;]+);base64/);
  var mime = (mimeMatch && mimeMatch[1]) || contentType || "image/jpeg";
  var bytes = Utilities.base64Decode(parts[1]);
  var safeName = new Date().getTime() + "_" + sanitizeName_(fileName || "asset.jpg");
  var file = assetsFolder.createFile(Utilities.newBlob(bytes, mime, safeName));
  // Make CMS website asset viewable so all public website visitors can see the image
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  var id = file.getId();
  return {
    fileId: id,
    name: safeName,
    url: "https://drive.google.com/thumbnail?id=" + id + "&sz=w1600",
    viewUrl: file.getUrl(),
  };
}

function createSubmissionFolder_(categoryName, uniqueId, personName, fields, documents) {
  var root = getOrCreateFolder_(DriveApp.getRootFolder(), ROOT_DRIVE_FOLDER_NAME);
  var categoryFolder = getOrCreateFolder_(root, categoryName);
  var recordFolderName = sanitizeName_(uniqueId + " - " + (personName || "Submission"));
  var recordFolder = categoryFolder.createFolder(recordFolderName);

  var lines = [
    "Krishna Sports Academy — Official Submission Record",
    "Category / Tab: " + categoryName,
    "Unique ID: " + uniqueId,
    "------------------------------------------------------------",
  ];
  for (var i = 0; i < (fields || []).length; i++) {
    lines.push(fields[i].label + ": " + (fields[i].value || "—"));
  }
  recordFolder.createFile("submission-details.txt", lines.join("\n"), MimeType.PLAIN_TEXT);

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
          var savedFile = recordFolder.createFile(Utilities.newBlob(bytes, contentType, fileName));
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

/* -------------------------------------------------------------------------- */
/* HTML Email Builder (With Styled Document Cards & Direct Drive Links)       */
/* -------------------------------------------------------------------------- */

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
      '" target="_blank" style="display:inline-block;padding:8px 16px;background:#0F1318;color:#FFFFFF;text-decoration:none;font-size:12px;font-weight:bold;border-radius:6px;">Open Application Folder in Drive &#8599;</a>' +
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
      '<strong>Google Drive Folder:</strong> <a href="' + escapeHtml_(driveFolderUrl) + '" style="color:#1d4ed8;font-weight:bold;text-decoration:none;">Open Application Folder &#8599;</a></div>';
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

/* -------------------------------------------------------------------------- */
/* HTTP Router (doPost & doGet)                                               */
/* -------------------------------------------------------------------------- */

function doPost(e) {
  try {
    var payload = JSON.parse((e.postData && e.postData.contents) || "{}");

    if (OPTIONAL_SHARED_SECRET && payload.secret !== OPTIONAL_SHARED_SECRET) {
      return jsonResponse_({ ok: false, error: "Unauthorized webhook request." });
    }

    var action = String(payload.action || payload.type || "contact");

    // --- CMS CRUD ---
    if (action === "getCms") {
      var cmsRead = readKvTable_("CMS_Data");
      return jsonResponse_({ ok: true, data: cmsRead.map, updatedAt: cmsRead.updatedAt });
    }
    if (action === "saveCms") {
      var cmsTs = upsertKvEntries_("CMS_Data", payload.sections || {}, payload.updatedBy);
      appendActivity_("cms", "Website CMS published", "Updated live content by " + (payload.updatedBy || "Super Admin"));
      return jsonResponse_({ ok: true, updatedAt: cmsTs });
    }
    if (action === "resetCms") {
      clearKvTable_("CMS_Data");
      appendActivity_("cms", "CMS reset to defaults", "Reset by " + (payload.updatedBy || "Super Admin"));
      return jsonResponse_({ ok: true });
    }

    // --- Theme CRUD ---
    if (action === "getTheme") {
      var themeRead = readKvTable_("Theme_Config");
      return jsonResponse_({ ok: true, data: themeRead.map.published || null, draft: themeRead.map.draft || null, updatedAt: themeRead.updatedAt });
    }
    if (action === "saveTheme") {
      var entry = {};
      entry[payload.slot === "draft" ? "draft" : "published"] = payload.theme;
      var themeTs = upsertKvEntries_("Theme_Config", entry, payload.updatedBy);
      if (payload.slot !== "draft") {
        appendActivity_("theme", "Theme published live", "Active theme set to " + ((payload.theme && payload.theme.name) || "Custom"));
      }
      return jsonResponse_({ ok: true, updatedAt: themeTs });
    }
    if (action === "resetTheme") {
      clearKvTable_("Theme_Config");
      appendActivity_("theme", "Theme reset to default", "Reset by " + (payload.updatedBy || "Super Admin"));
      return jsonResponse_({ ok: true });
    }

    // --- Admin Credentials (configured strictly in private Google Sheet) ---
    if (action === "getAdminAuth") {
      var creds = readCredentialsTable_();
      return jsonResponse_({
        ok: true,
        adminEmail: creds.admin_email || "superadmin",
        adminPassword: creds.admin_password || "",
        recipientEmail: creds.recipient_email || RECIPIENT_EMAIL,
      });
    }
    if (action === "saveAdminAuth") {
      var toUpdate = {};
      if (payload.adminEmail !== undefined) toUpdate.admin_email = String(payload.adminEmail).trim();
      if (payload.adminPassword !== undefined) toUpdate.admin_password = String(payload.adminPassword);
      if (payload.recipientEmail !== undefined) toUpdate.recipient_email = String(payload.recipientEmail).trim();
      upsertCredentials_(toUpdate);
      appendActivity_("auth", "Admin credentials updated", "Updated in Admin_Credentials sheet tab");
      return jsonResponse_({ ok: true });
    }

    // --- Basic Admin Users CRUD (Super Admin manages read-only admins) ---
    if (action === "listAdminUsers") {
      return jsonResponse_({
        ok: true,
        users: listAdminUsers_(Boolean(payload.includeHashes)),
      });
    }
    if (action === "saveAdminUser") {
      var savedUser = upsertAdminUser_(payload.user || payload, payload.updatedBy);
      return jsonResponse_({ ok: true, user: savedUser });
    }
    if (action === "deleteAdminUser") {
      var removed = deleteAdminUser_(payload.username, payload.updatedBy);
      if (!removed) return jsonResponse_({ ok: false, error: "Admin user not found." });
      return jsonResponse_({ ok: true, username: payload.username });
    }

    // --- Admin Profile ---
    if (action === "getAdminProfile") {
      var prof = readKvTable_("Admin_Profile");
      return jsonResponse_({ ok: true, data: prof.map.superAdmin || null });
    }
    if (action === "saveAdminProfile") {
      upsertKvEntries_("Admin_Profile", { superAdmin: payload.profile || {} }, payload.updatedBy);
      return jsonResponse_({ ok: true, data: payload.profile });
    }

    // --- Asset Upload (CMS images -> Google Drive Website Assets) ---
    if (action === "uploadAsset") {
      var uploaded = uploadPublicAsset_(payload.fileName, payload.contentType, payload.dataUrl);
      return jsonResponse_({ ok: true, file: uploaded });
    }

    // --- Admissions Management ---
    if (action === "getAdmissions") {
      return jsonResponse_({
        ok: true,
        admissions: getAllAdmissions_(),
        activities: listActivities_(30),
      });
    }
    if (action === "updateAdmission") {
      var found = findAdmissionRow_(payload.applicationId);
      if (!found) return jsonResponse_({ ok: false, error: "Admission record not found." });
      // Ensure column 19 (Internal Notes) header exists
      if (found.sheet.getLastColumn() < ADMISSION_HEADERS.length) {
        found.sheet
          .getRange(1, ADMISSION_HEADERS.length)
          .setValue("Internal Notes")
          .setFontWeight("bold")
          .setBackground("#0F1318")
          .setFontColor("#FFFFFF");
      }
      if (payload.status !== undefined) {
        found.sheet.getRange(found.rowNum, 18).setValue(String(payload.status));
        appendActivity_("status", "Application marked " + payload.status, payload.applicationId + " updated by " + (payload.updatedBy || "Super Admin"));
      }
      if (payload.internalNotes !== undefined) {
        found.sheet.getRange(found.rowNum, 19).setValue(asPlainText_(payload.internalNotes));
      }
      return jsonResponse_({ ok: true, applicationId: payload.applicationId, sheetTab: found.tabName });
    }
    if (action === "deleteAdmission") {
      var delFound = findAdmissionRow_(payload.applicationId);
      if (!delFound) return jsonResponse_({ ok: false, error: "Admission record not found." });
      delFound.sheet.deleteRow(delFound.rowNum);
      appendActivity_("admission", "Application deleted", payload.applicationId + " removed from " + delFound.tabName);
      return jsonResponse_({ ok: true, applicationId: payload.applicationId });
    }

    // --- System Email (e.g., Forgot Password notice) ---
    if (action === "sendEmail") {
      MailApp.sendEmail({
        to: payload.to || RECIPIENT_EMAIL,
        subject: payload.subject || "[Krishna Sports Academy] Notification",
        body: payload.text || "",
        htmlBody: payload.html || undefined,
      });
      return jsonResponse_({ ok: true, emailSent: true });
    }

    // --- Contact & Course Admission Submissions (existing pipeline) ---
    if (action !== "contact" && action !== "admission") {
      return jsonResponse_({
        ok: false,
        error: "Unknown action: " + action,
      });
    }
    var type = action === "admission" ? "admission" : "contact";
    var uniqueId = String(payload.uniqueId || "REQ-" + new Date().getTime());
    var sheetTab = String(payload.sheetTab || (type === "admission" ? "Karate" : "Contact Inquiries"));
    var folderCategory = String(payload.folderCategory || sheetTab);
    var rec = payload.record || {};
    var fields = payload.fields || [];
    var documents = payload.documents || [];
    var credsFallback = readCredentialsTable_();
    var recipient = String(
      payload.recipientEmail || credsFallback.recipient_email || credsFallback.admin_email || RECIPIENT_EMAIL
    ).trim();
    var personName = type === "admission" ? rec.studentName : rec.name;

    var folderResult = createSubmissionFolder_(
      folderCategory,
      uniqueId,
      personName,
      fields,
      documents
    );
    var driveFolderUrl = folderResult.driveFolderUrl;
    var uploadedFiles = folderResult.uploadedFiles || [];

    var sheet;
    if (type === "admission") {
      var docsCell =
        uploadedFiles.length > 0
          ? uploadedFiles
              .map(function (uf) {
                return uf.label + ": " + uf.name + (uf.url ? " (" + uf.url + ")" : "");
              })
              .join("\n")
          : rec.documentsSummary || "No documents attached";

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
        "",
      ]);
      appendActivity_("admission", "New " + sheetTab + " admission", (rec.studentName || "") + " (" + uniqueId + ")");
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
      appendActivity_("contact", "New contact inquiry", (rec.name || "") + " (" + uniqueId + ")");
    }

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

    return jsonResponse_({
      ok: true,
      uniqueId: uniqueId,
      sheetTab: sheetTab,
      driveFolderUrl: driveFolderUrl,
      uploadedFiles: uploadedFiles,
      emailSent: emailSent,
    });
  } catch (err) {
    return jsonResponse_({ ok: false, error: err.message });
  }
}

function doGet() {
  return jsonResponse_({
    ok: true,
    service: "Krishna Sports Academy Unified Backend Bridge (Sheets DB + Drive + Email)",
    version: "2.0",
  });
}

/**
 * 1-click setup helper: Run from the Apps Script toolbar to initialize ALL
 * database tabs and Drive folders.
 */
function setupFoldersAndTabs() {
  var root = getOrCreateFolder_(DriveApp.getRootFolder(), ROOT_DRIVE_FOLDER_NAME);
  var categories = ["Contact Inquiries", "Karate", "Taekwondo", "Both (Dual Track)", WEBSITE_ASSETS_FOLDER_NAME];
  for (var i = 0; i < categories.length; i++) {
    getOrCreateFolder_(root, categories[i]);
  }
  getOrCreateTab_("Contact Inquiries", CONTACT_HEADERS);
  getOrCreateTab_("Karate", ADMISSION_HEADERS);
  getOrCreateTab_("Taekwondo", ADMISSION_HEADERS);
  getOrCreateTab_("Both (Dual Track)", ADMISSION_HEADERS);
  getOrCreateTab_("CMS_Data", KV_HEADERS);
  getOrCreateTab_("Theme_Config", KV_HEADERS);
  getOrCreateTab_("Activity_Log", ACTIVITY_HEADERS);
  getOrCreateTab_("Admin_Profile", KV_HEADERS);
  getOrCreateTab_("Admin_Credentials", CRED_HEADERS);
  getOrCreateTab_("Admin_Users", ADMIN_USERS_HEADERS);
  Logger.log("Setup complete! Root Drive Folder URL: " + root.getUrl());
}
