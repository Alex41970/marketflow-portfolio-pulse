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
