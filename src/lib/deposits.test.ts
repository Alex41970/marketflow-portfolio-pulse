import { expect, it } from "vitest";
import { accruedInterest, maturityInterest } from "./deposits";

it("pays simple interest for the full term at maturity", () => {
  expect(maturityInterest(10000, 3.75, 12)).toBe(375);
  expect(maturityInterest(10000, 2.5, 3)).toBe(62.5);
});
it("accrues interest in proportion to the time elapsed, capped at the term", () => {
  const open = "2026-01-01T00:00:00Z", end = "2027-01-01T00:00:00Z";
  expect(accruedInterest(10000, 4, 12, open, end, new Date("2026-07-02T12:00:00Z").getTime())).toBe(200);
  expect(accruedInterest(10000, 4, 12, open, end, new Date("2028-01-01T00:00:00Z").getTime())).toBe(400);
  expect(accruedInterest(10000, 4, 12, open, end, new Date("2025-01-01T00:00:00Z").getTime())).toBe(0);
});
