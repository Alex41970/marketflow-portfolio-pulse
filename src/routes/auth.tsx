import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { Eye, EyeOff } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Brand } from "@/components/Brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useBrand } from "@/lib/useBrand";
import { BRAND } from "@/lib/brand";
import { registrationSchema, registrationMetadata, passwordStrength } from "@/lib/registration";
import { CURRENCIES, CURRENCY_NAMES, type Currency } from "@/lib/currency";
import { CALLING_CODES, COUNTRIES } from "@/lib/countries";

export const Route = createFileRoute("/auth")({
  validateSearch: z.object({ mode: z.enum(["login", "signup", "forgot"]).optional() }),
  head: ({ match }) => {
    const title = `${match.search.mode === "signup" ? "Open an account" : match.search.mode === "forgot" ? "Reset password" : "Log in"} — ${BRAND.name}`;
    const description = "Secure access to your client area, and registration for new clients.";
    return { meta: [{ title }, { name: "description", content: description }, { property: "og:title", content: title }, { property: "og:description", content: description }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] };
  },
  component: AuthPage,
});

const STEPS = ["Personal details", "Account", "Security"] as const;
const STRENGTH = ["", "Weak", "Fair", "Good", "Strong"];
const BLANK = { firstName: "", lastName: "", email: "", callingCode: "+507", phone: "", country: "", taxResidence: "", accountType: "personal" as "personal" | "business", product: "current" as "current" | "numbered", baseCurrency: "USD" as Currency, password: "", confirmPassword: "", termsAccepted: false };
type Form = typeof BLANK;
const STEP_FIELDS: (keyof Form)[][] = [["firstName", "lastName", "email", "callingCode", "phone", "country", "taxResidence"], ["accountType", "product", "baseCurrency"], ["password", "confirmPassword", "termsAccepted"]];

function Choice<T extends string>({ label, value, options, on }: { label: string; value: T; options: readonly (readonly [T, string, string?])[]; on: (v: T) => void }) {
  return (
    <div className="space-y-2"><Label>{label}</Label>
      <div className={`grid gap-2 ${options.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`} role="group" aria-label={label}>
        {options.map(([v, l, d]) => <button key={v} type="button" aria-pressed={value === v} onClick={() => on(v)} className={`rounded border px-4 py-3 text-left text-sm ${value === v ? "border-primary bg-accent" : "hover:bg-muted"}`}><span className="block font-medium">{l}</span>{d && <span className="mt-0.5 block text-xs text-muted-foreground">{d}</span>}</button>)}
      </div>
    </div>
  );
}

function PasswordInput({ id, label, value, on, autoComplete }: { id: string; label: string; value: string; on: (v: string) => void; autoComplete: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="space-y-1.5"><Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input id={id} type={show ? "text" : "password"} autoComplete={autoComplete} value={value} onChange={(e) => on(e.target.value)} className="pr-11" />
        <Button type="button" size="icon" variant="ghost" className="absolute right-0 top-0 h-9 w-9" aria-label={`${show ? "Hide" : "Show"} ${label.toLowerCase()}`} onClick={() => setShow(!show)}>{show ? <EyeOff /> : <Eye />}</Button>
      </div>
    </div>
  );
}

function AuthPage() {
  const brand = useBrand();
  const { mode = "login" } = Route.useSearch();
  const signup = mode === "signup";
  return (
    <div className="grid min-h-screen lg:grid-cols-[0.8fr_1.2fr]">
      <div className="hidden bg-navy p-12 text-navy-foreground lg:flex lg:flex-col lg:justify-between">
        <Link to="/"><Brand /></Link>
        <div><p className="max-w-sm font-serif text-4xl font-semibold leading-tight">{brand.tagline}</p><div className="hairline-gold mt-8 w-24" /><p className="mt-8 text-sm text-navy-muted">Accounts in USD, PAB and EUR · Panama City</p></div>
        <p className="eyebrow text-navy-muted">Secure client area</p>
      </div>
      <div className="flex items-center justify-center px-6 py-12">
        <div className={`w-full ${signup ? "max-w-xl" : "max-w-sm"}`}>
          <Link to="/" className="lg:hidden"><Brand /></Link>
          {signup ? <Signup /> : <SignIn key={mode} forgot={mode === "forgot"} />}
        </div>
      </div>
    </div>
  );
}

function SignIn({ forgot }: { forgot: boolean }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (forgot) {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: window.location.origin + "/reset-password" });
        if (error) throw error;
        setSent(true);
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        await navigate({ to: "/dashboard" });
      }
    } catch (error) { toast.error(error instanceof Error ? error.message : "Please try again"); }
    finally { setBusy(false); }
  }

  return (
    <>
      <h1 className="mt-8 text-3xl font-semibold lg:mt-0">{forgot ? "Reset your password" : "Log in"}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{forgot ? "Enter the email address registered with the bank." : "Enter your credentials to open your client area."}</p>
      {sent ? <p role="status" className="mt-8 rounded border bg-accent p-4 text-sm">If that address holds an account, a reset link is on its way.</p> : (
        <form onSubmit={submit} className="mt-8 space-y-5">
          <div className="space-y-1.5"><Label htmlFor="email">Email address</Label><Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          {!forgot && <PasswordInput id="password" label="Password" value={password} on={setPassword} autoComplete="current-password" />}
          <Button type="submit" variant="gold" className="w-full" disabled={busy}>{busy ? "Please wait…" : forgot ? "Send reset link" : "Log in"}</Button>
        </form>
      )}
      <div className="mt-8 space-y-2 border-t pt-6 text-sm text-muted-foreground">
        {forgot ? <p>Remembered it? <Link to="/auth" search={{ mode: "login" }} className="text-primary hover:underline">Log in</Link></p> : <p><Link to="/auth" search={{ mode: "forgot" }} className="text-primary hover:underline">Forgot password?</Link></p>}
        <p>Not yet a client? <Link to="/auth" search={{ mode: "signup" }} className="text-primary hover:underline">Open an account</Link></p>
      </div>
    </>
  );
}

function Signup() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [f, setF] = useState<Form>(BLANK);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ iban: string | null; confirmed: boolean } | null>(null);
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((p) => ({ ...p, [k]: v }));
  const strength = passwordStrength(f.password);

  /** First problem among the fields of the steps up to and including `upTo`. */
  function problem(upTo: number) {
    const r = registrationSchema.safeParse(f);
    if (r.success) return null;
    // Cross-field rules only run once every field is valid, so check the phone length at its own step.
    const digits = (f.callingCode.slice(1) + f.phone.replace(/\D/g, "")).length;
    if (/^[0-9 ()-]+$/.test(f.phone.trim()) && (digits < 7 || digits > 15)) return "Enter a valid phone number (7–15 digits including country code)";
    const fields = STEP_FIELDS.slice(0, upTo + 1).flat();
    return r.error.issues.find((i) => fields.includes(i.path[0] as keyof Form))?.message ?? null;
  }
  async function next(e: React.FormEvent) {
    e.preventDefault();
    const p = problem(step);
    if (p) return void toast.error(p);
    if (step < 2) return setStep(step + 1);
    const parsed = registrationSchema.safeParse(f);
    if (!parsed.success) return void toast.error(parsed.error.issues[0]?.message ?? "Check your details");
    setBusy(true);
    try {
      const { data, error } = await supabase.auth.signUp({ email: parsed.data.email, password: parsed.data.password, options: { emailRedirectTo: window.location.origin + "/auth", data: registrationMetadata(parsed.data) } });
      if (error) throw error;
      let iban: string | null = null;
      if (data.session && data.user) iban = (await supabase.from("profiles").select("iban").eq("id", data.user.id).maybeSingle()).data?.iban ?? null;
      setDone({ iban, confirmed: !!data.session });
    } catch (error) { toast.error(error instanceof Error ? error.message : "Please try again"); }
    finally { setBusy(false); }
  }

  if (done) {
    const rows: [string, string][] = [["Account holder", `${f.firstName} ${f.lastName}`], ["Account", `${f.product === "numbered" ? "Numbered Account" : "Multi-currency Current Account"} · ${f.accountType === "business" ? "Business" : "Personal"}`], ["Base currency", `${f.baseCurrency} (${CURRENCY_NAMES[f.baseCurrency]})`], ...(done.iban ? [["IBAN", done.iban] as [string, string]] : [])];
    return (
      <div role="status">
        <p className="eyebrow mt-8 text-gold lg:mt-0">Registration complete</p>
        <h1 className="mt-3 text-3xl font-semibold">Welcome, {f.firstName}</h1>
        <dl className="mt-8 divide-y rounded border">{rows.map(([l, v]) => <div key={l} className="flex justify-between gap-4 px-5 py-3.5 text-sm"><dt className="text-muted-foreground">{l}</dt><dd className="num text-right font-medium">{v}</dd></div>)}</dl>
        {done.confirmed ? <Button variant="gold" className="mt-8 w-full" onClick={() => navigate({ to: "/dashboard" })}>Enter your client area</Button> : (
          <>
            <p className="mt-6 rounded border bg-accent p-4 text-sm">We have sent a confirmation link to {f.email}. Confirm your address, then log in. Your IBAN is shown in your client area.</p>
            <Button asChild variant="gold" className="mt-6 w-full"><Link to="/auth" search={{ mode: "login" }}>Go to log in</Link></Button>
          </>
        )}
      </div>
    );
  }

  return (
    <>
      <h1 className="mt-8 text-3xl font-semibold lg:mt-0">Open an account</h1>
      <ol className="mt-6 grid grid-cols-3 gap-2" aria-label="Registration steps">
        {STEPS.map((s, i) => <li key={s} aria-current={i === step ? "step" : undefined} className={`border-t-2 pt-2 text-xs ${i <= step ? "border-gold text-foreground" : "border-border text-muted-foreground"}`}><span className="num mr-1.5 font-semibold">{i + 1}</span>{s}</li>)}
      </ol>
      <form onSubmit={next} className="mt-8 space-y-5">
        {step === 0 && <>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5"><Label htmlFor="firstName">First name</Label><Input id="firstName" autoComplete="given-name" maxLength={100} value={f.firstName} onChange={(e) => set("firstName", e.target.value)} /></div>
            <div className="space-y-1.5"><Label htmlFor="lastName">Last name</Label><Input id="lastName" autoComplete="family-name" maxLength={100} value={f.lastName} onChange={(e) => set("lastName", e.target.value)} /></div>
          </div>
          <div className="space-y-1.5"><Label htmlFor="email">Email address</Label><Input id="email" type="email" autoComplete="email" value={f.email} onChange={(e) => set("email", e.target.value)} /></div>
          <div className="space-y-1.5"><Label htmlFor="phone">Phone number</Label><div className="grid grid-cols-[115px_minmax(0,1fr)] gap-2">
            <Select value={f.callingCode} onValueChange={(v) => set("callingCode", v)}><SelectTrigger aria-label="Country calling code"><SelectValue>{f.callingCode}</SelectValue></SelectTrigger><SelectContent>{CALLING_CODES.map(([code, country]) => <SelectItem key={code} value={code} textValue={code}>{country} ({code})</SelectItem>)}</SelectContent></Select>
            <Input id="phone" type="tel" autoComplete="tel-national" value={f.phone} onChange={(e) => set("phone", e.target.value)} />
          </div></div>
          <div className="grid gap-4 sm:grid-cols-2">
            {([["country", "Country of residence"], ["taxResidence", "Tax residence"]] as const).map(([k, l]) => (
              <div key={k} className="space-y-1.5"><Label>{l}</Label><Select value={f[k]} onValueChange={(v) => set(k, v)}><SelectTrigger aria-label={l}><SelectValue placeholder="Select a country" /></SelectTrigger><SelectContent>{COUNTRIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
            ))}
          </div>
        </>}
        {step === 1 && <>
          <Choice label="Holder" value={f.accountType} on={(v) => set("accountType", v)} options={[["personal", "Personal", "In your own name"], ["business", "Business", "In the name of a company"]]} />
          <Choice label="Account type" value={f.product} on={(v) => set("product", v)} options={[["current", "Multi-currency Current Account", "Wires, cards and statements"], ["numbered", "Numbered Account", "Referenced by number"]]} />
          <Choice label="Base currency" value={f.baseCurrency} on={(v) => set("baseCurrency", v)} options={CURRENCIES.map((c) => [c, c, CURRENCY_NAMES[c]] as const)} />
          <p className="text-xs text-muted-foreground">Your balances are held and shown in the base currency. It cannot be changed online after registration.</p>
        </>}
        {step === 2 && <>
          <div>
            <PasswordInput id="password" label="Password (min. 8 characters)" value={f.password} on={(v) => set("password", v)} autoComplete="new-password" />
            <div className="mt-2 flex items-center gap-3" aria-live="polite">
              <div className="grid flex-1 grid-cols-4 gap-1" role="meter" aria-label="Password strength" aria-valuemin={0} aria-valuemax={4} aria-valuenow={strength} aria-valuetext={STRENGTH[strength] || "None"}>{[1, 2, 3, 4].map((i) => <span key={i} className={`h-1 rounded-sm ${i <= strength ? (strength >= 3 ? "bg-gain" : strength === 2 ? "bg-gold" : "bg-loss") : "bg-border"}`} />)}</div>
              <span className="w-12 text-right text-xs text-muted-foreground">{STRENGTH[strength]}</span>
            </div>
          </div>
          <PasswordInput id="confirmPassword" label="Confirm password" value={f.confirmPassword} on={(v) => set("confirmPassword", v)} autoComplete="new-password" />
          <div className="flex items-start gap-3"><Checkbox id="terms" checked={f.termsAccepted} onCheckedChange={(v) => set("termsAccepted", v === true)} className="mt-0.5" /><Label htmlFor="terms" className="block text-sm font-normal leading-relaxed">I agree to the <Link to="/terms" target="_blank" className="text-primary underline">Terms and Conditions</Link> and <Link to="/privacy" target="_blank" className="text-primary underline">Privacy Notice</Link>.</Label></div>
        </>}
        <div className="flex gap-3">
          {step > 0 && <Button type="button" variant="outline" onClick={() => setStep(step - 1)}>Back</Button>}
          <Button type="submit" variant="gold" className="flex-1" disabled={busy}>{busy ? "Please wait…" : step < 2 ? "Continue" : "Open account"}</Button>
        </div>
      </form>
      <p className="mt-8 border-t pt-6 text-sm text-muted-foreground">Already a client? <Link to="/auth" search={{ mode: "login" }} className="text-primary hover:underline">Log in</Link></p>
    </>
  );
}
