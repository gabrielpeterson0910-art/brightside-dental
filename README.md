# Brightside Dental — concept site

Portfolio spec piece: a 4-page site for a fictional family dental clinic in Austin, TX.
Clinic, names, prices and reviews are fictional. Photos are AI-generated.

**Stack:** Next.js 15 (App Router, TypeScript) · Tailwind CSS v4 · Motion (Framer Motion) · Lenis smooth scroll · react-hook-form + zod · lucide-react

## Run locally
```bash
npm install
npm run dev      # http://localhost:3000
```

## Deploy
Push to GitHub and import the repo on vercel.com (zero config), or run `npx vercel`.

## Pages
- `/` Home: sky + rising sun hero with live "next openings" card, comfort/estimate/X-ray visuals, services bento, pinned first-visit timeline, team, reviews marquee, membership, sunrise CTA
- `/services` Services & pricing: search, sticky category index with scrollspy, detail drawer, itemized estimate, FAQ
- `/about` Manifesto that lights up word by word, story with counters, team grid with bio modal, pinned values, photo bento
- `/contact` 4-step booking form (validation, phone mask, calendar, .ics export, confirmation), live open/closed hours, Google Map, emergency band

## Notes
- Respects `prefers-reduced-motion` (pins become static lists, no smooth scroll or parallax).
- Mobile: sticky "Book appointment" bar appears after the hero and hides near the form and footer.
- The booking form is front-end only (logs to console). Hook it to Resend/Formspree in `components/BookingForm.tsx` `onSubmit`.
