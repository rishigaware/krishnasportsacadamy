import { NextResponse } from "next/server";
import {
  dispatchSubmission,
  generateUniqueId,
  isValidEmail,
  resolveCourseSheetTab,
} from "@/lib/submissionDispatcher";

export const runtime = "nodejs";

const MAX_UPLOAD_DOCS = 5;
const MAX_BASE64_LENGTH = 4.2 * 1024 * 1024; // ~3 MB binary encoded as base64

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

    // Prepare safe document payload (optional base64 sent strictly to Drive when webhook is active)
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

    if (!result.ok) {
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
      submittedAt: timestamp,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Unexpected server error." },
      { status: 500 }
    );
  }
}
