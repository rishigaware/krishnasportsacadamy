function escapeCsvField(val) {
  const str = String(val ?? "");
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportAdmissionsToCSV(admissions, filename = "krishna-sports-admissions.csv") {
  const headers = [
    "Application ID",
    "Student Name",
    "Date of Birth",
    "Gender",
    "Parent/Guardian",
    "Phone",
    "Alternative Phone",
    "Email",
    "Course",
    "Preferred Batch",
    "Previous Experience",
    "Address",
    "Status",
    "Submitted Date",
    "Internal Notes",
  ];

  const rows = admissions.map((item) => [
    item.applicationId,
    item.studentName,
    item.dateOfBirth,
    item.gender,
    item.parentName,
    item.phone,
    item.altPhone || "",
    item.email,
    item.course,
    item.preferredBatch,
    item.experience || "None",
    item.address,
    item.status,
    item.submittedAt,
    item.internalNotes || "",
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map(escapeCsvField).join(","))
    .join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
