// Coupons live on the team page of the practice website, not in this code. This asks whether one works.
import type { Coupon } from "./program";

const URL_ = "https://waxvtvontkilcscnhtaw.supabase.co/functions/v1/practice";
const amount = (n: unknown) => n === null || (typeof n === "number" && n >= 0);

/** The coupon, "wrong" when the team's list says no, or "unsure" when no clear answer came back. */
export async function checkCoupon(code: string): Promise<Coupon | "wrong" | "unsure"> {
  // The first check after a quiet spell can take a few seconds.
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 12000);
  try {
    const res = await fetch(URL_, { method: "POST", body: JSON.stringify({ a: "coupon", code }), signal: stop.signal }), got = await res.json();
    if (res.status === 400 && got.error === "no_coupon") return "wrong";
    const { code: name, taka, percent, all_three, needs_mocks } = got;
    return res.ok && name && typeof name === "string" && amount(taka) && amount(percent) && (taka === null) !== (percent === null) ? { code: name, taka, percent, all_three: all_three === true, needs_mocks: needs_mocks === true } : "unsure";
  } catch { return "unsure"; } finally { clearTimeout(timer); }
}
