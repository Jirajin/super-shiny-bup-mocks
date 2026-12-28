// The stops on the road: the programs, each followed by its perks. Dates come from program.ts. No prices here: they start on the enrol page.
import { PROGRAMS, SITE_SOON, VENUE, type Pick } from "./program";

export const CREAM = "#FFF6DE";
export const INK = "#1D0F0A";
export const RED = "#D9082C";
export const GOLD = "#FFCF33";
export const VOID = "#0B0706";

export type Motif = "analysis" | "maths" | "english" | "mocks" | "exam" | "english-perks" | "maths-perks" | "report" | "fixit" | "sections" | "plan";
const of = (id: Pick) => PROGRAMS.find((p) => p.id === id)!;
/** "free with", then the name on its own lines, never split inside "Super Shiny BUP" */
const freeWith = (id: Pick) => `free with ${of(id).name.replace("Super Shiny BUP", "Super\u00a0Shiny\u00a0BUP").replace(" Session", "\u00a0Session")}`;
const site = (ready: string) => (SITE_SOON ? "website coming soon" : ready);

export type Station = {
  key: Motif;
  /** a shorter stop that belongs to the program before it: no standing word, a gold card, the same road colour */
  perk?: boolean;
  /** the stop's name in the side list */
  label: string;
  /** the standing 3D word, lowercase a to z and spaces */
  word: string;
  color: string; on: string; face: string; side: string; tint: string; mascot: string; hat: string;
  headline: string;
  note: string;
  chips: string[];
  cta: string;
  pick: Pick | "all";
  /** big words painted on the road after the card */
  paint: string;
};

const PROGRAM_STOPS: Station[] = [
  {
    key: "analysis", label: "analysis", word: "analysis", color: RED, on: CREAM, face: CREAM, side: "#6E0216", tint: "#FBD3CC", mascot: "#FF5C39", hat: CREAM,
    headline: "we read every past question",
    note: "the patterns, the analysis, the statistics. our students get all of it.",
    chips: ["free when you enrol", "students only"],
    cta: "enrol and get it", pick: "all", paint: "free",
  },
  {
    key: "english", label: "English session", word: "english session", color: "#5E2590", on: CREAM, face: CREAM, side: "#2C0D49", tint: "#E3D3F1", mascot: "#B388E8", hat: "#F5A9C6",
    headline: of("english").name,
    note: "the whole English syllabus in one long sitting. we start from the basics.",
    chips: [of("english").when, of("english").about, of("english").time!],
    cta: "enrol in English session", pick: "english", paint: "sat 2 jan",
  },
  {
    key: "maths", label: "Math session", word: "math session", color: "#1B5FC9", on: CREAM, face: CREAM, side: "#0B2D66", tint: "#D2E1F8", mascot: "#6FB1FF", hat: CREAM,
    headline: of("maths").name,
    note: "a second long sitting, from the basics to the end of the Math syllabus.",
    chips: [of("maths").when, of("maths").about, of("maths").time!],
    cta: "enrol in Math session", pick: "maths", paint: "sun 3 jan",
  },
  {
    key: "mocks", label: "mocks", word: "mocks", color: "#F39200", on: INK, face: "#8A1C00", side: "#4A0F00", tint: "#FFE3B8", mascot: "#FFB84D", hat: RED,
    headline: "sit it six times before it counts",
    note: `3 for FBS and 3 for BBA General, made to match the BUP standard. sit them online, or offline at ${VENUE.place}.`,
    chips: ["FBS + BBA General", of("mocks").when],
    cta: "enrol in the mocks", pick: "mocks", paint: "4 to 15 jan",
  },
  {
    key: "exam", label: "exam day", word: "exam day", color: CREAM, on: INK, face: RED, side: "#6E0216", tint: "#FFFFFF", mascot: "#4CC26E", hat: INK,
    headline: "you know this paper by now",
    note: "two marathons and six mocks later, the real one is your seventh.",
    chips: ["FBS + BBA General", "23 January 2027"],
    cta: "get the whole program", pick: "all", paint: "",
  },
];

type PerkStop = { of: Motif; key: Motif; headline: string; note: string; chips: string[] };
const PERK_STOPS: PerkStop[] = [
  { of: "english", key: "english-perks", headline: freeWith("english"), note: "our analysis of every past English question, and the English section of our practice website.", chips: [site("practice website included")] },
  { of: "maths", key: "maths-perks", headline: freeWith("maths"), note: "our analysis of every past Math question, and the Math section of our practice website.", chips: [site("practice website included")] },
  { of: "mocks", key: "report", headline: "a report after every mock", note: "your score in each section, what wrong answers cost you, and if you clear BUP\u2019s 40% in English.", chips: ["free with the mocks"] },
  { of: "mocks", key: "fixit", headline: "then a set to fix it", note: "practice questions on the topics you lost the most marks in.", chips: ["free with the mocks"] },
  { of: "mocks", key: "sections", headline: "practice English and Math free", note: "mock students get both sections of our practice website, English and Math.", chips: [site("free with the mocks")] },
  { of: "mocks", key: "plan", headline: "a plan for the last 8 days", note: "what to study each day, from the day after your last mock to the exam.", chips: ["free with the mocks"] },
];

export const STATIONS: Station[] = PROGRAM_STOPS.flatMap((p) => [
  p,
  ...PERK_STOPS.filter((x) => x.of === p.key).map((x): Station => ({ ...p, key: x.key, headline: x.headline, note: x.note, chips: x.chips, perk: true, word: "", paint: "", tint: GOLD })),
]);
/** the program a stop belongs to, as an index in STATIONS */
export const programOf = (i: number) => { while (STATIONS[i].perk) i--; return i; };
