"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { toast } from "sonner";
import {
  Bookmark,
  ArrowUpRight,
  Calendar,
  MapPin,
  BadgeCheck,
  Camera as Instagram,
  Video as Youtube,
  BriefcaseBusiness as Linkedin,
  Clock,
  Users,
  Star,
  Check,
  X,
  Languages,
} from "lucide-react";
import type { Campaign, Creator, Poster } from "@/types";
import { posters } from "@/lib/api";
import { campaignFit, campaignPlatforms, useMyCreator } from "@/lib/profile";
import { formatCount, timeAgo, campaignValue, cityLabel } from "@/lib/format";
import { useStore } from "@/lib/store";
// Lucide has no brand icons; these stand-ins match the rest of the app.
export function PlatformIcon({
  platform,
  size,
}: {
  platform: string;
  size: number;
}) {
  if (platform === "YouTube") return <Youtube size={size} />;
  if (platform === "LinkedIn") return <Linkedin size={size} />;
  return <Instagram size={size} />;
}
// A brief's do's and don'ts, shown to creators wherever the brief appears.
export function DosDonts({
  dos = [],
  donts = [],
}: {
  dos?: string[];
  donts?: string[];
}) {
  if (!dos.length && !donts.length) return null;
  return (
    <div className="dos-donts">
      {dos.length > 0 && (
        <div className="do">
          <h3>Do’s</h3>
          <ul>
            {dos.map((d) => (
              <li key={d}>
                <Check size={15} aria-hidden />
                {d}
              </li>
            ))}
          </ul>
        </div>
      )}
      {donts.length > 0 && (
        <div className="dont">
          <h3>Don’ts</h3>
          <ul>
            {donts.map((d) => (
              <li key={d}>
                <X size={15} aria-hidden />
                {d}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
export { campaignPlatforms, campaignFit } from "@/lib/profile";
// The brand a campaign shows: the name and logo the poster entered, with the
// verified tick only when that name matches the verified poster account.
export function campaignBrand(c: Campaign) {
  const p = posters.find((p) => p.id === c.posterId) || posters[0];
  const name = c.brand?.trim() || p.name;
  return { p, name, verified: p.verified && name === p.name };
}
export function BrandMark({
  campaign: c,
  className = "",
}: {
  campaign: Campaign;
  className?: string;
}) {
  const { p, name } = campaignBrand(c);
  return c.brandLogo ? (
    <Image
      className={`monogram logo ${className}`}
      src={c.brandLogo}
      width={35}
      height={35}
      alt={`${name} logo`}
    />
  ) : (
    <span className={`monogram ${className}`} style={{ background: p.color }}>
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
}
export function CampaignCard({
  campaign: c,
  compact = false,
}: {
  campaign: Campaign;
  compact?: boolean;
}) {
  const { p, name, verified } = campaignBrand(c);
  const { saved, toggleSave } = useStore();
  return (
    <article className={`campaign-card ${compact ? "compact" : ""}`}>
      <div className="card-cover">
        <Link href={`/campaigns/${c.slug}`}>
          <Image
            src={c.image}
            alt={`${c.niche} campaign inspiration`}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
          />
        </Link>
        <span className="badge cover-badge">
          {c.featured
            ? "Featured"
            : c.urgent
              ? "Hiring now"
              : c.type === "Barter"
                ? "Barter collab"
                : "Open for creators"}
        </span>
        <button
          className={`save-button ${saved.includes(c.id) ? "saved" : ""}`}
          aria-label={
            saved.includes(c.id) ? "Unsave campaign" : "Save campaign"
          }
          onClick={() => toggleSave(c.id)}
        >
          <Bookmark
            size={18}
            fill={saved.includes(c.id) ? "currentColor" : "none"}
          />
        </button>
      </div>
      <div className="card-body">
        <Link className="poster-label" href={`/agency/${p.slug}`}>
          <BrandMark campaign={c} />
          {name}
          {verified && <BadgeCheck size={15} className="brand-text" />}
          <span className={`badge ${c.type === "Barter" ? "coral" : "soft"}`}>
            {c.type}
          </span>
        </Link>
        <Link href={`/campaigns/${c.slug}`}>
          <h3>{c.title}</h3>
        </Link>
        <div className="card-meta">
          {campaignPlatforms(c).map((p) => (
            <span key={p}>
              <PlatformIcon platform={p} size={14} /> {p}
            </span>
          ))}
          <span>
            <MapPin size={14} />
            {cityLabel(c.city)}
          </span>
        </div>
        <div className="chips">
          <span>{c.niche}</span>
          <span>{formatCount(c.followers)}+ followers</span>
          <span>{c.language}</span>
        </div>
        <div className="card-bottom">
          <div>
            <strong>{campaignValue(c).amount}</strong>
            <small>{campaignValue(c).label}</small>
          </div>
          <Link
            className="circle-link"
            aria-label={`View ${c.title}`}
            href={`/campaigns/${c.slug}`}
          >
            <ArrowUpRight size={20} />
          </Link>
        </div>
        <div className="card-foot">
          <span>
            <Clock size={12} />
            {timeAgo(c.posted)}
          </span>
          <span>{c.needed} creator spots</span>
        </div>
      </div>
    </article>
  );
}
const EASE_OUT = [0.23, 1, 0.32, 1] as const;
// A text-first campaign row for the creator feed: just enough to decide
// whether to open the brief. Applying hands off to the campaign page, where
// the pitch dialog and eligibility checks live.
export function CampaignFeedCard({ campaign: c }: { campaign: Campaign }) {
  const { p, name, verified } = campaignBrand(c);
  const s = useStore();
  const router = useRouter();
  const reduce = useReducedMotion();
  // Bumped on each save so the ring re-plays; never on unsave.
  const [burst, setBurst] = useState(0);
  const saved = s.saved.includes(c.id);
  const application = s.applications.find(
    (a) =>
      a.campaignId === c.id &&
      a.creatorId === s.me.creatorId &&
      a.status !== "Withdrawn",
  );
  // Only a creator has requirements to meet; other roles see plain facts.
  const me = useMyCreator();
  const fit = s.role === "Creator" ? campaignFit(c, me) : null;
  const requirements = [
    { key: "city", Icon: MapPin, text: cityLabel(c.city), ok: fit?.city },
    { key: "language", Icon: Languages, text: c.language, ok: fit?.language },
    {
      key: "followers",
      Icon: Users,
      text: `${formatCount(c.followers)}+ followers`,
      ok: fit?.followers,
    },
    ...(c.minEngagement
      ? [
          {
            key: "engagement",
            Icon: Star,
            text: `${c.minEngagement}%+ engagement`,
            ok: fit?.engagement,
          },
        ]
      : []),
  ];
  const value = campaignValue(c);
  const toggleSave = () => {
    if (!saved) setBurst((b) => b + 1);
    s.toggleSave(c.id);
  };
  const apply = () => {
    if (s.role === "Creator") router.push(`/campaigns/${c.slug}?apply=1`);
    else if (s.role === "Guest")
      router.push(`/login?next=/campaigns/${c.slug}`);
    else toast.info("Switch to Creator using the demo role selector to apply.");
  };
  return (
    <article className="feed-card">
      <div className="feed-card-head">
        {/* A bigger click target for the title link, so it stays out of the
            tab order and the accessibility tree. */}
        <Link
          className="feed-card-thumb"
          href={`/campaigns/${c.slug}`}
          tabIndex={-1}
          aria-hidden
        >
          {c.image && <Image src={c.image} alt="" fill sizes="64px" />}
        </Link>
        <div>
          <div className="feed-card-brand-row">
            <Link className="feed-card-brand" href={`/agency/${p.slug}`}>
              <BrandMark campaign={c} />
              {name}
              {verified && (
                <BadgeCheck
                  size={14}
                  className="brand-text"
                  role="img"
                  aria-label="Verified"
                />
              )}
            </Link>
            <span className={`badge ${c.type === "Barter" ? "coral" : "soft"}`}>
              {c.type}
            </span>
          </div>
          <Link className="feed-card-title" href={`/campaigns/${c.slug}`}>
            <h3>{c.title}</h3>
          </Link>
        </div>
      </div>
      <ul className="feed-card-meta">
        {campaignPlatforms(c).map((pl) => {
          const miss = fit?.platform === false;
          return (
            <li key={pl} className={miss ? "miss" : undefined}>
              {miss ? (
                <X size={14} aria-hidden />
              ) : (
                <PlatformIcon platform={pl} size={14} />
              )}
              {pl}
              {miss && (
                <span className="visually-hidden">
                  {" "}
                  (add this platform to your profile)
                </span>
              )}
            </li>
          );
        })}
        {requirements.map(({ key, Icon, text, ok }) => (
          <li key={key} className={ok === false ? "miss" : undefined}>
            {ok === false ? (
              <X size={14} aria-hidden />
            ) : (
              <Icon size={14} aria-hidden />
            )}
            {text}
            {ok === false && (
              <span className="visually-hidden">
                {" "}
                (you don’t meet this yet)
              </span>
            )}
          </li>
        ))}
      </ul>
      <dl className="feed-card-facts">
        <div>
          <dt>{c.type === "Paid" ? "Budget per creator" : value.label}</dt>
          <dd>{value.amount}</dd>
        </div>
        <div>
          <dt>Deadline</dt>
          <dd>
            <Calendar size={14} aria-hidden />
            Closes{" "}
            {new Date(c.deadline).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
            })}
          </dd>
        </div>
      </dl>
      <div className="feed-card-actions">
        <button
          type="button"
          className={`button secondary small feed-save ${saved ? "saved" : ""}`}
          aria-pressed={saved}
          aria-label={`Save ${c.title}`}
          onClick={toggleSave}
        >
          <span className="feed-save-icon" aria-hidden>
            {burst > 0 && !reduce && (
              <motion.span
                key={burst}
                className="feed-save-ring"
                initial={{ opacity: 0.5, scale: 0.6 }}
                animate={{ opacity: 0, scale: 1.6 }}
                transition={{ duration: 0.45, ease: EASE_OUT }}
              />
            )}
            <AnimatePresence initial={false}>
              <motion.span
                key={saved ? "on" : "off"}
                initial={
                  reduce
                    ? { opacity: 0 }
                    : { opacity: 0, scale: saved ? 0.5 : 0.85 }
                }
                animate={{ opacity: 1, scale: 1 }}
                exit={{
                  opacity: 0,
                  scale: reduce ? 1 : 0.85,
                  transition: { duration: 0.12, ease: EASE_OUT },
                }}
                transition={
                  saved && !reduce
                    ? { type: "spring", duration: 0.35, bounce: 0.3 }
                    : { duration: 0.15, ease: EASE_OUT }
                }
              >
                <Bookmark size={16} fill={saved ? "currentColor" : "none"} />
              </motion.span>
            </AnimatePresence>
          </span>
          {/* Visual label only; the accessible state is aria-pressed. */}
          <span className="feed-save-label" aria-hidden>
            {saved ? "Saved" : "Save"}
          </span>
        </button>
        {application ? (
          <Link
            className="feed-card-status"
            href="/c/applications"
            aria-label={`Application ${application.status.toLowerCase()}. View your applications`}
          >
            <span
              className={`badge status-${application.status.toLowerCase()}`}
            >
              {application.status}
            </span>
            <ArrowUpRight size={16} aria-hidden />
          </Link>
        ) : (
          <button
            type="button"
            className="button small"
            disabled={c.status !== "Live"}
            aria-label={`Apply to ${c.title}`}
            onClick={apply}
          >
            {c.status === "Live" ? "Apply" : c.status}
            <ArrowUpRight size={16} aria-hidden />
          </button>
        )}
      </div>
    </article>
  );
}
export function CreatorCard({ creator: c }: { creator: Creator }) {
  const { shortlist, toggleShortlist } = useStore();
  return (
    <article className="creator-card">
      <div className="creator-photo">
        <Link href={`/creator/${c.username}`}>
          <Image
            src={c.avatar}
            alt={c.name}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
          />
        </Link>
        <button
          className={`save-button ${shortlist.includes(c.id) ? "saved" : ""}`}
          aria-label={`Shortlist ${c.name}`}
          onClick={() => toggleShortlist(c.id)}
        >
          <Bookmark
            size={18}
            fill={shortlist.includes(c.id) ? "currentColor" : "none"}
          />
        </button>
        <span className="creator-category">{c.niche} creator</span>
      </div>
      <div className="creator-body">
        <Link href={`/creator/${c.username}`}>
          <h3>
            {c.name}
            {c.verified && <BadgeCheck size={17} className="brand-text" />}
          </h3>
        </Link>
        <span className="muted creator-city">
          <MapPin size={13} />
          {c.city} <span>•</span> {c.platform}
        </span>
        <div className="creator-stats">
          <div>
            <strong>{formatCount(c.followers)}</strong>
            <small>Followers</small>
          </div>
          <div>
            <strong>{c.engagement}%</strong>
            <small>Engagement</small>
          </div>
          <Link href={`/creator/${c.username}`} aria-label={`View ${c.name}`}>
            <ArrowUpRight size={20} />
          </Link>
        </div>
      </div>
    </article>
  );
}
export function PosterStats({ poster: p }: { poster: Poster }) {
  return (
    <div className="poster-stats">
      <div>
        <BriefIcon />
        <strong>{p.posted}</strong>
        <span>Campaigns posted</span>
      </div>
      <div>
        <Users size={18} />
        <strong>{p.hired}</strong>
        <span>Creators hired</span>
      </div>
      <div>
        <Clock size={18} />
        <strong>{p.response} hours</strong>
        <span>Avg. response</span>
      </div>
      <div>
        <Star size={18} />
        <strong>{p.rating.toFixed(1)} / 5</strong>
        <span>{p.reviews} creator reviews</span>
      </div>
    </div>
  );
}
function BriefIcon() {
  return <BadgeCheck size={18} />;
}
