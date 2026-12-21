"use client";

import { BrandMark } from "./brand-mark";
import { IconHelp, IconMoon, IconSun, IconTrophy } from "./icons";
import type { Theme } from "@/hooks/use-theme";
import type { Workspace } from "@/lib/workspaces";
import { WorkspaceSwitcher } from "./workspace-switcher";
import { Button } from "@/components/ui/button";

type Props = {
  todayDone: number;
  theme: Theme;
  onToggleTheme: () => void;
  onOpenAchievements: () => void;
  onOpenHelp: () => void;
  workspace: Workspace | null;
  onOpenWorkspaces: () => void;
};

export function SiteHeader({
  todayDone,
  theme,
  onToggleTheme,
  onOpenAchievements,
  onOpenHelp,
  workspace,
  onOpenWorkspaces,
}: Props) {
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <a href="#top" className="flex items-center gap-2.5 rounded-full" aria-label="WeTask 首页">
          <BrandMark size={34} />
          <span className="flex items-baseline gap-2">
            <span className="text-[17px] font-bold tracking-tight">WeTask</span>
            <span className="hidden text-[12px] font-medium text-ink-faint sm:inline">
              微任务打卡
            </span>
          </span>
        </a>

        <WorkspaceSwitcher active={workspace} onClick={onOpenWorkspaces} />

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <span
            className="hidden items-center gap-1.5 rounded-full border border-line bg-raised px-3 py-1.5 text-[12px] font-medium text-ink-soft sm:inline-flex"
            title="今日完成的微任务"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-brand" />
            今日 <span className="num font-semibold text-ink">{todayDone}</span>
            <span className="text-ink-faint">项</span>
          </span>

          <Button
            variant="outline"
            size="icon-lg"
            onClick={onOpenHelp}
            aria-label="查看使用说明"
            className="hidden sm:inline-flex"
          >
            <IconHelp />
          </Button>

          <Button
            variant="outline"
            size="icon-lg"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? "切换到浅色模式" : "切换到深色模式"}
          >
            {theme === "dark" ? <IconSun /> : <IconMoon />}
          </Button>

          <Button
            variant="secondary"
            size="icon-lg"
            onClick={onOpenAchievements}
            aria-label="我的成就"
            className="text-[13px] sm:w-auto sm:gap-2 sm:px-4"
          >
            <IconTrophy />
            <span className="hidden sm:inline">我的成就</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
