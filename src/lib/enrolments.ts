// Saves a payment form to the private Supabase table. This key is meant to be public:
// with it the site can add a form, and cannot read, change or delete one.
import type { Pick } from "./program";

const URL_ = "https://waxvtvontkilcscnhtaw.supabase.co/rest/v1/enrolments";
const KEY = "sb_publishable_GaeQvJ1Dgtyf_LpvG0PLFw_1b2CpYMq";

export type Enrolment = {
  submission_id: string; name: string; whatsapp: string; programs: Pick[]; amount: number; coupon: string | null;
  method: string; transaction_id: string; sent_from: string; reference: string; applying_to: string;
  /** Sent only for online mocks. The table counts a form without it as offline. */
  online?: true;
};

/** True only when the form is really saved. 409 means an earlier try already saved this same form. */
export async function save(row: Enrolment) {
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 20000);
  try {
    const res = await fetch(URL_, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify(row), signal: stop.signal });
    return res.ok || res.status === 409;
  } catch { return false; } finally { clearTimeout(timer); }
}

/** crypto.randomUUID is missing on older phones, so this builds the same thing by hand. */
export function newId() {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
  return Array.from(b, (n, i) => ([4, 6, 8, 10].includes(i) ? "-" : "") + n.toString(16).padStart(2, "0")).join("");
}

/** amount: what the student was asked to pay when they sent the form. It is missing on older ones, and once the order changes. */
export type Paid = { amount?: number; way: string; name: string; reference: string; sender: string; trx: string; done: boolean };
const PAID_KEY = "super-shiny-paid";
export function readPaid(): Paid | null { try { return JSON.parse(sessionStorage.getItem(PAID_KEY) ?? "null"); } catch { return null; } }
export function keepPaid(p: Paid) { sessionStorage.setItem(PAID_KEY, JSON.stringify(p)); }
