import { z } from "zod";
import { CURRENCIES } from "@/lib/currency";

/** Reserved placeholder domains nobody can receive mail on; handle_new_user refuses them too. */
export function isPlaceholderEmail(email: string) {
  return /(^|\.)(example\.(com|org|net)|test|invalid|localhost)$/.test((email.split("@")[1] ?? "").trim().toLowerCase());
}

/** Promo codes are stored upper-case: 8 to 40 letters, digits or dashes. */
export const normalizePromoCode = (code: string) => code.trim().toUpperCase();
export const isPromoCodeShape = (code: string) => /^[A-Z0-9-]{8,40}$/.test(normalizePromoCode(code));

export const registrationSchema = z.object({
  promoCode: z.string().refine(isPromoCodeShape, "Enter the promo code you were given"),
  accountType: z.enum(["personal", "business"]),
  product: z.enum(["current", "numbered"]),
  baseCurrency: z.enum(CURRENCIES),
  firstName: z.string().trim().min(1, "Enter your first name").max(100),
  lastName: z.string().trim().min(1, "Enter your last name").max(100),
  email: z.string().trim().email("Enter a valid email address").refine((v) => !isPlaceholderEmail(v), "Use your own email address"),
  callingCode: z.string().regex(/^\+[1-9]\d{0,3}$/, "Choose a country calling code"),
  phone: z.string().trim().regex(/^[0-9 ()-]+$/, "Enter a valid phone number"),
  country: z.string().trim().min(2, "Choose your country of residence").max(80),
  taxResidence: z.string().trim().min(2, "Choose your tax residence").max(80),
  password: z.string().min(8, "Password must contain at least 8 characters"),
  confirmPassword: z.string(),
  termsAccepted: z.boolean().refine((v) => v, "Accept the Terms and Conditions and Privacy Notice"),
}).refine((v) => v.password === v.confirmPassword, { message: "Passwords do not match", path: ["confirmPassword"] })
  .refine((v) => {
    const number = v.callingCode.slice(1) + v.phone.replace(/\D/g, "");
    return number.length >= 7 && number.length <= 15;
  }, { message: "Enter a valid phone number (7–15 digits including country code)", path: ["phone"] });

export function registrationMetadata(data: z.infer<typeof registrationSchema>) {
  return {
    first_name: data.firstName, last_name: data.lastName,
    account_type: data.accountType,
    product: data.product,
    base_currency: data.baseCurrency,
    country: data.country,
    tax_residence: data.taxResidence,
    phone: data.callingCode + data.phone.replace(/\D/g, ""),
    terms_accepted: data.termsAccepted,
    promo_code: normalizePromoCode(data.promoCode),
  };
}

/** 0 (empty) to 4 (strong): length, mixed case, digit, symbol. */
export function passwordStrength(pw: string) {
  if (!pw) return 0;
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) s++;
  return Math.max(1, s);
}
