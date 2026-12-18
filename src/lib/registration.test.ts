import { describe, expect, it } from "vitest";
import { registrationSchema, registrationMetadata, passwordStrength, isPlaceholderEmail } from "./registration";

const valid = { accountType: "personal", product: "current", baseCurrency: "USD", country: "Panama", taxResidence: "Panama", firstName: "Alex", lastName: "Example", promoCode: "welcome-2026", email: "alex@clientmail.org", callingCode: "+44", phone: "7700 900123", password: "Example123", confirmPassword: "Example123", termsAccepted: true };
describe("registration requirements", () => {
  it("accepts personal and business accounts only", () => {
    expect(registrationSchema.safeParse(valid).success).toBe(true);
    expect(registrationSchema.safeParse({ ...valid, accountType: "business" }).success).toBe(true);
    expect(registrationSchema.safeParse({ ...valid, accountType: "admin" }).success).toBe(false);
  });
  it("requires first and last names", () => {
    for (const field of ["firstName", "lastName"]) expect(registrationSchema.safeParse({ ...valid, [field]: " " }).success).toBe(false);
  });
  it("requires a valid email", () => expect(registrationSchema.safeParse({ ...valid, email: "invalid" }).success).toBe(false));
  it("requires phone number and country code", () => {
    expect(registrationSchema.safeParse({ ...valid, phone: "" }).success).toBe(false);
    expect(registrationSchema.safeParse({ ...valid, callingCode: "" }).success).toBe(false);
    expect(registrationMetadata(registrationSchema.parse(valid)).phone).toBe("+447700900123");
  });
  it("requires at least eight password characters", () => {
    expect(registrationSchema.safeParse({ ...valid, password: "1234567", confirmPassword: "1234567" }).success).toBe(false);
    expect(registrationSchema.safeParse({ ...valid, password: "12345678", confirmPassword: "12345678" }).success).toBe(true);
  });
  it("requires matching confirmation", () => expect(registrationSchema.safeParse({ ...valid, confirmPassword: "Different123" }).success).toBe(false));
  it("requires terms and privacy agreement", () => expect(registrationSchema.safeParse({ ...valid, termsAccepted: false }).success).toBe(false));
  it("stores profile details, not passwords or privileges in metadata", () => {
    expect(registrationMetadata(registrationSchema.parse(valid))).toEqual({ first_name: "Alex", last_name: "Example", account_type: "personal", product: "current", base_currency: "USD", country: "Panama", tax_residence: "Panama", phone: "+447700900123", terms_accepted: true, promo_code: "WELCOME-2026" });
  });
  it("offers USD, PAB and EUR as base currencies only", () => {
    for (const c of ["USD", "PAB", "EUR"]) expect(registrationSchema.safeParse({ ...valid, baseCurrency: c }).success).toBe(true);
    expect(registrationSchema.safeParse({ ...valid, baseCurrency: "GBP" }).success).toBe(false);
  });
  it("requires country and tax residence", () => {
    for (const field of ["country", "taxResidence"]) expect(registrationSchema.safeParse({ ...valid, [field]: "" }).success).toBe(false);
  });
  it("rates password strength from weak to strong", () => {
    expect(passwordStrength("")).toBe(0);
    expect(passwordStrength("abc")).toBe(1);
    expect(passwordStrength("Abcdefgh1!xyz")).toBe(4);
  });
});
describe("registration by promo code", () => {
  it("refuses registration without a promo code", () => {
    expect(registrationSchema.safeParse({ ...valid, promoCode: "" }).success).toBe(false);
    expect(registrationSchema.safeParse({ ...valid, promoCode: "short" }).success).toBe(false);
  });
  it("sends the code upper-cased so it matches the stored one", () => {
    expect(registrationMetadata(registrationSchema.parse({ ...valid, promoCode: " ab12cd34ef56 " })).promo_code).toBe("AB12CD34EF56");
  });
  it("refuses placeholder email domains", () => {
    expect(isPlaceholderEmail("operator.probe@example.com")).toBe(true);
    expect(isPlaceholderEmail("x@mail.test")).toBe(true);
    expect(isPlaceholderEmail("client@clientmail.org")).toBe(false);
    expect(registrationSchema.safeParse({ ...valid, email: "operator.probe@example.com" }).success).toBe(false);
  });
});
