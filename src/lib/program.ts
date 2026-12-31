// Every fact about the program lives here. Change it once and the whole site follows.

export type Pick = "maths" | "english" | "mocks";

export const PROGRAMS: { id: Pick; letter: string; name: string; short: string; when: string; time?: string; about: string; price: number }[] = [
  { id: "english", letter: "A", name: "Super Shiny BUP English Session", short: "Super Shiny BUP English Session", when: "Saturday 2 January", time: "4 p.m. to 10 p.m.", about: "about 6 hours", price: 1000 },
  { id: "maths", letter: "B", name: "Super Shiny BUP Math Session", short: "Super Shiny BUP Math Session", when: "Sunday 3 January", time: "4 p.m. to 10 p.m.", about: "about 6 hours", price: 1000 },
  { id: "mocks", letter: "C", name: "six mock tests", short: "the mocks", when: "4 to 15 January", about: "all six: 3 for FBS, 3 for BBA General", price: 3000 },
];

// The mocks are sold offline (the price above) or online, never both. "online" below is always that choice.
export const ONLINE_MOCKS = 2000;
// Where the offline mocks are. The road, the questions, the enrol page and the payment page all show it.
export const VENUE = { place: "RH\u00a0Home\u00a0Centre, Farmgate", street: "74/B/1 Green Road", map: "https://www.google.com/maps/search/?api=1&query=RH+Home+Center+Green+Road+Dhaka&query_place_id=ChIJh_l6Tjm5VTcRRhFlZJaqq1c" };
// What all three together save: 4,500 with offline mocks, 3,500 with online ones.
export const SAVING = { offline: 500, online: 500 };
const one = (p: (typeof PROGRAMS)[number], online: boolean) => (p.id === "mocks" && online ? ONLINE_MOCKS : p.price);
/** All three before the saving, and after it. */
export const fullPrice = (online: boolean) => PROGRAMS.reduce((sum, p) => sum + one(p, online), 0);
export const bundlePrice = (online: boolean) => fullPrice(online) - SAVING[online ? "online" : "offline"];
export const taka = (n: number) => `${n.toLocaleString("en-US")} taka`;

export function priceOf(picks: Pick[], online: boolean) {
  const chosen = PROGRAMS.filter((p) => picks.includes(p.id));
  return chosen.length === PROGRAMS.length ? bundlePrice(online) : chosen.reduce((sum, p) => sum + one(p, online), 0);
}

// What comes with a program. mocksOnly: only students who take the mocks get it.
// The practice website is promised as live. If it is ever not ready, set SITE_SOON to true and "coming soon" shows beside it.
export const SITE_SOON = false;
// Both reports cover topics and answers. An offline student gets them only once the team has entered their 75 answers.
// Only online mocks record time, so only their report can promise it.
const ONLINE_REPORT = "detailed report after every mock: your topics, every answer, and the time you took on each question";
export const PERKS = [
  { id: "analysis", name: "BUP question analysis", mocksOnly: false, soon: false },
  { id: "practice", name: "practice website", mocksOnly: false, soon: SITE_SOON },
  { id: "report", name: "detailed report after every mock: your topics, every answer, and what wrong answers cost you", mocksOnly: true, soon: false },
  { id: "fixit", name: "practice set on your weakest topics", mocksOnly: true, soon: false },
  { id: "sections", name: "practice website, English and Math sections", mocksOnly: true, soon: SITE_SOON },
  { id: "plan", name: "plan for the last 8 days", mocksOnly: true, soon: false },
];
/** The perks to list for a choice. A session opens its own section of the practice website, the mocks open both. */
export function perksFor(picks: Pick[], online: boolean, mocksOnly: boolean) {
  const english = picks.includes("english"), math = picks.includes("maths"), mocks = picks.includes("mocks");
  const part = english && math ? ", English and Math sections" : english ? ", English section" : math ? ", Math section" : "";
  return PERKS.filter((p) => p.mocksOnly === mocksOnly && !(p.id === "practice" && mocks) && !(p.id === "sections" && !mocks && english && math))
    .map((p) => (p.id === "practice" ? { ...p, name: p.name + part } : p.id === "report" && mocks && online ? { ...p, name: ONLINE_REPORT } : p));
}

// Coupons are made on the team page of the practice website. src/lib/coupons.ts asks for them.
// The team page works out the expected payment with the same sum as discountOf, so change both together.
/** needs_mocks: it takes money off only when the mocks are chosen. all_three: only when all three programs are. needs_mocks wins.
    Orders saved before a rule existed do not have its field. */
export type Coupon = { code: string; taka: number | null; percent: number | null; all_three?: boolean; needs_mocks?: boolean };
/** What still has to be chosen before the coupon takes anything off. Empty when it already does. */
export function couponNeeds(picks: Pick[], c?: Coupon) {
  if (c?.needs_mocks) return picks.includes("mocks") ? "" : "the mocks";
  return c?.all_three && picks.length < PROGRAMS.length ? "all three programs" : "";
}
export function discountOf(picks: Pick[], online: boolean, c?: Coupon) {
  const price = priceOf(picks, online);
  return c && !couponNeeds(picks, c) ? Math.min(price, Math.round(c.taka ?? (price * (c.percent ?? 0)) / 100)) : 0;
}

/** What the enrol page hands to the payment page. It stays in this browser tab. online: the mocks are the online ones. */
export type Order = { picks: Pick[]; online: boolean; coupon?: Coupon; name: string; phone: string; group: string };
export const ORDER_KEY = "super-shiny-order";
export function readOrder(): Order | null {
  try {
    const o = JSON.parse(sessionStorage.getItem(ORDER_KEY) ?? "null");
    if (!o || !Array.isArray(o.picks) || !o.picks.length) return null;
    // Orders saved before coupons moved to the team page hold only the code, so what it takes off is not known.
    if (typeof o.coupon === "string") o.coupon = o.coupon ? { code: o.coupon, taka: null, percent: null } : undefined;
    // Orders saved before the mocks were sold online do not say, and those were offline.
    o.online = o.online === true && o.picks.includes("mocks");
    return o;
  } catch { return null; }
}
export const keepOrder = (o: Order) => sessionStorage.setItem(ORDER_KEY, JSON.stringify(o));
export const isKnown = (c?: Coupon) => !c || c.taka !== null || c.percent !== null;
export function namesOf(picks: Pick[], online: boolean) {
  const kind = online ? "online" : "offline";
  return picks.length === PROGRAMS.length ? `all three programs (${kind} mocks)` : PROGRAMS.filter((p) => picks.includes(p.id)).map((p) => (p.id === "mocks" ? `six ${kind} mock tests` : p.name)).join(" and ");
}

/** 01712345678, +880 1712-345678 and Bangla digits all become 01712345678. */
export function readPhone(raw: string) {
  const digits = raw.replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x9e6)).replace(/[\s()-]/g, "").replace(/^(\+?88)(?=01)/, "").replace(/^\+?880(?=1)/, "0");
  return /^01[3-9]\d{8}$/.test(digits) ? digits : null;
}

// photo: put the file in public/team/ and write its name here, for example "rajin.jpg".
// facebook, instagram: shown at the bottom of the site. Leave one empty to hide it.
export const TEAM = [
  { name: "J.I. Rajin", photo: "", mascot: "#6FB1FF", hat: "#D9082C", facebook: "https://www.facebook.com/ji.rajin.3", instagram: "https://www.instagram.com/rajinji/" },
  { name: "Shafayet Hossain", photo: "", mascot: "#FFB84D", hat: "#5E2590", facebook: "https://www.facebook.com/shafayet.hossain.377426", instagram: "" },
  { name: "Hasnain Wasif", photo: "", mascot: "#4CC26E", hat: "#FFF6DE", facebook: "https://www.facebook.com/has9wasifsamin", instagram: "https://www.instagram.com/hasna1n_was1f/" },
];

// For calls and WhatsApp. While it is empty, the bottom of the site shows only the team's links.
export const PHONE = "";

// The team's own numbers. While live is false, the payment page asks students not to send money.
export const PAYMENT = {
  live: true,
  methods: [
    { id: "bkash", name: "bKash", number: "01964459150" },
    { id: "nagad", name: "Nagad", number: "01305088715" },
  ],
};
