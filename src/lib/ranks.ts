export type DailyRank = {
  level: number;
  min: number;
  name: string;
  glyph: string;
  cheer: string;
  gradient: string;
  ink: string;
  glow: string;
};

const RANK_DEFS = [
  {
    name: "青铜",
    glyph: "铜",
    cheer: "起步，就是现在",
    gradient: "linear-gradient(135deg, #e8bf9a 0%, #a56638 100%)",
    ink: "#4a2a15",
    glow: "rgba(165, 102, 56, 0.3)",
  },
  {
    name: "白银",
    glyph: "银",
    cheer: "手感正在回来",
    gradient: "linear-gradient(135deg, #f0f3f8 0%, #97a4b3 100%)",
    ink: "#36424f",
    glow: "rgba(151, 164, 179, 0.32)",
  },
  {
    name: "黄金",
    glyph: "金",
    cheer: "状态渐入佳境",
    gradient: "linear-gradient(135deg, #ffe6a0 0%, #d59e22 100%)",
    ink: "#5b4003",
    glow: "rgba(213, 158, 34, 0.32)",
  },
  {
    name: "钻石",
    glyph: "钻",
    cheer: "今天格外闪耀",
    gradient: "linear-gradient(135deg, #d9e0ff 0%, #7d8ff0 100%)",
    ink: "#28378f",
    glow: "rgba(125, 143, 240, 0.34)",
  },
  {
    name: "王者",
    glyph: "王",
    cheer: "王者风范，再进一步",
    gradient: "linear-gradient(135deg, #ffd178 0%, #e2552b 55%, #a93613 100%)",
    ink: "#ffffff",
    glow: "rgba(226, 85, 43, 0.36)",
  },
  {
    name: "大师",
    glyph: "师",
    cheer: "今日登顶，明天再来",
    gradient: "linear-gradient(135deg, #9a68ff 0%, #5e2eb5 48%, #2c1454 100%)",
    ink: "#ffffff",
    glow: "rgba(94, 46, 181, 0.36)",
  },
];

export const DAILY_RANK_STEP = 5;
export const DAILY_MAX_COUNT = RANK_DEFS.length * DAILY_RANK_STEP;

export const DAILY_RANKS: DailyRank[] = RANK_DEFS.map((rank, index) => ({
  ...rank,
  level: index + 1,
  min: index * DAILY_RANK_STEP + 1,
}));

export type DailyRankState = {
  rank: DailyRank | null;
  stars: number;
  nextRank: DailyRank | null;
  nextStars: number;
  progress: number;
  maxed: boolean;
};

export function getDailyRankState(todayDone: number): DailyRankState {
  const count = Math.min(DAILY_MAX_COUNT, Math.max(0, Math.floor(todayDone)));
  if (count === 0) {
    return {
      rank: null,
      stars: 0,
      nextRank: DAILY_RANKS[0] ?? null,
      nextStars: 1,
      progress: 0,
      maxed: false,
    };
  }

  const rankIndex = Math.floor((count - 1) / DAILY_RANK_STEP);
  const rank = DAILY_RANKS[rankIndex] ?? null;
  const stars = ((count - 1) % DAILY_RANK_STEP) + 1;
  const maxed = count >= DAILY_MAX_COUNT;
  return {
    rank,
    stars,
    nextRank: maxed ? null : (DAILY_RANKS[Math.floor(count / DAILY_RANK_STEP)] ?? null),
    nextStars: maxed ? 0 : (count % DAILY_RANK_STEP) + 1,
    progress: stars / DAILY_RANK_STEP,
    maxed,
  };
}
