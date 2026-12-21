"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { taskLists } from "@/data";
import type { MicroTask, TaskList } from "@/data/types";
import { AchievementSheet } from "./achievement-sheet";
import { EMPTY_FILTERS, FilterBar, type Filters } from "./filter-bar";
import { HelpDialog } from "./help-dialog";
import { HiddenDialog } from "./hidden-dialog";
import { Hero } from "./hero";
import { IconDice, IconTrophy } from "./icons";
import { ListBoard } from "./list-board";
import { LocalTaskDialog } from "./local-task-dialog";
import { hasOpenModal } from "./modal";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";
import { TaskPicker } from "./task-picker";
import { TodayStrip } from "./today-strip";
import { WorkspaceDialog } from "./workspace-dialog";
import { Toaster, type ToastPayload } from "./toast";
import { useHidden } from "@/hooks/use-hidden";
import { useLocalTasks } from "@/hooks/use-local-tasks";
import { useProgress } from "@/hooks/use-progress";
import { useStoredState } from "@/hooks/use-stored-state";
import { useWorkspaces } from "@/hooks/use-workspaces";
import { useTheme } from "@/hooks/use-theme";
import { isTaskHidden } from "@/lib/hidden-store";
import { DAILY_MAX_COUNT, DAILY_RANK_STEP, getDailyRankState } from "@/lib/ranks";
import { formatDateLabel, greeting } from "@/lib/date";
import { computeStats, emptyStats } from "@/lib/progress";
import { hasTaskCompletion, type LocalTaskKind } from "@/lib/local-tasks";
import { mergeLocalTasksFromBackup } from "@/lib/local-tasks-store";

type Pick = { task: MicroTask; list: TaskList } | null;

function completionMessage(count: number): string {
  if (count > DAILY_MAX_COUNT) return `已打卡 · 今天第 ${count} 项`;
  const { rank, stars } = getDailyRankState(count);
  if (!rank) return `已打卡 · 今天第 ${count} 项`;
  if (count === DAILY_RANK_STEP) return "今日保底达成 · 青铜5星 🎉";
  if (count === DAILY_MAX_COUNT) {
    return `今日满级 · ${rank.name}${DAILY_RANK_STEP}星 🎉`;
  }
  if (stars === DAILY_RANK_STEP) return `达成 ${rank.name}${stars}星 · 今天第 ${count} 项`;
  if (stars === 1) {
    return `${count === 1 ? "点亮" : "晋升"} ${rank.name}1星 · 今天第 ${count} 项`;
  }
  return `点亮 ${rank.name}${stars}星 · 今天第 ${count} 项`;
}

export function WeTaskApp() {
  const progress = useProgress();
  const { state, today, doneToday, toggle, reset, importProgress } = progress;
  const local = useLocalTasks(today);
  const { taskIndex, clearArchive } = local;
  const stats = useMemo(
    () => (today ? computeStats(state, local.catalogTasks, today) : emptyStats()),
    [state, today, local.catalogTasks],
  );
  const { theme, toggle: toggleTheme } = useTheme();
  const spaces = useWorkspaces();
  const hidden = useHidden();

  const [filters, setFilters] = useStoredState<Filters>("wetask.filters.v1", EMPTY_FILTERS);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerCategory, setPickerCategory] = useState<string | null>(null);
  const [pick, setPick] = useState<Pick>(null);
  const [achievementsOpen, setAchievementsOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [workspacesOpen, setWorkspacesOpen] = useState(false);
  const [hiddenOpen, setHiddenOpen] = useState(false);
  const [localDialog, setLocalDialog] = useState<LocalTaskKind | null>(null);
  const [toast, setToast] = useState<ToastPayload | null>(null);

  const toastTimer = useRef<number | null>(null);
  const prevToday = useRef<string | null>(null);

  useEffect(() => {
    if (!stats.today) return;
    if (prevToday.current && prevToday.current !== stats.today) {
      setToast({ message: "新的一天，今天的清单已经刷新" });
    }
    prevToday.current = stats.today;
  }, [stats.today]);

  const notify = useCallback((payload: ToastPayload | string) => {
    const next = typeof payload === "string" ? { message: payload } : payload;
    setToast(next);
  }, []);

  useEffect(() => {
    if (!toast) return;
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 4200);
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, [toast]);

  useEffect(() => {
    if (filters.category === "all") return;
    if (local.filterLists.some((list) => list.id === filters.category)) return;
    setFilters({ ...filters, category: "all" });
  }, [filters, local.filterLists, setFilters]);

  const visibleLists = useMemo(() => {
    const query = filters.query.trim().toLowerCase();
    return local.activeLists
      .filter((list) => filters.category === "all" || filters.category === list.id)
      .map((list) => {
        const pool = list.tasks.filter((task) => !hidden.set.has(task.id));
        const localKind: "custom" | "temp" | undefined =
          list.id === "custom" || list.id === "temp" ? list.id : undefined;
        const keepEmpty =
          localKind !== undefined &&
          filters.category === "all" &&
          query === "" &&
          filters.maxMin === null &&
          !filters.hideDone;
        return {
          list,
          total: pool.length,
          doneInList: pool.filter((task) => doneToday.has(task.id)).length,
          localKind,
          localActiveCount: localKind ? list.tasks.length : undefined,
          keepEmpty,
          tasks: pool.filter((task) => {
            if (filters.hideDone && doneToday.has(task.id)) return false;
            if (filters.maxMin !== null && task.estMin > filters.maxMin) return false;
            if (!query) return true;
            return (
              task.title.toLowerCase().includes(query) ||
              (task.hint ?? "").toLowerCase().includes(query) ||
              list.name.toLowerCase().includes(query)
            );
          }),
        };
      })
      .filter((entry) => entry.tasks.length > 0 || entry.keepEmpty);
  }, [filters, doneToday, hidden.set, local.activeLists]);

  const totalPool = useMemo(
    () => local.activeLists.reduce((sum, list) => sum + list.tasks.length, 0),
    [local.activeLists],
  );

  const availableTotal = useMemo(
    () =>
      local.activeLists.reduce(
        (sum, list) => sum + list.tasks.filter((task) => !hidden.set.has(task.id)).length,
        0,
      ),
    [hidden.set, local.activeLists],
  );

  const hiddenCount = totalPool - availableTotal;

  const todayCompleted = useMemo(() => {
    if (!stats.today) return [];
    return (state.days[stats.today] ?? [])
      .map((id) => taskIndex[id])
      .filter((task): task is (typeof taskIndex)[string] => Boolean(task));
  }, [state.days, stats.today, taskIndex]);

  const visibleCount = useMemo(
    () => visibleLists.reduce((sum, entry) => sum + entry.tasks.length, 0),
    [visibleLists],
  );

  const buildPool = useCallback(
    (category: string | null) => {
      const target = category ?? filters.category;
      return local.activeLists
        .filter((list) => target === "all" || list.id === target)
        .flatMap((list) =>
          list.tasks
            .filter((task) => !isTaskHidden(task.id))
            .filter((task) => filters.maxMin === null || task.estMin <= filters.maxMin)
            .map((task) => ({ task, list })),
        );
    },
    [filters.category, filters.maxMin, local.activeLists],
  );

  const draw = useCallback(
    (category: string | null, excludeId?: string) => {
      const pool = buildPool(category);
      let candidates = pool.filter((entry) => !doneToday.has(entry.task.id));
      if (excludeId && candidates.length > 1) {
        candidates = candidates.filter((entry) => entry.task.id !== excludeId);
      }
      if (candidates.length === 0) {
        setPick(null);
        return;
      }
      const choice = candidates[Math.floor(Math.random() * candidates.length)];
      if (!choice) return;
      setPick(choice);
    },
    [buildPool, doneToday],
  );

  const openPicker = useCallback(
    (category: string | null = null) => {
      setPickerCategory(category);
      setPickerOpen(true);
      draw(category);
    },
    [draw],
  );

  const handleToggle = useCallback(
    (taskId: string) => {
      const wasDone = doneToday.has(taskId);
      toggle(taskId);
      const nextToday = wasDone ? stats.todayDone - 1 : stats.todayDone + 1;

      if (wasDone) {
        notify("已撤销打卡");
        return;
      }
      const message = completionMessage(nextToday);
      if (nextToday === DAILY_RANK_STEP || nextToday === DAILY_MAX_COUNT) {
        notify(message);
        return;
      }
      notify({
        message,
        actionLabel: "撤销",
        action: () => toggle(taskId),
      });
    },
    [doneToday, notify, stats.todayDone, toggle],
  );

  const handleCompletePick = useCallback(() => {
    if (!pick) return;
    const task = pick.task;
    setPickerOpen(false);
    if (doneToday.has(task.id)) {
      notify("这一项今天已经打过卡了");
      return;
    }
    toggle(task.id);
    const nextToday = stats.todayDone + 1;
    notify({
      message: completionMessage(nextToday),
      actionLabel: "再来一个",
      action: () => openPicker(pickerCategory),
    });
  }, [doneToday, notify, openPicker, pick, pickerCategory, stats.todayDone, toggle]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable
      ) {
        return;
      }
      if (pickerOpen || achievementsOpen || hasOpenModal()) return;
      if (event.key.toLowerCase() === "r" && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault();
        openPicker();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openPicker, pickerOpen, achievementsOpen]);

  const handleHidePick = useCallback(() => {
    if (!pick) return;
    const task = pick.task;
    hidden.hide(task.id);
    notify({
      message: `已屏蔽「${task.title}」`,
      actionLabel: "撤销",
      action: () => hidden.unhide(task.id),
    });
    draw(pickerCategory);
  }, [draw, hidden, notify, pick, pickerCategory]);

  const handleReset = useCallback(() => {
    reset();
    clearArchive();
    notify("当前空间的打卡记录已清空");
  }, [clearArchive, notify, reset]);

  const handleBrowseTasks = useCallback(() => {
    setPickerOpen(false);
    window.requestAnimationFrame(() => {
      const pool = document.getElementById("pool");
      pool?.scrollIntoView({ behavior: "smooth", block: "center" });
      pool
        ?.querySelector<HTMLElement>('button[aria-pressed="true"]')
        ?.focus({ preventScroll: true });
    });
  }, []);

  const completedLocalIds = useMemo(() => {
    const active = [
      ...local.state.custom,
      ...(local.state.temporary.date === today ? local.state.temporary.tasks : []),
    ];
    return new Set(
      active.filter((task) => hasTaskCompletion(state, task.id)).map((task) => task.id),
    );
  }, [local.state, state, today]);
  const dialogTasks =
    localDialog === "custom"
      ? local.state.custom
      : localDialog === "temp"
        ? local.state.temporary.date === today
          ? local.state.temporary.tasks
          : []
        : [];

  const scopeLabel = pickerCategory
    ? (local.activeLists.find((list) => list.id === pickerCategory)?.name ?? "全部领域")
    : filters.category === "all"
      ? "全部领域"
      : (local.activeLists.find((list) => list.id === filters.category)?.name ?? "全部领域");
  const pickerPool = pick ? pick.list.tasks.filter((task) => !hidden.set.has(task.id)) : [];

  return (
    <div id="top" className="relative min-h-dvh">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-56 left-1/2 h-[560px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(226,85,43,0.10),transparent)]" />
        <div className="absolute top-[42%] -left-48 h-[460px] w-[560px] rounded-full bg-[radial-gradient(closest-side,rgba(139,92,246,0.06),transparent)]" />
        <div className="absolute right-0 bottom-0 h-[420px] w-[520px] rounded-full bg-[radial-gradient(closest-side,rgba(16,185,129,0.05),transparent)]" />
      </div>

      <a
        href="#pool"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-[13px] focus:text-paper"
      >
        跳到任务池
      </a>

      <SiteHeader
        todayDone={stats.todayDone}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenAchievements={() => setAchievementsOpen(true)}
        onOpenHelp={() => setHelpOpen(true)}
        workspace={spaces.active}
        onOpenWorkspaces={() => setWorkspacesOpen(true)}
      />

      <main className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <Hero
          todayDone={stats.todayDone}
          currentStreak={stats.currentStreak}
          totalCheckins={stats.totalCheckins}
          yesterdayCount={stats.yesterdayCount}
          totalTasks={availableTotal}
          listCount={taskLists.length}
          dateLabel={stats.today ? formatDateLabel(stats.today) : ""}
          greeting={stats.today ? greeting(new Date()) : "你好"}
          onPick={() => openPicker()}
          onOpenAchievements={() => setAchievementsOpen(true)}
        />

        <FilterBar
          lists={local.filterLists}
          hiddenIds={hidden.set}
          filters={filters}
          visibleCount={visibleCount}
          totalCount={availableTotal}
          doneCount={stats.todayDone}
          onChange={setFilters}
        />

        <TodayStrip
          tasks={todayCompleted}
          onUndo={handleToggle}
          onOpenAchievements={() => setAchievementsOpen(true)}
        />

        <ListBoard
          visibleLists={visibleLists}
          doneToday={doneToday}
          totalVisible={visibleCount}
          onToggle={handleToggle}
          onPickFromList={(listId) => openPicker(listId)}
          onResetFilters={() => setFilters(EMPTY_FILTERS)}
          hiddenCount={hiddenCount}
          onManageHidden={() => setHiddenOpen(true)}
          onManageLocal={(kind) => setLocalDialog(kind)}
        />
      </main>

      <SiteFooter onOpenHelp={() => setHelpOpen(true)} />

      {/* 移动端底部快捷操作 */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/92 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl sm:hidden">
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={() => openPicker()}
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-brand-solid text-[14px] font-semibold text-brand-ink shadow-[0_10px_24px_-14px_rgba(226,85,43,0.9)] active:scale-[0.99]"
          >
            <IconDice className="h-4 w-4" />
            随机来一个
          </button>
          <button
            type="button"
            onClick={() => setAchievementsOpen(true)}
            aria-label="打开我的成就"
            className="grid h-11 w-11 place-items-center rounded-full border border-line bg-raised text-ink active:scale-[0.98]"
          >
            <IconTrophy className="h-[18px] w-[18px]" />
          </button>
        </div>
      </div>

      <TaskPicker
        open={pickerOpen}
        pick={pick}
        scopeLabel={scopeLabel}
        onClose={() => setPickerOpen(false)}
        onReroll={() => draw(pickerCategory, pick?.task.id)}
        onComplete={handleCompletePick}
        onHide={handleHidePick}
        hiddenCount={hiddenCount}
        onOpenHidden={() => {
          setPickerOpen(false);
          setHiddenOpen(true);
        }}
        onOpenAchievements={() => {
          setPickerOpen(false);
          setAchievementsOpen(true);
        }}
        onBrowse={handleBrowseTasks}
        progress={
          pick
            ? {
                done: pickerPool.filter((task) => doneToday.has(task.id)).length,
                total: pickerPool.length,
              }
            : null
        }
      />

      <HiddenDialog
        open={hiddenOpen}
        lists={local.activeLists}
        hiddenIds={hidden.ids}
        onClose={() => setHiddenOpen(false)}
        onUnhide={hidden.unhide}
        onUnhideAll={() => {
          hidden.unhideAll();
          notify("已恢复全部被屏蔽的任务");
        }}
      />

      <WorkspaceDialog
        open={workspacesOpen}
        onClose={() => setWorkspacesOpen(false)}
        onToast={notify}
      />

      <HelpDialog
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        onStart={() => {
          setHelpOpen(false);
          openPicker();
        }}
      />

      <AchievementSheet
        open={achievementsOpen}
        stats={stats}
        lists={local.statsLists}
        taskIndex={local.taskIndex}
        totalTaskCount={local.totalKnown}
        localTasks={local.state}
        progress={state}
        workspaceName={spaces.active?.name}
        onImport={importProgress}
        onImportLocalTasks={(raw, incomingProgress) =>
          mergeLocalTasksFromBackup(raw, incomingProgress, stats.today)
        }
        onClose={() => setAchievementsOpen(false)}
        onReset={handleReset}
        onPick={() => {
          setAchievementsOpen(false);
          openPicker();
        }}
        onToast={notify}
      />

      <LocalTaskDialog
        key={localDialog ?? "closed"}
        kind={localDialog}
        tasks={dialogTasks}
        hiddenIds={hidden.set}
        completedIds={completedLocalIds}
        onClose={() => setLocalDialog(null)}
        onAdd={local.addTask}
        onUpdate={local.updateTask}
        onRemove={(kind, taskId) => {
          const ok = local.removeTask(kind, taskId);
          if (ok) hidden.unhide(taskId);
          return ok;
        }}
        onToast={notify}
      />

      <Toaster toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
