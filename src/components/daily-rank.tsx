import {
  DAILY_MAX_COUNT,
  DAILY_RANK_STEP,
  DAILY_RANKS,
  getDailyRankState,
  type DailyRank,
} from "@/lib/ranks";
import { cn } from "@/lib/utils";
import { IconSparkle } from "./icons";

type BadgeProps = {
  rank: DailyRank;
  size: number;
  muted?: boolean;
};

function DailyRankBadge({ rank, size, muted = false }: BadgeProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative grid shrink-0 place-items-center rounded-[28%] shadow-soft",
        muted && "opacity-45 saturate-50",
      )}
      style={{
        width: size,
        height: size,
        backgroundImage: rank.gradient,
        color: rank.ink,
        boxShadow: muted ? undefined : `0 16px 30px -16px ${rank.glow}`,
      }}
    >
      <span className="absolute inset-[9%] rounded-[25%] border border-white/35" />
      <span
        className="relative font-black leading-none tracking-[-0.08em]"
        style={{ fontSize: Math.round(size * 0.46) }}
      >
        {rank.glyph}
      </span>
    </span>
  );
}

function RankStars({ stars, className }: { stars: number; className?: string }) {
  return (
    <span aria-hidden="true" className={cn("flex items-center gap-0.5", className)}>
      {Array.from({ length: DAILY_RANK_STEP }, (_, index) => (
        <svg
          key={index}
          viewBox="0 0 20 20"
          className={cn("h-3.5 w-3.5", index < stars ? "text-brand" : "text-line-strong")}
        >
          <path
            d="M10 1.8l2.5 5.1 5.6.8-4 3.9.9 5.6-5-2.7-5 2.7.9-5.6-4-3.9 5.6-.8z"
            fill="currentColor"
          />
        </svg>
      ))}
    </span>
  );
}

type Props = {
  todayDone: number;
  compact?: boolean;
  className?: string;
};

export function DailyRankCard({ todayDone, compact = false, className }: Props) {
  const { rank, stars, nextRank, nextStars, progress, maxed } = getDailyRankState(todayDone);
  const displayRank = rank ?? nextRank;
  const topRank = DAILY_RANKS[DAILY_RANKS.length - 1];
  const name = rank ? `${rank.name}${stars}星` : "尚未点亮";
  const cheer = rank ? rank.cheer : "点亮第一颗星，开启今日段位";
  const caption = maxed
    ? todayDone > DAILY_MAX_COUNT
      ? `今日满级 · 已超额 ${todayDone - DAILY_MAX_COUNT} 项`
      : "今日满级 · 明天再来"
    : todayDone < DAILY_RANK_STEP
      ? `再完成 ${DAILY_RANK_STEP - todayDone} 项，达成今日保底`
      : nextRank
        ? `再完成 1 项，${nextStars === 1 && rank ? "晋升" : "点亮"} ${nextRank.name}${nextStars}星`
        : "";
  const countLabel = `${Math.min(todayDone, DAILY_MAX_COUNT)} / ${DAILY_MAX_COUNT}`;

  const bar = (
    <div
      role="progressbar"
      aria-label="今日段位星级"
      aria-valuemin={0}
      aria-valuemax={DAILY_RANK_STEP}
      aria-valuenow={stars}
      className="mt-2 h-1.5 overflow-hidden rounded-full bg-sunken"
    >
      <div
        className="h-full rounded-full transition-[width] duration-500 ease-out"
        style={{
          width: `${Math.round(progress * 100)}%`,
          backgroundImage: displayRank?.gradient,
        }}
      />
    </div>
  );

  if (compact) {
    return (
      <div className={cn("rounded-2xl border border-line bg-raised/70 px-4 py-3", className)}>
        <div className="flex items-center justify-between gap-3 text-[11.5px]">
          <span className="font-medium text-ink-faint">今日段位</span>
          <span className="num font-medium text-ink-faint">今日 {todayDone} 项</span>
        </div>
        <div className="mt-3 flex items-center gap-3">
          {displayRank && <DailyRankBadge rank={displayRank} size={46} muted={!rank} />}
          <div className="min-w-0 flex-1">
            <p className="text-[17px] leading-tight font-bold">{name}</p>
            <RankStars stars={stars} className="mt-1" />
            <p className="mt-1 truncate text-[11px] text-ink-faint">{cheer}</p>
          </div>
        </div>
        {bar}
        <p className="mt-2 text-center text-[11px] text-ink-faint">{caption}</p>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "animate-rise relative overflow-hidden rounded-[28px] border border-line bg-raised p-6 shadow-soft",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-12 -right-10 h-40 w-40 rounded-full blur-2xl"
        style={{ backgroundColor: displayRank ? displayRank.glow : undefined }}
      />
      <div className="relative flex items-center justify-between gap-3">
        <span className="text-[13px] font-semibold text-ink-soft">今日段位</span>
        <span className="inline-flex items-center gap-1 rounded-full bg-sunken px-2 py-1 text-[11px] font-medium text-ink-soft">
          <IconSparkle className="h-3 w-3 text-brand" />每 {DAILY_RANK_STEP} 项升一段
        </span>
      </div>

      <div className="relative mt-5 flex items-center gap-4">
        {displayRank && <DailyRankBadge rank={displayRank} size={88} muted={!rank} />}
        <div className="min-w-0">
          <p className="text-[24px] leading-tight font-bold tracking-tight">{name}</p>
          <RankStars stars={stars} className="mt-1.5" />
          <p className="mt-1.5 text-[11.5px] leading-snug text-ink-soft">{cheer}</p>
        </div>
      </div>

      <div className="relative mt-5">
        <div className="flex items-center justify-between gap-3 text-[11.5px]">
          <span className="font-medium text-ink-soft">{caption}</span>
          <span className="num shrink-0 font-semibold text-ink-soft">{countLabel}</span>
        </div>
        {bar}
        <p className="mt-3 text-center text-[11px] text-ink-faint">
          最高段位 · {topRank?.name ?? "大师"}（{DAILY_MAX_COUNT} 项）
        </p>
      </div>
    </div>
  );
}
