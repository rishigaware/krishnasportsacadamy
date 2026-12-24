import { NextResponse } from "next/server";
import {
  dispatchSubmission,
  generateUniqueId,
  isValidEmail,
  resolveCourseSheetTab,
} from "@/lib/submissionDispatcher";
import { getSupabaseAdminClient } from "@/lib/supabase/server";
import { requireAdminAuth } from "@/lib/supabase/authCheck";
import { mapAdmissionFromDb, mapActivityFromDb } from "@/lib/supabase/mappers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_UPLOAD_DOCS = 5;
const MAX_BASE64_LENGTH = 4.2 * 1024 * 1024; // ~3 MB binary encoded as base64

/**
 * Protected GET /api/admissions — returns all live admissions & activities from Supabase.
 */
export async function GET(request) {
  const { admin, errorResponse } = await requireAdminAuth(request);
  if (errorResponse) return errorResponse;

  try {
    const [{ data: admRows, error: admErr }, { data: actRows, error: actErr }] =
      await Promise.all([
        admin.from("admissions").select("*").order("submitted_at", { ascending: false }),
        admin.from("admin_activities").select("*").order("created_at", { ascending: false }).limit(30),
      ]);

    if (admErr) throw admErr;
    if (actErr) throw actErr;

    return NextResponse.json(
      {
        ok: true,
        admissions: (admRows || []).map(mapAdmissionFromDb),
        activities: (actRows || []).map(mapActivityFromDb),
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to load admissions." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ ok: false, error: "Invalid request payload." }, { status: 400 });
    }

    // Honeypot check against spam bots
    if (body.website) {
      return NextResponse.json({
        ok: true,
        id: "KSA-SKIPPED",
        sheetTab: "Karate",
        emailSent: false,
        sheetSaved: false,
        configured: false,
      });
    }

    const studentName = String(body.studentName || "").trim();
    const dateOfBirth = String(body.dateOfBirth || "").trim();
    const gender = String(body.gender || "").trim();
    const parentName = String(body.parentName || "").trim();
    const phone = String(body.phone || "").trim();
    const altPhone = String(body.altPhone || "").trim();
    const email = String(body.email || "").trim();
    const address = String(body.address || "").trim();
    const course = String(body.course || "Karate").trim();
    const preferredBatch = String(body.preferredBatch || "").trim();
    const experience = String(body.experience || "Beginner").trim() || "Beginner";
    const medicalInfo = String(body.medicalInfo || "None").trim() || "None";
    const message = String(body.message || "").trim();

    if (!studentName || !dateOfBirth || !parentName || !phone || !email || !address || !course) {
      return NextResponse.json(
        { ok: false, error: "Please complete all required admission fields." },
        { status: 400 }
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { ok: false, error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    const uniqueId = generateUniqueId("KSA");
    const timestamp = new Date().toISOString();
    const sheetTab = resolveCourseSheetTab(course);

    const rawDocs = Array.isArray(body.documents) ? body.documents.slice(0, MAX_UPLOAD_DOCS) : [];
    const safeDocs = rawDocs
      .filter((d) => d && typeof d.name === "string")
      .map((d) => ({
        label: String(d.label || "Document").slice(0, 80),
        name: String(d.name).slice(0, 120),
        type: String(d.type || "application/octet-stream").slice(0, 80),
        size: Number(d.size || 0),
        dataUrl:
          typeof d.url === "string" &&
          d.url.startsWith("data:") &&
          d.url.length <= MAX_BASE64_LENGTH
            ? d.url
            : "",
      }));

    const docSummary =
      safeDocs.length > 0
        ? safeDocs.map((d) => `${d.label}: ${d.name}`).join("; ")
        : "No documents attached";

    const fields = [
      { label: "Application ID", value: uniqueId },
      { label: "Course / Tab", value: sheetTab },
      { label: "Student Name", value: studentName },
      { label: "Date of Birth", value: dateOfBirth },
      { label: "Gender", value: gender },
      { label: "Parent / Guardian", value: parentName },
      { label: "Phone", value: phone },
      { label: "Alt Phone", value: altPhone || "—" },
      { label: "Email", value: email, isLink: true, href: `mailto:${email}` },
      { label: "Address", value: address },
      { label: "Preferred Batch", value: preferredBatch || "To be assigned" },
      { label: "Previous Experience", value: experience },
      { label: "Medical Information", value: medicalInfo },
      { label: "Additional Message", value: message || "—" },
      { label: "Documents", value: docSummary },
      { label: "Submitted At", value: timestamp },
    ];

    // 1. Dispatch to Google Sheets + Google Drive + Email
    const result = await dispatchSubmission({
      type: "admission",
      uniqueId,
      sheetTab,
      folderCategory: sheetTab,
      emailSubject: `[KSA ${sheetTab} Admission ${uniqueId}] ${studentName}`,
      emailBadge: `New ${sheetTab} Admission Application`,
      emailTitle: `New ${sheetTab} course admission submitted by ${studentName}`,
      replyTo: email,
      replyName: studentName,
      fields,
      documents: safeDocs,
      rowData: {
        timestamp,
        applicationId: uniqueId,
        studentName,
        dateOfBirth,
        gender,
        parentName,
        phone,
        altPhone,
        email,
        address,
        course,
        preferredBatch,
        experience,
        medicalInfo,
        message,
        documentsSummary: docSummary,
        status: "New",
      },
    });

    // 2. Persist into Supabase Postgres (when configured) with safe metadata & Drive links (never base64!)
    let dbSaved = false;
    const supabaseAdmin = getSupabaseAdminClient();
    const recordId = `adm-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

    if (supabaseAdmin) {
      try {
        const storedDocs =
          Array.isArray(result.uploadedFiles) && result.uploadedFiles.length > 0
            ? result.uploadedFiles.map((f, idx) => ({
                id: `doc-${idx + 1}`,
                label: f.label,
                name: f.name,
                type: f.type,
                size: f.size,
                url: f.url || "",
                isDemoAsset: Boolean(f.url),
              }))
            : safeDocs.map((d, idx) => ({
                id: `doc-${idx + 1}`,
                label: d.label,
                name: d.name,
                type: d.type,
                size: d.size,
                url: "",
                isDemoAsset: false,
              }));

        const { error: insertErr } = await supabaseAdmin.from("admissions").insert({
          id: recordId,
          application_id: uniqueId,
          student_name: studentName,
          date_of_birth: dateOfBirth,
          gender,
          parent_name: parentName,
          phone,
          alt_phone: altPhone,
          email,
          address,
          course,
          preferred_batch: preferredBatch,
          experience,
          medical_info: medicalInfo,
          message,
          documents: storedDocs,
          sheet_tab: sheetTab,
          drive_folder_url: result.driveFolderUrl || "",
          status: "New",
          internal_notes: "",
          submitted_at: timestamp,
        });

        if (!insertErr) {
          dbSaved = true;
          await supabaseAdmin.from("admin_activities").insert({
            id: `act-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
            type: "admission",
            title: `New ${course} admission submitted`,
            detail: `${studentName} (${uniqueId}) saved to Supabase & ${sheetTab} tab`,
          });
        }
      } catch {
        // Don't block submission if DB write fails while Sheets/Email succeeded
      }
    }

    if (!result.ok && !dbSaved) {
      return NextResponse.json(
        {
          ok: false,
          error: "Could not submit admission application. " + (result.warnings?.join(" | ") || ""),
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ...result,
      recordId,
      dbSaved,
      configured: Boolean(result.configured || dbSaved),
      submittedAt: timestamp,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Unexpected server error." },
      { status: 500 }
    );
  }
}
