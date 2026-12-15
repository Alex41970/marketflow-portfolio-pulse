import { describe, it, expect } from "vitest";
import { canWithdraw, requestStatusLabel } from "./funding";

describe("outgoing transfer rules", () => {
  it("blocks sending more than the balance", () => expect(canWithdraw(1000, 0, 1000.01)).toBe(false));
  it("allows sending the full balance", () => expect(canWithdraw(1000, 0, 1000)).toBe(true));
  it("counts other pending transfers", () => expect(canWithdraw(1000, 600, 500)).toBe(false));
  it("rejects zero amounts", () => expect(canWithdraw(1000, 0, 0)).toBe(false));
});

describe("wire approval label", () => {
  const wire = { kind: "withdrawal", method: "wire", status: "pending" };
  it("flags wires above 10,000 as awaiting approval", () => expect(requestStatusLabel({ ...wire, amount: 10000.01 })).toBe("Awaiting approval"));
  it("shows wires of 10,000 or less as processing", () => expect(requestStatusLabel({ ...wire, amount: 10000 })).toBe("Processing"));
  it("shows the outcome once decided", () => {
    expect(requestStatusLabel({ ...wire, amount: 50000, status: "approved" })).toBe("Executed");
    expect(requestStatusLabel({ ...wire, amount: 50000, status: "declined" })).toBe("Declined");
  });
});
