import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy · Super Shiny BUP Mocks", description: "What this site does with your details." };

export default function Privacy() {
  return (
    <main className="paper">
      <a className="paper-home" href={`${process.env.NEXT_PUBLIC_BASE_PATH}/`}>back to Super Shiny BUP Mocks</a>
      <h1>privacy, in full.</h1>
      <p>When you submit the payment form, we save your name, WhatsApp number, programs, the unit you are applying to, and your payment details: the amount, the number you paid from, the reference and the transaction ID.</p>
      <p>We use them to check your payment and to message you about the program. They are stored in a private database at Supabase, in India. Only our team can read them, and we never see your bKash or Nagad PIN.</p>
      <p>To correct or delete your details, message us using the contacts at the bottom of the site.</p>
      <p>Your answers also stay in your browser tab while you enrol, and go when you close it. If you turn the sound off, your browser remembers that choice.</p>
      <p>This site sets no cookies and runs no analytics. It is hosted on GitHub Pages, and GitHub may log visits under its own privacy statement.</p>
      <p>We are not part of Bangladesh University of Professionals.</p>
    </main>
  );
}
