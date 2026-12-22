import { describe, expect, it } from "vitest";
import { docFileKind, docProblem, kycStatus } from "./kyc";

const d = (doc_type: string, status: string) => ({ doc_type, status });
it("is verified only when all three documents are approved", () => {
  expect(kycStatus([d("passport", "approved"), d("utility_bill", "approved"), d("proof_of_residence", "approved")]).label).toBe("Verified");
  expect(kycStatus([d("passport", "approved"), d("utility_bill", "approved")]).label).toBe("Documents required");
});
it("asks for action when a document is rejected and waits while documents are in review", () => {
  expect(kycStatus([d("passport", "rejected"), d("utility_bill", "approved"), d("proof_of_residence", "under_review")]).label).toBe("Action required");
  expect(kycStatus([d("passport", "under_review"), d("utility_bill", "approved"), d("proof_of_residence", "under_review")]).label).toBe("Under review");
});

describe("submitted file shown to the reviewer", () => {
  it("shows pictures and PDFs on the page, anything else as a download", () => {
    expect(docFileKind("u/passport-1.JPG", "")).toBe("image");
    expect(docFileKind("u/passport-1.bin", "application/pdf")).toBe("pdf");
    expect(docFileKind("u/bill-1.pdf", null)).toBe("pdf");
    expect(docFileKind("u/bill-1.docx", "application/octet-stream")).toBe("other");
  });
  it("names the cause when a file cannot be opened", () => {
    expect(docProblem("Bucket not found")).toMatch(/document store is missing/);
    expect(docProblem("Object not found")).toMatch(/upload it again/);
    expect(docProblem("new row violates row-level security policy")).toMatch(/not allowed/);
    expect(docProblem(undefined)).toBe("The file could not be opened.");
  });
});
