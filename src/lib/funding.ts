/** Mirrors create_funding_request: an outgoing transfer can't exceed balance minus other pending ones. */
export function canWithdraw(balance: number, pendingWithdrawals: number, amount: number) {
  return amount > 0 && amount + pendingWithdrawals <= balance;
}

/** Mirrors create_funding_request: one request can't exceed this amount. */
export const MAX_REQUEST_AMOUNT = 10_000_000;
/** Mirrors create_funding_request: at most this many requests may await a decision. */
export const MAX_PENDING_REQUESTS = 5;

/** Why a top-up or transfer request would be refused before it is sent, or null. */
export function requestProblem(amount: number, pendingCount: number) {
  if (!(amount > 0)) return "Enter a valid amount";
  if (amount > MAX_REQUEST_AMOUNT) return "Amount exceeds the limit of 10,000,000 per request";
  if (pendingCount >= MAX_PENDING_REQUESTS) return "You already have 5 requests awaiting a decision";
  return null;
}

/** Outgoing wires above this amount are labelled "Awaiting approval". */
export const WIRE_APPROVAL_THRESHOLD = 10_000;

/** Client-facing status of a request. Every outgoing wire is released by the bank; larger ones are flagged for approval. */
export function requestStatusLabel(r: { kind: string; method: string; status: string; amount: number | string }) {
  if (r.status === "approved") return r.kind === "deposit" ? "Credited" : "Executed";
  if (r.status === "declined") return "Declined";
  if (r.kind === "withdrawal" && r.method === "wire" && Number(r.amount) > WIRE_APPROVAL_THRESHOLD) return "Awaiting approval";
  return "Processing";
}

export const STATUS_STYLE: Record<string, string> = {
  pending: "border-gold/50 text-warning-foreground bg-warning/40",
  approved: "border-gain/30 text-gain bg-gain-soft",
  declined: "border-loss/30 text-loss bg-loss-soft",
};

export type Det = { address?: string; bank?: string; holder?: string; iban?: string; swift?: string; network?: string; notes?: string; country?: string; execution_date?: string };
