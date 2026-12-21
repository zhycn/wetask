"use client";

import type { Workspace } from "@/lib/workspaces";
import { Button } from "@/components/ui/button";
import { IconChevronDown } from "./icons";

type Props = {
  active: Workspace | null;
  onClick: () => void;
};

/** 页头的空间入口：显示当前是谁的空间，点开可以切换或新建。 */
export function WorkspaceSwitcher({ active, onClick }: Props) {
  return (
    <Button
      variant="outline"
      onClick={onClick}
      aria-label={`切换打卡空间，当前是${active?.name ?? "我的打卡"}`}
      className="group ml-1 gap-2 pl-1 pr-2 sm:ml-2 sm:pr-2.5"
    >
      <span
        aria-hidden="true"
        className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-sunken text-[14px]"
      >
        {active?.emoji ?? "🌱"}
      </span>
      <span className="hidden max-w-[92px] truncate text-[12px] font-medium text-ink sm:block">
        {active?.name ?? "我的打卡"}
      </span>
      <IconChevronDown className="size-3 shrink-0 text-ink-faint transition group-hover:text-ink-soft" />
    </Button>
  );
}
