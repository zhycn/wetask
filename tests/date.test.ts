import assert from "node:assert/strict";
import test from "node:test";
import {
  formatDateLabel,
  formatRelativeDay,
  fromDateKey,
  greeting,
  shiftKey,
  toDateKey,
  weekdayName,
} from "@/lib/date";

test("toDateKey / fromDateKey 使用本地日期并补零", () => {
  const date = new Date(2026, 0, 5, 23, 30);
  assert.equal(toDateKey(date), "2026-01-05");
  assert.equal(toDateKey(fromDateKey("2026-01-05")), "2026-01-05");
  assert.equal(fromDateKey("2026-01-05").getHours(), 0);
});

test("shiftKey 处理跨月、跨年和闰日", () => {
  assert.equal(shiftKey("2026-01-31", 1), "2026-02-01");
  assert.equal(shiftKey("2026-03-01", -1), "2026-02-28");
  assert.equal(shiftKey("2024-02-28", 1), "2024-02-29");
  assert.equal(shiftKey("2024-03-01", -1), "2024-02-29");
  assert.equal(shiftKey("2025-12-31", 1), "2026-01-01");
  assert.equal(shiftKey("2026-01-01", -1), "2025-12-31");
});

test("日期展示文案", () => {
  assert.equal(weekdayName("2026-01-01"), "四");
  assert.equal(formatDateLabel("2026-01-01"), "1月1日 周四");
  assert.equal(formatRelativeDay("2026-01-02", "2026-01-02"), "今天");
  assert.equal(formatRelativeDay("2026-01-01", "2026-01-02"), "昨天");
  assert.equal(formatRelativeDay("2025-12-30", "2026-01-02"), "12月30日");
});

test("greeting 按本地小时分档", () => {
  const at = (hour: number) => new Date(2026, 0, 1, hour);
  assert.equal(greeting(at(4)), "夜深了");
  assert.equal(greeting(at(5)), "早上好");
  assert.equal(greeting(at(10)), "早上好");
  assert.equal(greeting(at(11)), "中午好");
  assert.equal(greeting(at(13)), "中午好");
  assert.equal(greeting(at(14)), "下午好");
  assert.equal(greeting(at(17)), "下午好");
  assert.equal(greeting(at(18)), "晚上好");
  assert.equal(greeting(at(23)), "晚上好");
});
