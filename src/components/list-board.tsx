"use client";

import type { MicroTask, TaskList } from "@/data/types";
import { ListCard } from "./list-card";

type VisibleList = {
  list: TaskList;
  tasks: MicroTask[];
  total: number;
  doneInList: number;
  localKind?: "custom" | "temp" | undefined;
  localActiveCount?: number | undefined;
};

type Props = {
  visibleLists: VisibleList[];
  doneToday: Set<string>;
  totalVisible: number;
  onToggle: (taskId: string) => void;
  onPickFromList: (listId: string) => void;
  onResetFilters: () => void;
  hiddenCount: number;
  onManageHidden: () => void;
  onManageLocal: (kind: "custom" | "temp") => void;
};

export function ListBoard({
  visibleLists,
  doneToday,
  totalVisible,
  onToggle,
  onPickFromList,
  onResetFilters,
  hiddenCount,
  onManageHidden,
  onManageLocal,
}: Props) {
  return (
    <section aria-label="微任务清单" className="mt-8">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-[17px] font-semibold tracking-tight">任务池</h2>
          <p className="mt-0.5 text-[12px] text-ink-faint">
            点一下就算打卡，再点一下可以撤销 · 每天零点重新开始
          </p>
        </div>
        <div className="hidden items-center gap-3 text-[12px] text-ink-faint sm:flex">
          {hiddenCount > 0 && (
            <button
              type="button"
              onClick={onManageHidden}
              className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-[11.5px] font-medium text-ink-soft transition hover:border-line-strong hover:text-ink"
            >
              已屏蔽 <span className="num">{hiddenCount}</span> 项 · 管理
            </button>
          )}
          <span>
            当前显示 <span className="num font-semibold text-ink-soft">{totalVisible}</span> 项
          </span>
        </div>
      </div>

      {visibleLists.length === 0 ? (
        <div className="rounded-[26px] border border-dashed border-line bg-raised/50 px-6 py-16 text-center">
          <p className="text-2xl" aria-hidden="true">
            🧐
          </p>
          <h3 className="mt-3 text-[15px] font-semibold">没有找到符合的微任务</h3>
          <p className="mt-1 text-[12.5px] text-ink-faint">
            {hiddenCount > 0
              ? "可以放宽筛选条件，或者检查已屏蔽的任务。"
              : "换个关键词，或者把时长和领域筛选放宽一点。"}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-raised px-4 text-[12.5px] font-medium text-ink transition hover:border-line-strong"
            >
              重置筛选
            </button>
            {hiddenCount > 0 && (
              <button
                type="button"
                onClick={onManageHidden}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-raised px-4 text-[12.5px] font-medium text-ink transition hover:border-line-strong"
              >
                管理已屏蔽任务（<span className="num">{hiddenCount}</span>）
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visibleLists.map(
            ({ list, tasks, total, doneInList, localKind, localActiveCount }, index) => (
              <ListCard
                key={list.id}
                list={list}
                tasks={tasks}
                doneToday={doneToday}
                doneInList={doneInList}
                totalCount={total}
                index={index}
                onToggle={onToggle}
                onPickFromList={onPickFromList}
                localKind={localKind}
                localActiveCount={localActiveCount}
                onManage={localKind ? () => onManageLocal(localKind) : undefined}
              />
            ),
          )}
        </div>
      )}
    </section>
  );
}
