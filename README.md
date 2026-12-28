# Super Shiny BUP Mocks

```bash
npm install
npm run dev      # http://localhost:3000/
npm run build    # writes the finished site to out/
```

| Want to change | Open |
|---|---|
| Prices, dates, names, photos, contacts | `src/lib/program.ts` |
| Coupon codes | The team page of the practice website. New and turned off codes count here at once, with nothing to publish |
| bKash and Nagad numbers | `PAYMENT` in `src/lib/program.ts` |
| Payment page | `src/components/Pay.tsx` |
| Words on the road | `src/lib/stations.ts` |
| Team, questions, footer | `src/components/Content.tsx` |
| Enrol page | `src/components/Enrol.tsx` |
| What comes with each program | `PERKS` in `src/lib/program.ts`, their road stops in `PERK_STOPS` in `src/lib/stations.ts`, drawings in `src/components/Art.tsx`. The practice website is shown as included. To mark it "coming soon" again, set `SITE_SOON` to `true` |
| How fast things rise | `src/components/Stage.tsx`, the `rise` line: lower first number is slower |

Photos go in `public/team/`. The team's Facebook and Instagram links are in `TEAM` in `program.ts`. Fill in `PHONE` there to also show a number for calls and WhatsApp.

## Payment forms
Each submitted form becomes a row in the `enrolments` table of the Supabase project "Super Shiny BUP Mocks" (Table Editor).
Check the transaction ID and amount in your bKash or Nagad app, set `status` to `verified`, then open `whatsapp_chat` to message the student.
The site can only add rows. The table's setup is in `supabase/enrolments.sql`.

The site asks the team's coupon list whether a code works (`src/lib/coupons.ts`), so no codes sit in the page. The amount in a form still comes from the student's browser, so check it on every payment. 