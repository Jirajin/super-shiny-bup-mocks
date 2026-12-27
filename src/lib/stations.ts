// The five stops on the road. Prices and dates come from program.ts.
import { PROGRAMS, taka, type Pick } from "./program";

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
    headline: "all of BUP english, one long day",
    note: "start from the basics and cover everything the english paper can ask you.",
    chips: ["about 6 hours", of("english").when],
    cta: "enrol in english", pick: "english", paint: taka(of("english").price),
  },
  {
    key: "maths", word: "maths", color: "#1B5FC9", on: CREAM, face: CREAM, side: "#0B2D66", tint: "#D2E1F8", mascot: "#6FB1FF", hat: CREAM,
    headline: "then all of BUP maths",
    note: "a second marathon, from the basics to the end of the syllabus.",
    chips: ["about 6 hours", of("maths").when],
    cta: "enrol in maths", pick: "maths", paint: taka(of("maths").price),
  },
  {
    key: "mocks", word: "mocks", color: "#F39200", on: INK, face: "#8A1C00", side: "#4A0F00", tint: "#FFE3B8", mascot: "#FFB84D", hat: RED,
    headline: "sit it five times before it counts",
    note: "made to match the BUP standard. after each one, a report shows where your marks went.",
    chips: ["FBS + BBA General", of("mocks").when],
    cta: "enrol in the mocks", pick: "mocks", paint: taka(of("mocks").price),
  },
  {
    key: "exam", word: "exam day", color: CREAM, on: INK, face: RED, side: "#6E0216", tint: "#FFFFFF", mascot: "#4CC26E", hat: INK,
    headline: "you know this paper by now",
    note: "after the last mock, you get a plan for each of the 8 days left.",
    chips: ["2 marathons + 5 mocks", "8 day plan"],
    cta: "get the whole program", pick: "all", paint: "",
  },
];
