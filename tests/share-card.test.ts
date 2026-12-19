import assert from "node:assert/strict";
import test from "node:test";
import { emptyStats } from "@/lib/progress";
import { buildShareText } from "@/lib/share-card";
import { SITE_LABEL } from "@/lib/site";

const ending = `不知道做什么时，上 WeTask → ${SITE_LABEL}`;

test("buildShareText 在没有任何打卡时仍生成完整文案", () => {
  assert.equal(
    buildShareText(emptyStats("2026-01-01")),
    `我在 WeTask 用微任务打卡。今天已完成 0 项。${ending}`,
  );
});

test("buildShareText 汇总连续天数、完成数、分钟数和今日完成数", () => {
  const stats = {
    ...emptyStats("2026-01-01"),
    currentStreak: 3,
    totalCheckins: 4,
    minutes: 90,
    todayDone: 2,
  };
  assert.equal(
    buildShareText(stats),
    `我在 WeTask 连续打卡 3 天，累计完成 4 个微任务、投入约 90 分钟。今天已完成 2 项。${ending}`,
  );
});

test("buildShareText 在时长为 0 时不输出投入分钟数", () => {
  const stats = {
    ...emptyStats("2026-01-01"),
    totalCheckins: 1,
    todayDone: 1,
  };
  assert.equal(
    buildShareText(stats),
    `我在 WeTask 用微任务打卡，累计完成 1 个微任务。今天已完成 1 项。${ending}`,
  );
});
