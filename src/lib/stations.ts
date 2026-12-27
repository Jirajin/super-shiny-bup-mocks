// The five stops on the road. Dates come from program.ts. No prices here: they start on the enrol page.
import { PROGRAMS, type Pick } from "./program";

export const CREAM = "#FFF6DE";
export const INK = "#1D0F0A";
export const RED = "#D9082C";
export const GOLD = "#FFCF33";
export const VOID = "#0B0706";

export type Motif = "analysis" | "maths" | "english" | "mocks" | "exam";
const of = (id: Pick) => PROGRAMS.find((p) => p.id === id)!;

export type Station = {
  key: Motif;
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

export const STATIONS: Station[] = [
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
    cta: "enrol in english", pick: "english", paint: "sat 2 jan",
  },
  {
    key: "maths", word: "math", color: "#1B5FC9", on: CREAM, face: CREAM, side: "#0B2D66", tint: "#D2E1F8", mascot: "#6FB1FF", hat: CREAM,
    headline: of("maths").name,
    note: "a second long day, from the basics to the end of the syllabus.",
    chips: ["about 6 hours", of("maths").when],
    cta: "enrol in math", pick: "maths", paint: "sun 3 jan",
  },
  {
    key: "mocks", word: "mocks", color: "#F39200", on: INK, face: "#8A1C00", side: "#4A0F00", tint: "#FFE3B8", mascot: "#FFB84D", hat: RED,
    headline: "sit it five times before it counts",
    note: "made to match the BUP standard. after each one, a report shows where your marks went.",
    chips: ["FBS + BBA General", of("mocks").when],
    cta: "enrol in the mocks", pick: "mocks", paint: "4 to 15 jan",
  },
  {
    key: "exam", word: "exam day", color: CREAM, on: INK, face: RED, side: "#6E0216", tint: "#FFFFFF", mascot: "#4CC26E", hat: INK,
    headline: "you know this paper by now",
    note: "after the last mock, you get a plan for each of the 8 days left.",
    chips: ["2 marathons + 5 mocks", "8 day plan"],
    cta: "get the whole program", pick: "all", paint: "",
  },
];
