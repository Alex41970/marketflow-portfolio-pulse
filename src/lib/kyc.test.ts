import { expect, it } from "vitest";
import { kycStatus } from "./kyc";

const d = (doc_type: string, status: string) => ({ doc_type, status });
it("is verified only when all three documents are approved", () => {
  expect(kycStatus([d("passport", "approved"), d("utility_bill", "approved"), d("proof_of_residence", "approved")]).label).toBe("Verified");
  expect(kycStatus([d("passport", "approved"), d("utility_bill", "approved")]).label).toBe("Documents required");
});
it("asks for action when a document is rejected and waits while documents are in review", () => {
  expect(kycStatus([d("passport", "rejected"), d("utility_bill", "approved"), d("proof_of_residence", "under_review")]).label).toBe("Action required");
  expect(kycStatus([d("passport", "under_review"), d("utility_bill", "approved"), d("proof_of_residence", "under_review")]).label).toBe("Under review");
});
