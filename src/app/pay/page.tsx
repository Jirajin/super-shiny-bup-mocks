import type { Metadata } from "next";
import { Mascot } from "@/components/bits";
import { Pay } from "@/components/Pay";
import { Foot } from "@/components/Content";

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const metadata: Metadata = { title: "Payment · Super Shiny BUP Mocks", description: "Send the fee by bKash or Nagad, then tell us the transaction ID.", robots: { index: false }, alternates: { canonical: `${base}/pay/` } };

export default function Page() {
  return (
    <>
      <main className="enrol">
        <a className="enrol-home" href={`${base}/`}><Mascot color="#D9082C" hat="#1D0F0A" face={1} /><span>Super Shiny BUP Mocks</span></a>
        <Pay />
      </main>
      <Foot />
    </>
  );
}
