---
target: creator dashboard + CampaignFeedCard
total_score: 24
max_score: 40
na_heuristics: 
p0_count: 1
p1_count: 2
target_identity: "file:/Users/avinashpandey/Documents/socialMediaNaukri/components/workspace.tsx"
target_fingerprint: "sha256:44d28d4fafafee486f91885cbdb6fe1aa90ed5b2f785cc15c24a2cca3b30c81a"
target_path: /Users/avinashpandey/Documents/socialMediaNaukri/components/workspace.tsx
timestamp: 2026-10-24T19-07-45Z
slug: components-workspace-tsx
---
# Critique: creator dashboard (components/workspace.tsx Dashboard) + CampaignFeedCard (components/cards.tsx)

Design authority: no DESIGN.md; used .claude/skills/creator-brand-marketplace/references/design-system.md + app/globals.css.

## Heuristics: 24/40
1 Status 3 · 2 Real world 3 · 3 Control 3 · 4 Consistency 2 · 5 Error prevention 2 · 6 Recognition 3 · 7 Efficiency 2 · 8 Minimalist 2 · 9 Error recovery 2 · 10 Help 2

## Specificity
Generic SaaS dashboard skeleton (greeting, 4 KPI tiles, chart + ring, card row, two lists) with an India skin. CampaignFeedCard is the most considered piece but drops the product's differentiator (location/eligibility up front).

## Detector
CLI: 0 findings. Live overlay: 7 — tiny-text x4 (11px stat-tile <small>, workspace.tsx:139-141), unbalanced-heading (feed card h3, cards.tsx:265), kicker-above-heading (workspace.tsx:74), skipped-heading h1→h3 (workspace.tsx:149, axe heading-order agrees). axe: no contrast violations. No overflow at 375px.

## Priority issues
1. [P0] CampaignFeedCard hides city, platform, language, min followers while offering Apply (cards.tsx:208-352 vs CampaignCard 162-176). Fix: add a facts/chips row; mark Not eligible; soften Apply when ineligible.
2. [P1] Hierarchy inverts the creator's job: sample earnings chart + profile ring (workspace.tsx:146-188) sit above opportunities; on mobile the feed starts ~3 screens down. Fix: updates + feed first, stats next, earnings/profile last; collapse ring to a one-liner on mobile.
3. [P1] Type and spacing have no scale; colour bypasses tokens. ~20 font sizes 10-29px; dashboard h1 35px vs doc 46px; feed h3 17px, section h2 20/25px; 11px captions; spacing 17/35/13px. EarningsChart hard-codes #6C3BFF (charts.tsx:26,53,96,122) so dark mode keeps light violet; strength ring hard-coded 84% (globals.css:3197) ignores real strength.
4. [P2] Feed card rows misalign (1- vs 2-line titles); "Applied" styled as a secondary button identical to Save instead of badge status-*; Save competes with Apply.
5. [P2] Filler copy: "Your creative journey" x4; "A few collabs with your name on them." over unranked campaigns.slice(0,3) (workspace.tsx:202).

## Personas
Nano creator, Tier-2, phone: feed 3 screens down; no city/language; taps Apply then finds ineligibility; no days-left.
Power creator, 10 applications: 3 updates only; Applied without status; stat tiles not clickable.

## Minor
Stat tiles not links; same Briefcase icon for every update; empty activity is a bare <p> not <Empty>; "+33% this month" in success green beside SAMPLE DATA; design-system doc stale (eyebrow 10px vs 12px in CSS).
