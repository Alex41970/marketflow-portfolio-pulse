export const KYC_DOCS = [
  { type: "passport", label: "Passport", hint: "Photo page of a valid passport." },
  { type: "utility_bill", label: "Utility bill", hint: "Issued within the last three months." },
  { type: "proof_of_residence", label: "Proof of residence", hint: "Bank statement, tax notice or residence certificate." },
] as const;
export type KycDocType = (typeof KYC_DOCS)[number]["type"];

export const DOC_STATUS_LABEL: Record<string, string> = { to_upload: "To upload", under_review: "Under review", approved: "Approved", rejected: "Rejected" };

/** Overall verification status from the three required documents. */
export function kycStatus(docs: { doc_type: string; status: string }[]) {
  const s = KYC_DOCS.map((d) => docs.find((x) => x.doc_type === d.type)?.status ?? "to_upload");
  if (s.every((x) => x === "approved")) return { key: "verified", label: "Verified" } as const;
  if (s.includes("rejected")) return { key: "action", label: "Action required" } as const;
  if (s.includes("to_upload")) return { key: "incomplete", label: "Documents required" } as const;
  return { key: "review", label: "Under review" } as const;
}

/** How the review screen shows a submitted file: on the page as a picture or PDF, otherwise download only. */
export function docFileKind(path: string, mime?: string | null): "image" | "pdf" | "other" {
  const ext = (path.split(".").pop() ?? "").toLowerCase();
  if (mime === "application/pdf" || ext === "pdf") return "pdf";
  if (["image/jpeg", "image/png", "image/webp"].includes(mime ?? "") || ["jpg", "jpeg", "png", "webp"].includes(ext)) return "image";
  return "other";
}

/** Plain reason for a document that cannot be listed or opened, so the admin can report what is wrong. */
export function docProblem(message?: string | null): string {
  const m = (message ?? "").toLowerCase();
  if (m.includes("bucket not found")) return "The private document store is missing in the database. Run the database upgrade file once.";
  if (m.includes("object not found") || m.includes("not found")) return "This file is not in the document store. Ask the client to upload it again.";
  if (m.includes("kyc_documents") || m.includes("schema cache") || m.includes("does not exist")) return "The documents table is missing in the database. Run the database upgrade file once.";
  if (m.includes("row-level security") || m.includes("unauthorized") || m.includes("permission") || m.includes("jwt")) return "Your account is not allowed to open this file. Sign out and in again; if it continues, the database upgrade file has not been run.";
  if (m.includes("failed to fetch") || m.includes("network")) return "The file could not be reached. Check your connection and try again.";
  return message ? `The file could not be opened: ${message}` : "The file could not be opened.";
}
