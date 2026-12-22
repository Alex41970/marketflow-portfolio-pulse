import { describe, expect, it } from "vitest";
import { displayName, fullName } from "@/components/portal/Portal";

describe("client name shown to admins", () => {
  const p = { first_name: " Ana ", last_name: "Ruiz", email: "ana@clientmail.org", username: "ana_4927" };
  it("shows the real name, never the username", () => {
    expect(fullName(p)).toBe("Ana Ruiz");
    expect(displayName(p)).toBe("Ana Ruiz");
  });
  it("falls back to the email when no name is on file", () => {
    const q = { first_name: null, last_name: "", email: "x@clientmail.org", username: "x_1" };
    expect(fullName(q)).toBe("");
    expect(displayName(q)).toBe("x@clientmail.org");
  });
});
