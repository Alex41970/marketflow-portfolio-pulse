import { expect, it } from "vitest";
import { compactMoney, fmt, setActiveCurrency } from "./currency";

it("shows amounts in the client's base currency without converting them", () => {
  expect(fmt(1234.56, "USD")).toBe("USD 1,234.56");
  expect(fmt(1234.56, "EUR")).toBe("EUR 1,234.56");
  expect(fmt(1234.56, "PAB")).toBe("PAB 1,234.56");
  expect(fmt(-25, "USD")).toBe("-USD 25.00");
});
it("uses the signed-in client's currency by default and ignores unknown codes", () => {
  setActiveCurrency("EUR");
  expect(fmt(0)).toBe("EUR 0.00");
  setActiveCurrency("GBP");
  expect(fmt(0)).toBe("EUR 0.00");
  expect(compactMoney(1500)).toBe("2k");
});
