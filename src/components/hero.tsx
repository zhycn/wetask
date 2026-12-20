"use client";

import { IconArrowRight, IconDice, IconFlame } from "./icons";
import { DailyRankCard } from "./daily-rank";

type Props = {
  todayDone: number;
  currentStreak: number;
  totalCheckins: number;
  yesterdayCount: number;
  totalTasks: number;
  listCount: number;
  dateLabel: string;
  greeting: string;
  onPick: () => void;
  onOpenAchievements: () => void;
};

export function Hero({
  todayDone,
  currentStreak,
  totalCheckins,
  yesterdayCount,
  totalTasks,
  listCount,
  dateLabel,
  greeting,
  onPick,
  onOpenAchievements,
}: Props) {
  return (
    <section className="relative pt-8 sm:pt-12 lg:pt-14" aria-labelledby="hero-title">
      <div className="grid items-center gap-10 lg:grid-cols-[1.4fr_0.6fr] lg:gap-8">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-line bg-raised/80 px-3 py-1.5 text-[12px] font-medium text-ink-soft shadow-soft">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full rounded-full bg-brand opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand" />
            </span>
            {dateLabel ? `${greeting}，今天是 ${dateLabel}` : greeting}
          </div>

          <h1
            id="hero-title"
            className="mt-5 text-[38px] leading-[1.08] font-bold tracking-tight text-balance sm:text-[52px] lg:text-[60px]"
          >
            不知道做什么时，
            <br />上{" "}
            <span className="relative inline-block text-brand">
              WeTask
              <svg
                aria-hidden="true"
                viewBox="0 0 200 12"
                preserveAspectRatio="none"
                className="absolute -bottom-1.5 left-0 h-2.5 w-full text-brand/45"
              >
                <path
                  d="M2 8.5C40 3.5 92 2.5 198 6.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-[15px] leading-[1.75] text-ink-soft sm:text-base">
            {totalTasks} 个 3–25 分钟就能做完的小事，已经按领域替你挑好。
            不用想「该做什么」，抽一个、做完、勾掉——今天的自己就算赢了一点。
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onPick}
              className="group inline-flex h-12 items-center gap-2.5 rounded-full bg-brand-solid pl-5 pr-6 text-[15px] font-semibold text-brand-ink shadow-[0_14px_30px_-14px_rgba(226,85,43,0.9)] transition hover:brightness-105 active:scale-[0.985]"
            >
              <IconDice className="h-[18px] w-[18px] transition-transform duration-300 group-hover:-rotate-12" />
              随机来一个
              <kbd className="ml-0.5 hidden rounded-md border border-white/25 bg-white/10 px-1.5 py-0.5 font-sans text-[10px] font-medium text-white/75 transition group-hover:border-white/40 sm:inline">
                R
              </kbd>
            </button>
            <button
              type="button"
              onClick={onOpenAchievements}
              className="inline-flex h-12 items-center gap-2 rounded-full border border-line bg-raised px-5 text-[15px] font-medium text-ink transition hover:border-line-strong hover:bg-sunken/60 active:scale-[0.985]"
            >
              我的成就
              <IconArrowRight className="h-4 w-4 text-ink-faint" />
            </button>
          </div>

          <dl className="mt-8 flex flex-wrap items-baseline gap-x-5 gap-y-3 text-[13px] sm:gap-x-7">
            <div className="flex items-baseline gap-2">
              <dt className="text-ink-faint">今日完成</dt>
              <dd className="num text-[17px] font-bold">{todayDone}</dd>
            </div>
            <div className="hidden h-3 w-px self-center bg-line sm:block" />
            <div className="flex items-baseline gap-2">
              <dt className="text-ink-faint">
                <IconFlame className="mr-1 inline-block h-3.5 w-3.5 align-[-0.15em] text-brand" />
                连续
              </dt>
              <dd className="num text-[17px] font-bold">{currentStreak}</dd>
              <span className="text-ink-faint">天</span>
            </div>
            <div className="hidden h-3 w-px self-center bg-line sm:block" />
            <div className="flex items-baseline gap-2">
              <dt className="text-ink-faint">累计</dt>
              <dd className="num text-[17px] font-bold">{totalCheckins}</dd>
              <span className="text-ink-faint">项</span>
            </div>
            <div className="hidden h-3 w-px self-center bg-line sm:block" />
            <div className="hidden items-baseline gap-2 sm:flex">
              <dt className="text-ink-faint">任务池</dt>
              <dd className="num text-[17px] font-bold">{listCount}</dd>
              <span className="text-ink-faint">个领域</span>
            </div>
          </dl>

          {todayDone === 0 && yesterdayCount > 0 && (
            <p className="mt-4 text-[12px] text-ink-faint">
              昨天完成 <span className="num font-semibold text-ink-soft">{yesterdayCount}</span>{" "}
              项，今天想继续吗？先来一个 5 分钟的就好。
            </p>
          )}

          <DailyRankCard todayDone={todayDone} compact className="mt-6 lg:hidden" />
        </div>

        <div className="relative hidden lg:block">
          <DailyRankCard todayDone={todayDone} />
        </div>
      </div>
    </section>
  );
}
