export function mapAdmissionFromDb(row) {
  if (!row) return null;
  return {
    id: row.id,
    applicationId: row.application_id,
    studentName: row.student_name,
    dateOfBirth: row.date_of_birth || "",
    gender: row.gender || "",
    parentName: row.parent_name || "",
    phone: row.phone,
    altPhone: row.alt_phone || "",
    email: row.email,
    address: row.address || "",
    course: row.course,
    preferredBatch: row.preferred_batch || "",
    experience: row.experience || "Beginner",
    medicalInfo: row.medical_info || "None",
    message: row.message || "",
    documents: Array.isArray(row.documents) ? row.documents : [],
    sheetTab: row.sheet_tab || "",
    driveFolderUrl: row.drive_folder_url || "",
    status: row.status || "New",
    internalNotes: row.internal_notes || "",
    submittedAt: row.submitted_at,
  };
}

export function mapActivityFromDb(row) {
  if (!row) return null;
  return {
    id: row.id,
    type: row.type || "system",
    title: row.title,
    detail: row.detail || "",
    timestamp: row.created_at,
  };
}
