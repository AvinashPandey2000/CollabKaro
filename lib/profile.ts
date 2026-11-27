// The signed-in creator's own edits live in `store.profile` (a flat string map,
// mirrored to the API). These helpers lay those edits over the catalogue
// record, so the media kit, the campaign fit checks and the brand's view all
// read the same profile.
import { useStore } from "./store";
import { creatorFor } from "./api";
import { servesCity } from "./format";
import { deliverableFormats, findFormat } from "./campaign-options";
import type { Campaign, Creator, PlatformStats } from "@/types";

/** What a creator enters per platform. Self-reported until accounts connect. */
export interface ProfilePlatform {
  name: string;
  handle: string;
  followers: number;
  engagement?: number;
  avgViews?: number;
}

const list = (v?: string) =>
  v === undefined
    ? undefined
    : v
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);
function json<T>(v?: string): T | undefined {
  if (!v) return undefined;
  try {
    return JSON.parse(v) as T;
  } catch {
    return undefined;
  }
}

/** The rate-card line for a campaign deliverable, e.g. "Instagram Reel". */
export const rateType = (platform: string, formatLabel: string) =>
  `${platform} ${formatLabel}`;

export function withProfile(base: Creator, p: Record<string, string>): Creator {
  const niches = list(p.niches)?.length
    ? list(p.niches)!
    : p.niche
      ? [p.niche, ...base.niches.filter((n) => n !== p.niche)]
      : base.niches;
  const languages = list(p.languages)?.length
    ? list(p.languages)!
    : p.language
      ? [p.language]
      : base.languages;
  const own = json<ProfilePlatform[]>(p.platforms);
  const platforms: PlatformStats[] = own
    ? own.map((x) => ({
        ...base.platforms.find((b) => b.name === x.name),
        ...x,
      }))
    : base.platforms;
  const top = [...platforms].sort((a, b) => b.followers - a.followers)[0];
  const price = Number(p.rate) || base.price;
  const rates =
    json<{ type: string; price: number }[]>(p.rates) ??
    base.rates.map((r) => (r.type === "Reel" && p.rate ? { ...r, price } : r));
  return {
    ...base,
    name: p.name || base.name,
    bio: p.bio || base.bio,
    city: p.city || base.city,
    niche: niches[0] ?? base.niche,
    niches,
    languages,
    platforms,
    platform: own && top ? top.name : base.platform,
    followers: own ? (top?.followers ?? 0) : base.followers,
    engagement: own && top?.engagement ? top.engagement : base.engagement,
    price,
    rates,
    turnaround: Number(p.turnaround) || base.turnaround,
    revisions:
      p.revisions !== undefined && p.revisions !== ""
        ? Number(p.revisions)
        : base.revisions,
    collabTypes: list(p.collabTypes) ?? base.collabTypes,
    shootTypes: list(p.shootTypes) ?? base.shootTypes,
    equipment: list(p.equipment) ?? base.equipment,
    restrictions: list(p.restrictions) ?? base.restrictions,
  };
}

/** The creator profile the signed-in user acts as, with their edits applied. */
export function useMyCreator() {
  const s = useStore();
  return withProfile(creatorFor(s.me.creatorId), s.profile);
}

export const campaignPlatforms = (c: Campaign) =>
  c.platforms?.length ? c.platforms : [c.platform];

// Every requirement a brand sets in the campaign builder, checked against the
// creator. Follower and engagement minimums apply per platform the campaign
// asks for, not to the creator's biggest account elsewhere.
export function campaignFit(c: Campaign, me: Creator) {
  const wanted = campaignPlatforms(c);
  const on = me.platforms.filter((p) => wanted.includes(p.name));
  return {
    platform: on.length > 0,
    followers: on.some((p) => p.followers >= c.followers),
    engagement:
      !c.minEngagement ||
      on.some((p) => (p.engagement ?? me.engagement) >= c.minEngagement!),
    niche: me.niches.includes(c.niche) || me.niche === c.niche,
    city: servesCity(c.city, me.city),
    language: me.languages.includes(c.language),
    // No collab types chosen yet means the creator hasn't ruled any out.
    collabType: !me.collabTypes.length || me.collabTypes.includes(c.type),
  };
}

/** Hard requirements only; niche is a soft match the brand can waive. */
export function meetsRequirements(c: Campaign, me: Creator) {
  const { niche, ...hard } = campaignFit(c, me);
  void niche;
  return Object.values(hard).every(Boolean);
}

/**
 * A starting quote from the creator's own rate card for this campaign's
 * deliverables. Undefined when the rate card doesn't cover all of them.
 */
export function suggestedQuote(c: Campaign, me: Creator) {
  let total = 0;
  for (const d of c.deliverables) {
    const label = d.platform && findFormat(d.platform, d.format)?.label;
    const rate =
      label &&
      me.rates.find((r) => r.type === rateType(d.platform!, label))?.price;
    if (!rate) return undefined;
    total += rate * (d.quantity || 1);
  }
  return total || undefined;
}

/** Rate-card lines for the platforms a creator is on. */
export const rateTypesFor = (platformNames: string[]) =>
  platformNames.flatMap((p) =>
    (deliverableFormats[p] ?? []).map((f) => rateType(p, f.label)),
  );

/** What brands filter and check on; drives the profile checklist. */
export function profileGaps(me: Creator, portfolioCount: number) {
  return [
    { label: "An About you of 20+ characters", done: me.bio.length >= 20 },
    {
      label: "At least one platform with handle and followers",
      done: me.platforms.some((p) => p.handle && p.followers > 0),
    },
    { label: "Your niches", done: me.niches.length > 0 },
    { label: "Languages you create in", done: me.languages.length > 0 },
    {
      label: "Engagement rate on your platforms",
      done: me.platforms.some((p) => (p.engagement ?? 0) > 0),
    },
    {
      label: "Rates for the formats you make",
      done: rateTypesFor(me.platforms.map((p) => p.name)).some((t) =>
        me.rates.some((r) => r.type === t && r.price > 0),
      ),
    },
    { label: "Collab types you accept", done: me.collabTypes.length > 0 },
    { label: "At least one piece of work", done: portfolioCount > 0 },
  ];
}
