# Product

<!-- impeccable:product-schema 1 -->

<!-- Written by `impeccable init` on 2026-10-25 from repository evidence (README.md, docs/research.md, .claude/skills/creator-brand-marketplace). The interview was skipped at the user's request; facts marked (inferred) are unconfirmed. -->

## Platform

web

## Users

- **Creators**: Indian content creators, with nano/micro and regional-language creators made deliberately visible. They browse campaigns, check eligibility, apply with a pitch and a quote, track applications, keep a public media kit and portfolio, chat with brands, and deliver against a checklist once hired.
- **Brands and agencies** (one "Brand-Agency" role): they post campaigns through a wizard, review applicants on a drag-and-drop pipeline, discover, shortlist and compare creators (up to three at a time), make deals, and keep payment records.
- **Operators (Admin)**: they review verification and moderation queues.
- **Guests**: they evaluate the marketplace from either side before signing up.

## Product Purpose

CollabKaro ("Collab karo. Grow karo.") is a two-sided marketplace for India where brands post paid, barter and affiliate collaborations and creators apply to them. It acts as neutral middleware. Success means collaborations that are useful, trustworthy, fair and commercially sustainable for both sides. Neither side is favoured by default (inferred from the project skill's two-sided evaluation rule).

## Positioning

The model is a job board applied to creator collaborations (Naukri was the reference pattern). Every campaign shows the brand, location, eligibility, budget and application status up front. Brands carry a public track record (payments, turnaround, reviews), and contact details stay masked until hire. Smaller and regional-language creators get fair visibility. (Inferred: the user has not confirmed which of these is the primary differentiator.)

## Operating Context

- Built for India: ₹ amounts with Indian units (K / L / Cr), regional languages, Tier-2/3 cities, and a Devanagari font fallback (Mukta).
- The main flows are browse → apply → track for creators, post → review pipeline → hire → deal/contract → deliverables for brands, chat with masked contacts, notifications, and free tools (engagement calculator, rate estimator, brief template).
- There are two runtime modes. The self-contained demo uses fictional data and mocked auth, and keeps its state in localStorage under `collabkaro-demo-v1`. Backend mode (`NEXT_PUBLIC_API_URL`) talks to the NestJS/PostgreSQL API in `../socialMediaNaukriBackend`, with phone-OTP login and real-time chat over Socket.IO.

## Capabilities and Constraints

- Stack: Next.js 16 (a version that differs from what training data assumes, so read `node_modules/next/dist/docs/` first), React 19, Tailwind 4, Radix, cmdk, Zustand, Recharts, dnd-kit, Lucide icons, and locally bundled fonts.
- Campaign types are Paid (shown as a range), Barter (shown as "Worth ₹max") and Affiliate (shown as "Up to ₹max (commission-based)"). Barter is a deliberate part of the product.
- Not live yet: real payments, escrow, payouts, TDS/GST, legally valid e-sign, social account sync, email, real verification and moderation. Contracts are a draft template that needs lawyer and CA review.
- Open product gaps (see the roadmap): per-campaign deal terms, explainable match reasons, two-sided content review, structured offers in chat, a disclosure reminder, and server-enforced pipeline ownership.
- Undecided: the launch stage, meaning whether the demo labels come off and when.

## Brand Commitments

- **Name and mark:** the name is CollabKaro, and the logo is a custom speech-bubble SVG.
- **Voice:** warm, short and confident, written in the second person. Headlines are punchy fragments ending in a full stop. Light Hinglish is a signature used sparingly, and instructions, errors and legal copy stay in plain English.
- **Respect for both sides:** "authentic voices", never "influencers to use".
- **Copy rules:** buttons are verb-first and specific, and the copy avoids AI filler words.
- The detailed rules live in `.claude/skills/creator-brand-marketplace/references/content-guidelines.md`.

## Evidence on Hand

- **Sample catalogue:** fictional data in `data/index.ts` covering 36 creators, 14 posters and 40 campaigns, plus seeded applications, messages and notifications. Community counts must equal these data counts.
- **Images:** sample photos are listed in `docs/photo-sources.md`.
- **Research and verification:** reference research is in `docs/research.md` and measured results are in `docs/verification.md`.
- **Absent:** there are no real customers, testimonials, case studies, user counts, market statistics or press. Never fabricate them. Metrics, rates, reviews and companies must be labelled as sample, illustrative or demo.

## Product Principles

1. **Neutral middleware.** Evaluate every change from the creator, brand and operator side.
2. **Claims match the implementation.** Trust signals ("Verified", "Pays on time") render only from data, and mocked capabilities are labelled.
3. **Transparency before the click.** Budget, deliverables, usage rights, eligibility and track record are visible before anyone commits.
4. **Fair visibility.** Small and regional creators are discoverable, and no ranking is based on follower count alone.
5. **No dark patterns.** There is no fake urgency, no hidden fees and no pre-ticked consent.

## Accessibility & Inclusion

- **Controls:** labelled, keyboard reachable, with `aria-pressed`/`aria-label` where needed.
- **Motion:** respects reduced-motion.
- **Theme and width:** light and dark themes, and no horizontal overflow at 375px.
- **Testing:** an axe check runs in Playwright.
- **Language:** Devanagari text renders correctly.
