import assert from "node:assert/strict";
import test from "node:test";
import {
  completedOn,
  completionCount,
  computeStats,
  emptyProgress,
  lastCompletedOn,
  mergeProgress,
  parseProgress,
  toggleTask,
  type ProgressState,
} from "@/lib/progress";

const tasks = [
  { id: "a", estMin: 5, listId: "l1" },
  { id: "b", estMin: 10, listId: "l2" },
  { id: "c", estMin: 15, listId: "l1" },
];

const state = (days: Record<string, string[]>): ProgressState => ({ version: 1, days });

test("parseProgress 过滤无效日期和任务、去重并忽略空日期", () => {
  const parsed = parseProgress({
    version: 1,
    days: {
      "2026-01-01": ["a", "a", "", 3, "b"],
      "bad-key": ["a"],
      "2026-01-02": "a",
      "2026-01-03": [],
    },
  });
  assert.deepEqual(parsed, { version: 1, days: { "2026-01-01": ["a", "b"] } });
  assert.equal(parseProgress(null), null);
  assert.equal(parseProgress({}), null);
});

test("toggleTask 增删打卡且不修改原对象", () => {
  const base = state({});
  const added = toggleTask(base, "a", "2026-01-01");
  assert.deepEqual(added.days["2026-01-01"], ["a"]);
  assert.deepEqual(base.days, {});

  const again = toggleTask(added, "b", "2026-01-01");
  assert.deepEqual(again.days["2026-01-01"], ["a", "b"]);

  const undone = toggleTask(again, "a", "2026-01-01");
  assert.deepEqual(undone.days["2026-01-01"], ["b"]);

  const cleared = toggleTask(state({ "2026-01-01": ["a"] }), "a", "2026-01-01");
  assert.deepEqual(cleared.days, {});
});

test("mergeProgress 取并集、不覆盖已有记录也不修改入参", () => {
  const base = state({ "2026-01-01": ["a"] });
  const incoming = state({ "2026-01-01": ["b", "a"], "2026-01-02": ["c"] });
  const merged = mergeProgress(base, incoming);
  assert.deepEqual(merged.days, { "2026-01-01": ["a", "b"], "2026-01-02": ["c"] });
  assert.deepEqual(base.days, { "2026-01-01": ["a"] });
  assert.deepEqual(incoming.days, { "2026-01-01": ["b", "a"], "2026-01-02": ["c"] });
});

test("完成记录查询函数", () => {
  const sample = state({
    "2026-01-01": ["a"],
    "2026-01-02": ["a", "b"],
    "2026-01-03": ["b"],
  });
  assert.deepEqual([...completedOn(sample, "2026-01-02")], ["a", "b"]);
  assert.equal(completionCount(sample, "a"), 2);
  assert.equal(completionCount(sample, "missing"), 0);
  assert.equal(lastCompletedOn(sample, "b"), "2026-01-03");
  assert.equal(lastCompletedOn(sample, "missing"), null);
});

test("computeStats 汇总打卡数、时长、领域和最近 7 天", () => {
  const stats = computeStats(
    state({ "2026-01-01": ["a"], "2026-01-02": ["a", "b"] }),
    tasks,
    "2026-01-02",
  );
  assert.equal(stats.todayDone, 2);
  assert.equal(stats.totalCheckins, 3);
  assert.equal(stats.activeDays, 2);
  assert.equal(stats.currentStreak, 2);
  assert.equal(stats.longestStreak, 2);
  assert.equal(stats.streakPendingToday, false);
  assert.equal(stats.uniqueTasksDone, 2);
  assert.equal(stats.minutes, 20);
  assert.deepEqual(stats.byTask, { a: 2, b: 1 });
  assert.deepEqual(stats.byList, { l1: 2, l2: 1 });
  assert.equal(stats.yesterdayCount, 1);
  assert.equal(stats.weekCheckins, 3);
  assert.equal(stats.prevWeekCheckins, 0);
  assert.equal(stats.restAvailableThisWeek, true);
  assert.equal(stats.last7.length, 7);
  assert.equal(stats.last7[0]?.key, "2025-12-27");
  assert.equal(stats.last7.at(-1)?.key, "2026-01-02");
  assert.equal(stats.last7.at(-1)?.count, 2);
  assert.equal(stats.last7.at(-1)?.isToday, true);
  assert.equal(stats.last30.length, 30);
});

test("单个空档可补为休息日并延续连续记录", () => {
  const stats = computeStats(
    state({ "2026-01-05": ["a"], "2026-01-07": ["a"] }),
    tasks,
    "2026-01-07",
  );
  assert.deepEqual(stats.restDays, ["2026-01-06"]);
  assert.equal(stats.currentStreak, 2);
  assert.equal(stats.currentStreakRest, 1);
  assert.equal(stats.longestStreak, 2);
  assert.equal(stats.restAvailableThisWeek, false);
  assert.equal(stats.activeDays, 2);
  assert.equal(stats.weekCheckins, 2);
  assert.equal(stats.last7.find((day) => day.key === "2026-01-06")?.isRest, true);
});

test("同一周最多补一个休息日，连续两天缺口不补", () => {
  const onceAWeek = computeStats(
    state({ "2026-01-05": ["a"], "2026-01-07": ["a"], "2026-01-09": ["b"] }),
    tasks,
    "2026-01-09",
  );
  assert.deepEqual(onceAWeek.restDays, ["2026-01-06"]);
  assert.equal(onceAWeek.currentStreak, 1);
  assert.equal(onceAWeek.currentStreakRest, 0);

  const longGap = computeStats(
    state({ "2026-01-05": ["a"], "2026-01-08": ["a"] }),
    tasks,
    "2026-01-08",
  );
  assert.deepEqual(longGap.restDays, []);
  assert.equal(longGap.currentStreak, 1);
});

test("今天未打卡时保留昨天的连续记录，打卡后顺延", () => {
  const before = computeStats(
    state({ "2026-01-07": ["a"], "2026-01-08": ["a"] }),
    tasks,
    "2026-01-09",
  );
  assert.equal(before.streakPendingToday, true);
  assert.equal(before.currentStreak, 2);
  assert.equal(before.todayDone, 0);
  assert.equal(before.yesterdayCount, 1);

  const after = computeStats(
    state({ "2026-01-07": ["a"], "2026-01-08": ["a"], "2026-01-09": ["b"] }),
    tasks,
    "2026-01-09",
  );
  assert.equal(after.streakPendingToday, false);
  assert.equal(after.currentStreak, 3);
});

test("任务池里不存在的 id 不计入完成数", () => {
  const stats = computeStats(
    state({ "2026-01-06": ["ghost"], "2026-01-07": ["a", "ghost"] }),
    tasks,
    "2026-01-07",
  );
  assert.equal(stats.totalCheckins, 1);
  assert.equal(stats.todayDone, 1);
  assert.equal(stats.activeDays, 1);
  assert.equal(stats.uniqueTasksDone, 1);
  assert.equal(stats.currentStreak, 1);
  assert.equal(stats.longestStreak, 1);
  assert.deepEqual(stats.restDays, []);
  assert.deepEqual(stats.byTask, { a: 1 });
});

test("空记录返回零值统计", () => {
  const stats = computeStats(emptyProgress(), tasks, "2026-01-07");
  assert.equal(stats.totalCheckins, 0);
  assert.equal(stats.currentStreak, 0);
  assert.equal(stats.longestStreak, 0);
  assert.equal(stats.last7.length, 7);
  assert.equal(stats.last30.length, 30);
  assert.equal(stats.restAvailableThisWeek, true);
  assert.equal(stats.streakPendingToday, true);
});
