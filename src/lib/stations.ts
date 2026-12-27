// The stops on the road: the programs, each followed by its perks. Dates come from program.ts. No prices here: they start on the enrol page.
import { PROGRAMS, SITE_SOON, type Pick } from "./program";

export const CREAM = "#FFF6DE";
export const INK = "#1D0F0A";
export const RED = "#D9082C";
export const GOLD = "#FFCF33";
export const VOID = "#0B0706";

export type Motif = "analysis" | "maths" | "english" | "mocks" | "exam" | "english-perks" | "maths-perks" | "report" | "fixit" | "sections" | "plan";
const of = (id: Pick) => PROGRAMS.find((p) => p.id === id)!;
const site = (ready: string) => (SITE_SOON ? "website coming soon" : ready);

export type Station = {
  key: Motif;
  /** a shorter stop that belongs to the program before it: no standing word, a gold card, the same road colour */
  perk?: boolean;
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
    key: "analysis", word: "analysis", color: RED, on: CREAM, face: CREAM, side: "#6E0216", tint: "#FBD3CC", mascot: "#FF5C39", hat: CREAM,
    headline: "we read every past question",
    note: "the patterns, the analysis, the statistics. our students get all of it.",
    chips: ["free when you enrol", "students only"],
    cta: "enrol and get it", pick: "all", paint: "free",
  },
  {
    key: "english", word: "english", color: "#5E2590", on: CREAM, face: CREAM, side: "#2C0D49", tint: "#E3D3F1", mascot: "#B388E8", hat: "#F5A9C6",
    headline: of("english").name,
    note: "all of BUP english in one long day. we start from the basics.",
    chips: ["about 6 hours", of("english").when],
    cta: "enrol in English session", pick: "english", paint: "sat 2 jan",
  },
  {
    key: "maths", word: "math", color: "#1B5FC9", on: CREAM, face: CREAM, side: "#0B2D66", tint: "#D2E1F8", mascot: "#6FB1FF", hat: CREAM,
    headline: of("maths").name,
    note: "a second long day, from the basics to the end of the syllabus.",
    chips: ["about 6 hours", of("maths").when],
    cta: "enrol in Math session", pick: "maths", paint: "sun 3 jan",
  },
  {
    key: "mocks", word: "mocks", color: "#F39200", on: INK, face: "#8A1C00", side: "#4A0F00", tint: "#FFE3B8", mascot: "#FFB84D", hat: RED,
    headline: "sit it five times before it counts",
    note: "five mocks, with questions made to match the BUP standard.",
    chips: ["FBS + BBA General", of("mocks").when],
    cta: "enrol in the mocks", pick: "mocks", paint: "4 to 15 jan",
  },
  {
    key: "exam", word: "exam day", color: CREAM, on: INK, face: RED, side: "#6E0216", tint: "#FFFFFF", mascot: "#4CC26E", hat: INK,
    headline: "you know this paper by now",
    note: "two marathons and five mocks later, the real one is your sixth.",
    chips: ["FBS + BBA General", "23 January 2027"],
    cta: "get the whole program", pick: "all", paint: "",
  },
];

type PerkStop = { of: Motif; key: Motif; headline: string; note: string; chips: string[] };
const PERK_STOPS: PerkStop[] = [
  { of: "english", key: "english-perks", headline: "free with your English Session", note: "our analysis of every past english question, and the English section of our practice website.", chips: [site("free with the session")] },
  { of: "maths", key: "maths-perks", headline: "free with your Math Session", note: "our analysis of every past math question, and the Math section of our practice website.", chips: [site("free with the session")] },
  { of: "mocks", key: "report", headline: "a report after every mock", note: "your score in each section, what wrong answers cost you, and if you clear BUP\u2019s 40% in english.", chips: ["free with the mocks"] },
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
