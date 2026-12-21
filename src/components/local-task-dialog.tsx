"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  MAX_CUSTOM_TASKS,
  MAX_HINT_LENGTH,
  MAX_MINUTES,
  MAX_TEMP_TASKS,
  MAX_TITLE_LENGTH,
  MIN_MINUTES,
  validateTaskDraft,
  type LocalTask,
  type LocalTaskDraft,
  type LocalTaskKind,
} from "@/lib/local-tasks";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { IconClose, IconPencil, IconPlus, IconTrash } from "./icons";
import { Modal } from "./modal";

type Props = {
  kind: LocalTaskKind | null;
  tasks: LocalTask[];
  hiddenIds: ReadonlySet<string>;
  completedIds: ReadonlySet<string>;
  onClose: () => void;
  onAdd: (kind: LocalTaskKind, draft: LocalTaskDraft) => boolean;
  onUpdate: (kind: LocalTaskKind, taskId: string, draft: LocalTaskDraft) => boolean;
  onRemove: (kind: LocalTaskKind, taskId: string) => boolean;
  onToast: (message: string) => void;
};

export function LocalTaskDialog({
  kind,
  tasks,
  hiddenIds,
  completedIds,
  onClose,
  onAdd,
  onUpdate,
  onRemove,
  onToast,
}: Props) {
  const [title, setTitle] = useState("");
  const [minutes, setMinutes] = useState("10");
  const [hint, setHint] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const titleRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    setTitle("");
    setMinutes("10");
    setHint("");
    setEditingId(null);
    setError("");
  };

  useEffect(() => {
    if (!kind) return;
    const timer = window.setTimeout(() => titleRef.current?.focus(), 60);
    return () => window.clearTimeout(timer);
  }, [kind]);

  const closeDialog = () => {
    resetForm();
    setConfirmingId(null);
    onClose();
  };

  const isCustom = kind === "custom";
  const locked = editingId !== null && isCustom && completedIds.has(editingId);
  const limit = isCustom ? MAX_CUSTOM_TASKS : MAX_TEMP_TASKS;
  const full = editingId === null && tasks.length >= limit;
  const label = isCustom ? "自定义任务" : "今日临时任务";

  const beginEdit = (task: LocalTask) => {
    setEditingId(task.id);
    setTitle(task.title);
    setMinutes(String(task.estMin));
    setHint(task.hint ?? "");
    setError("");
    setConfirmingId(null);
    window.requestAnimationFrame(() => titleRef.current?.focus());
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!kind) return;
    const checked = validateTaskDraft({ title, estMin: Number(minutes), hint });
    if (!checked.ok) {
      setError(checked.message);
      return;
    }
    if (locked && editingId) {
      const original = tasks.find((task) => task.id === editingId);
      if (original && original.estMin !== checked.value.estMin) {
        setError("已有打卡记录，预计耗时不可修改");
        return;
      }
    }
    const ok =
      editingId === null ? onAdd(kind, checked.value) : onUpdate(kind, editingId, checked.value);
    if (!ok) {
      setError("保存失败，请检查浏览器存储空间后重试");
      return;
    }
    onToast(editingId === null ? `已添加${label}` : `已更新${label}`);
    resetForm();
    window.requestAnimationFrame(() => titleRef.current?.focus());
  };

  const handleRemove = (task: LocalTask) => {
    if (!kind) return;
    const ok = onRemove(kind, task.id);
    if (!ok) {
      setError("删除失败，请检查浏览器存储空间后重试");
      return;
    }
    onToast(completedIds.has(task.id) ? "已删除任务，历史打卡统计已保留" : "已删除任务");
    setConfirmingId(null);
    if (editingId === task.id) resetForm();
  };

  return (
    <Modal
      open={kind !== null}
      onClose={closeDialog}
      labelledBy="local-task-title"
      className="sm:max-w-[440px]"
    >
      <header className="flex shrink-0 items-start justify-between gap-3 border-b border-line px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-4">
        <div>
          <h2 id="local-task-title" className="text-[15px] font-semibold tracking-tight">
            {isCustom ? "自定义任务" : "今日临时任务"}
          </h2>
          <p className="mt-1 text-[11.5px] leading-relaxed text-ink-faint">
            {isCustom
              ? "长期保存在当前空间的任务池；有打卡记录后，预计耗时将锁定。"
              : "只在今天出现；已完成的任务跨天后自动归档，未完成的会直接清空。"}
          </p>
        </div>
        <Button variant="ghost" size="icon" onClick={closeDialog} aria-label="关闭任务管理">
          <IconClose />
        </Button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4">
        <form onSubmit={handleSubmit} className="rounded-2xl border border-line bg-sunken/40 p-3">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[12px] font-semibold">
              {editingId ? `编辑${label}` : `添加${label}`}
            </p>
            <span className="num text-[10.5px] text-ink-faint">
              {tasks.length}/{limit}
            </span>
          </div>

          <label htmlFor="local-task-name" className="mt-2.5 block text-[11px] text-ink-soft">
            任务名称
          </label>
          <input
            ref={titleRef}
            id="local-task-name"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={MAX_TITLE_LENGTH}
            placeholder="比如「整理工具箱」"
            className="mt-1 h-9 w-full rounded-xl border border-line bg-raised px-3 text-[13px] text-ink placeholder:text-ink-faint focus:border-brand/40 focus:outline-none focus:ring-2 focus:ring-brand/15"
          />

          <div className="mt-2.5 grid grid-cols-[110px_1fr] gap-2.5">
            <div>
              <label htmlFor="local-task-minutes" className="block text-[11px] text-ink-soft">
                预计耗时（分钟）
              </label>
              <input
                id="local-task-minutes"
                type="number"
                inputMode="numeric"
                min={MIN_MINUTES}
                max={MAX_MINUTES}
                step={1}
                value={minutes}
                onChange={(event) => setMinutes(event.target.value)}
                disabled={locked}
                className="num mt-1 h-9 w-full rounded-xl border border-line bg-raised px-3 text-[13px] text-ink focus:border-brand/40 focus:outline-none focus:ring-2 focus:ring-brand/15 disabled:cursor-not-allowed disabled:opacity-55"
              />
            </div>
            <div className="min-w-0">
              <label htmlFor="local-task-hint" className="block text-[11px] text-ink-soft">
                提示（可选）
              </label>
              <input
                id="local-task-hint"
                value={hint}
                onChange={(event) => setHint(event.target.value)}
                maxLength={MAX_HINT_LENGTH}
                placeholder="一句帮助自己开始的话"
                className="mt-1 h-9 w-full rounded-xl border border-line bg-raised px-3 text-[13px] text-ink placeholder:text-ink-faint focus:border-brand/40 focus:outline-none focus:ring-2 focus:ring-brand/15"
              />
            </div>
          </div>
          <div className="mt-1 flex justify-between gap-2 text-[10.5px] text-ink-faint">
            <span>{locked ? "已有打卡记录，预计耗时不可修改" : "整数 1–120 分钟"}</span>
            <span className="num">
              {title.length}/{MAX_TITLE_LENGTH}
            </span>
          </div>

          {error && (
            <p
              role="alert"
              className="mt-2 text-[11.5px] font-medium text-red-700 dark:text-red-400"
            >
              {error}
            </p>
          )}
          {full && !error && (
            <p className="mt-2 text-[11.5px] text-ink-soft">
              已达到数量上限，可删除旧任务后再添加。
            </p>
          )}

          <div className="mt-2.5 flex gap-2">
            <Button type="submit" disabled={full}>
              {editingId ? null : <IconPlus />}
              {editingId ? "保存修改" : "添加任务"}
            </Button>
            {editingId && (
              <Button variant="ghost" onClick={resetForm}>
                取消编辑
              </Button>
            )}
          </div>
        </form>

        <div className="mt-4">
          <p className="text-[12px] font-semibold">当前任务</p>
          {tasks.length === 0 ? (
            <p className="mt-2 rounded-2xl border border-dashed border-line px-3 py-5 text-center text-[11.5px] text-ink-faint">
              还没有{label}
            </p>
          ) : (
            <ul className="mt-2 space-y-1.5">
              {tasks.map((task) => {
                const isHidden = hiddenIds.has(task.id);
                const isCompleted = completedIds.has(task.id);
                const confirming = confirmingId === task.id;
                return (
                  <li
                    key={task.id}
                    className={cn(
                      "rounded-xl border px-3 py-2 transition",
                      editingId === task.id
                        ? "border-brand/30 bg-brand-soft/30"
                        : "border-line bg-raised",
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12.5px] font-medium text-ink">{task.title}</p>
                        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[10.5px] text-ink-faint">
                          <span className="num">{task.estMin} 分钟</span>
                          {task.hint && <span className="truncate">{task.hint}</span>}
                          {isHidden && (
                            <span className="rounded-full bg-sunken px-1.5 py-0.5 text-ink-soft">
                              已屏蔽
                            </span>
                          )}
                          {isCompleted && (
                            <span className="rounded-full bg-sunken px-1.5 py-0.5 text-ink-soft">
                              已有打卡
                            </span>
                          )}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => beginEdit(task)}
                        aria-label={`编辑${task.title}`}
                      >
                        <IconPencil />
                      </Button>
                      <Button
                        variant="destructive-ghost"
                        size="icon"
                        onClick={() => setConfirmingId(task.id)}
                        aria-label={`删除${task.title}`}
                      >
                        <IconTrash />
                      </Button>
                    </div>

                    {confirming && (
                      <div className="mt-2 flex flex-wrap items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/5 px-2.5 py-2">
                        <p className="min-w-[160px] flex-1 text-[11px] leading-snug text-ink-soft">
                          {isCompleted
                            ? "删除后会移出任务池，但历史打卡统计会保留。"
                            : "确认删除这个任务？"}
                        </p>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleRemove(task)}
                          className="shrink-0"
                        >
                          确认删除
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setConfirmingId(null)}
                          className="shrink-0"
                        >
                          取消
                        </Button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      <footer className="flex shrink-0 border-t border-line px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <Button variant="outline" size="md" onClick={closeDialog} className="w-full">
          完成
        </Button>
      </footer>
    </Modal>
  );
}
