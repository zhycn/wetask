"use client";

import { useEffect, useRef } from "react";
import type { TaskList } from "@/data/types";
import { TIME_FILTERS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { IconChevronDown, IconClose, IconEyeOff, IconSearch, IconUndo } from "./icons";
import { hasOpenModal } from "./modal";

export type Filters = {
  category: string;
  maxMin: number | null;
  query: string;
  hideDone: boolean;
};

export const EMPTY_FILTERS: Filters = {
  category: "all",
  maxMin: null,
  query: "",
  hideDone: false,
};

type Props = {
  lists: TaskList[];
  hiddenIds: ReadonlySet<string>;
  filters: Filters;
  visibleCount: number;
  totalCount: number;
  doneCount: number;
  onChange: (next: Filters) => void;
};

const selectBase =
  "h-10 w-full appearance-none truncate rounded-full border bg-raised pl-2.5 pr-7 text-[12.5px] font-medium transition focus:border-brand/40 focus:outline-none focus:ring-2 focus:ring-brand/15 sm:h-9 sm:pl-3 sm:pr-8 sm:text-[13px]";

export function FilterBar({
  lists,
  hiddenIds,
  filters,
  visibleCount,
  totalCount,
  doneCount,
  onChange,
}: Props) {
  const searchRef = useRef<HTMLInputElement>(null);

  const dirty =
    filters.category !== "all" ||
    filters.maxMin !== null ||
    filters.query !== "" ||
    filters.hideDone;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target?.tagName === "INPUT" || target?.tagName === "TEXTAREA" || target?.isContentEditable;
      if (
        event.key === "/" &&
        !typing &&
        !hasOpenModal() &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey
      ) {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <section id="pool" aria-label="筛选任务" className="mt-10 border-y border-line/70 py-3">
      <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
        <div className="relative w-full min-w-0 sm:w-auto sm:flex-1">
          <IconSearch className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-faint" />
          <input
            ref={searchRef}
            type="search"
            value={filters.query}
            onChange={(event) => onChange({ ...filters, query: event.target.value })}
            placeholder="搜一搜想做的事…"
            aria-label="搜索微任务"
            className="h-10 w-full rounded-full border border-line bg-raised pr-8 pl-9 text-[13px] text-ink transition placeholder:text-ink-faint focus:border-brand/40 focus:outline-none focus:ring-2 focus:ring-brand/15 sm:h-9"
          />
          {filters.query && (
            <button
              type="button"
              onClick={() => {
                onChange({ ...filters, query: "" });
                searchRef.current?.focus();
              }}
              aria-label="清空搜索"
              className="absolute top-1/2 right-2 grid h-5 w-5 -translate-y-1/2 place-items-center rounded-full text-ink-faint hover:bg-sunken hover:text-ink"
            >
              <IconClose className="h-3 w-3" />
            </button>
          )}
        </div>

        <label className="relative min-w-0 flex-1 sm:w-[140px] sm:flex-none">
          <span className="sr-only">分类筛选</span>
          <select
            aria-label="分类筛选"
            value={filters.category}
            onChange={(event) => onChange({ ...filters, category: event.target.value })}
            className={cn(
              selectBase,
              filters.category !== "all"
                ? "border-brand/25 bg-brand-soft text-brand-solid"
                : "border-line text-ink-soft hover:border-line-strong hover:text-ink",
            )}
          >
            <option value="all">✨ 全部 {totalCount}</option>
            {lists.map((list) => (
              <option key={list.id} value={list.id}>
                {list.icon} {list.name}{" "}
                {list.tasks.filter((task) => !hiddenIds.has(task.id)).length}
              </option>
            ))}
          </select>
          <IconChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint" />
        </label>

        <label className="relative min-w-0 flex-1 sm:w-[116px] sm:flex-none">
          <span className="sr-only">时长筛选</span>
          <select
            aria-label="时长筛选"
            value={filters.maxMin === null ? "all" : String(filters.maxMin)}
            onChange={(event) =>
              onChange({
                ...filters,
                maxMin: event.target.value === "all" ? null : Number(event.target.value),
              })
            }
            className={cn(
              selectBase,
              filters.maxMin !== null
                ? "border-brand/25 bg-brand-soft text-brand-solid"
                : "border-line text-ink-soft hover:border-line-strong hover:text-ink",
            )}
          >
            {TIME_FILTERS.map((option) => (
              <option key={option.label} value={option.value === null ? "all" : option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <IconChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint" />
        </label>

        <button
          type="button"
          onClick={() => onChange({ ...filters, hideDone: !filters.hideDone })}
          aria-pressed={filters.hideDone}
          aria-label="隐藏今天已完成的微任务"
          className={cn(
            "inline-flex h-10 w-10 shrink-0 items-center justify-center gap-1.5 rounded-full border text-[12px] font-medium transition sm:h-9 lg:w-auto lg:justify-start lg:px-3",
            filters.hideDone
              ? "border-brand/25 bg-brand-soft text-brand-solid"
              : "border-line bg-raised text-ink-soft hover:border-line-strong",
          )}
        >
          <IconEyeOff className="h-4 w-4 lg:hidden" />
          <span
            className={cn(
              "hidden h-3.5 w-3.5 place-items-center rounded-full border lg:grid",
              filters.hideDone
                ? "border-brand-solid bg-brand-solid text-brand-ink"
                : "border-line-strong",
            )}
          >
            {filters.hideDone && (
              <svg viewBox="0 0 12 12" className="h-2 w-2" fill="none">
                <path
                  d="M2 6.2 4.6 8.8 10 3.4"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </span>
          <span className="hidden lg:inline">隐藏已完成</span>
          <span className="sr-only lg:hidden">隐藏已完成</span>
        </button>

        {dirty && (
          <button
            type="button"
            onClick={() => onChange(EMPTY_FILTERS)}
            aria-label="重置筛选"
            title="重置筛选"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line text-[12px] text-ink-soft transition hover:border-line-strong hover:text-ink sm:h-9 lg:w-auto lg:gap-1.5 lg:px-3"
          >
            <IconUndo className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">重置筛选</span>
          </button>
        )}

        <p className="ml-auto hidden shrink-0 text-[12px] whitespace-nowrap text-ink-faint lg:block">
          显示 <span className="num font-semibold text-ink-soft">{visibleCount}</span> 项 ·
          今日共完成 <span className="num font-semibold text-ink-soft">{doneCount}</span> 项
        </p>
      </div>
    </section>
  );
}
