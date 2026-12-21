"use client";

import { useEffect } from "react";
import type { MicroTask, TaskList } from "@/data/types";
import { Button } from "@/components/ui/button";
import { Modal } from "./modal";
import { IconArrowRight, IconCheck, IconClose, IconDice, IconEyeOff, IconSparkle } from "./icons";
import { withAlpha } from "@/lib/utils";

type Pick = { task: MicroTask; list: TaskList } | null;

type Props = {
  open: boolean;
  pick: Pick;
  scopeLabel: string;
  onClose: () => void;
  onReroll: () => void;
  onComplete: () => void;
  onOpenAchievements: () => void;
  onBrowse: () => void;
  progress: { done: number; total: number } | null;
  onHide: () => void;
  hiddenCount: number;
  onOpenHidden: () => void;
};

export function TaskPicker({
  open,
  pick,
  scopeLabel,
  onClose,
  onReroll,
  onComplete,
  onOpenAchievements,
  onBrowse,
  progress,
  onHide,
  hiddenCount,
  onOpenHidden,
}: Props) {
  const color = pick?.list.color ?? "#e2552b";

  // 打开时按 R 换一条；Enter 交给主按钮原生触发
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.tagName === "INPUT" || target?.isContentEditable) return;
      if (event.key.toLowerCase() === "r" && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault();
        onReroll();
        return;
      }
      // 焦点还在弹层本身时，回车 = 直接打卡；焦点在按钮上时交给按钮原生行为
      if (event.key === "Enter" && document.activeElement?.getAttribute("role") === "dialog") {
        event.preventDefault();
        onComplete();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onReroll, onComplete]);

  return (
    <Modal open={open} onClose={onClose} labelledBy="picker-title" className="sm:max-w-[452px]">
      <div
        aria-hidden="true"
        className="h-1.5 w-full shrink-0"
        style={{ background: `linear-gradient(90deg, ${color}, ${withAlpha(color, 0.35)})` }}
      />

      <div className="min-h-0 overflow-y-auto overscroll-contain p-6 sm:p-7">
        <div className="flex items-center justify-between gap-3">
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium text-ink"
            style={{ backgroundColor: withAlpha(color, 0.12) }}
          >
            <span aria-hidden="true">{pick?.list.icon ?? "✨"}</span>
            {pick ? pick.list.name : scopeLabel}
          </span>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="关闭" className="-mr-1">
            <IconClose />
          </Button>
        </div>

        {pick ? (
          <>
            <h2
              id="picker-title"
              key={pick.task.id}
              className="animate-fade-up mt-5 text-[27px] leading-[1.35] font-bold tracking-tight text-balance sm:text-[29px]"
            >
              {pick.task.title}
            </h2>

            {pick.task.hint && (
              <p className="animate-fade-up mt-2.5 text-[13px] leading-relaxed text-ink-soft">
                {pick.task.hint}
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-2 text-[12px]">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-sunken/60 px-2.5 py-1 font-medium text-ink-soft">
                <IconSparkle className="h-3.5 w-3.5 text-brand" />
                预计 {pick.task.estMin} 分钟
              </span>
              <span className="text-ink-faint">做完就回来勾一下</span>
              {progress && progress.total > 0 && (
                <span className="ml-auto text-ink-faint">
                  今天这个领域{" "}
                  <span className="num font-semibold text-ink-soft">{progress.done}</span>/
                  {progress.total}
                </span>
              )}
            </div>

            <div className="mt-7 flex gap-2.5">
              <Button variant="outline" size="lg" onClick={onReroll} className="flex-1 text-[14px]">
                <IconDice />
                换一条
              </Button>
              <Button
                size="lg"
                onClick={onComplete}
                className="flex-[1.35] text-[14px] shadow-[0_12px_26px_-14px_rgba(226,85,43,0.95)]"
              >
                <IconCheck />
                完成并打卡
              </Button>
            </div>

            <Button
              variant="ghost"
              size="xs"
              onClick={onHide}
              className="mx-auto mt-3.5 gap-1.5 text-[11.5px] text-ink-faint hover:bg-sunken/60"
            >
              <IconEyeOff className="size-3.5" />
              不感兴趣，移出任务池
            </Button>
          </>
        ) : (
          <>
            <h2
              id="picker-title"
              className="mt-5 text-[25px] leading-snug font-bold tracking-tight text-balance"
            >
              这个范围暂时没有可抽的任务
            </h2>
            <p className="mt-2.5 text-[13px] leading-relaxed text-ink-soft">
              可能今天的都做完了，也可能被屏蔽了。去任务池换个领域或放宽筛选，也可以把屏蔽的任务放回来。
            </p>
            <div className="mt-7 flex gap-2.5">
              <Button size="lg" onClick={onBrowse} className="flex-1 text-[14px]">
                去任务池看看
                <IconArrowRight />
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={onOpenAchievements}
                className="flex-1 text-[14px]"
              >
                看我的成就
              </Button>
            </div>
            {hiddenCount > 0 && (
              <Button
                variant="ghost"
                size="xs"
                onClick={onOpenHidden}
                className="mx-auto mt-3.5 gap-1.5 text-[11.5px] text-ink-faint hover:bg-sunken/60"
              >
                <IconEyeOff className="size-3.5" />
                查看已屏蔽的 {hiddenCount} 项
              </Button>
            )}
          </>
        )}
      </div>

      <div className="flex shrink-0 items-center justify-between gap-3 border-t border-line bg-sunken/40 px-5 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] text-[11px] text-ink-faint">
        <span>抽到不想做的就换一条，没做成也没关系。</span>
        <span className="hidden items-center gap-2 sm:flex">
          <kbd className="rounded border border-line bg-raised px-1.5 py-0.5 font-sans text-[10px] text-ink-soft">
            R
          </kbd>
          换一条
          {pick && (
            <>
              <kbd className="rounded border border-line bg-raised px-1.5 py-0.5 font-sans text-[10px] text-ink-soft">
                ↵
              </kbd>
              打卡
            </>
          )}
        </span>
      </div>
    </Modal>
  );
}
