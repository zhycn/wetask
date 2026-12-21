import assert from "node:assert/strict";
import test from "node:test";
import { cn, formatMinutes, withAlpha } from "@/lib/utils";

test("cn 展平嵌套数组并忽略空值", () => {
  assert.equal(cn("a", ["b", ["c"]], null, undefined, false, 0, "", "d"), "a b c d");
  assert.equal(cn(), "");
});

test("cn 合并冲突的 Tailwind 工具类，后者生效", () => {
  assert.equal(cn("px-2 text-sm", "px-4 text-base"), "px-4 text-base");
});

test("withAlpha 支持 3 位与 6 位十六进制颜色", () => {
  assert.equal(withAlpha("#abc", 0.5), "rgba(170, 187, 204, 0.5)");
  assert.equal(withAlpha("#112233", 0.25), "rgba(17, 34, 51, 0.25)");
});

test("formatMinutes 输出可读的分钟/小时", () => {
  assert.equal(formatMinutes(0), "0 分钟");
  assert.equal(formatMinutes(59), "59 分钟");
  assert.equal(formatMinutes(60), "1 小时");
  assert.equal(formatMinutes(90), "1 小时 30 分钟");
  assert.equal(formatMinutes(125), "2 小时 5 分钟");
});
