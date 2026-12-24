import { NextResponse } from "next/server";
import {
  dispatchSubmission,
  generateUniqueId,
  isValidEmail,
} from "@/lib/submissionDispatcher";

export const runtime = "nodejs";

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
        id: "INQ-SKIPPED",
        sheetTab: "Contact Inquiries",
        emailSent: false,
        sheetSaved: false,
        configured: false,
      });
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

    const uniqueId = generateUniqueId("INQ");
    const timestamp = new Date().toISOString();
    const source = "Krishna Sports Academy Website (/contact)";

    const fields = [
      { label: "Inquiry ID", value: uniqueId },
      { label: "Name", value: name },
      { label: "Phone", value: phone },
      { label: "Email", value: email, isLink: true, href: `mailto:${email}` },
      { label: "Subject", value: subject },
      { label: "Message", value: message },
      { label: "Submitted At", value: timestamp },
      { label: "Source", value: source },
    ];

    const result = await dispatchSubmission({
      type: "contact",
      uniqueId,
      sheetTab: "Contact Inquiries",
      folderCategory: "Contact Inquiries",
      emailSubject: `[KSA Contact ${uniqueId}] ${subject}`,
      emailBadge: "New Contact Form Inquiry",
      emailTitle: `New contact inquiry received from ${name}`,
      replyTo: email,
      replyName: name,
      fields,
      rowData: {
        timestamp,
        inquiryId: uniqueId,
        name,
        phone,
        email,
        subject,
        message,
        source,
        status: "New",
      },
    });

    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: "Could not deliver inquiry. " + (result.warnings?.join(" | ") || "") },
        { status: 502 }
      );
    }

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Unexpected server error." },
      { status: 500 }
    );
  }
}
