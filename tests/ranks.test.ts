import assert from "node:assert/strict";
import test from "node:test";
import { DAILY_MAX_COUNT, DAILY_RANKS, getDailyRankState } from "@/lib/ranks";

test("每日段位按 5 颗星升一段，30 项封顶", () => {
  assert.deepEqual(
    DAILY_RANKS.map((rank) => rank.name),
    ["青铜", "白银", "黄金", "钻石", "王者", "大师"],
  );
  assert.equal(DAILY_MAX_COUNT, 30);

  const first = getDailyRankState(1);
  assert.equal(first.rank?.name, "青铜");
  assert.equal(first.stars, 1);
  assert.equal(first.nextRank?.name, "青铜");
  assert.equal(first.nextStars, 2);

  const bronzeMax = getDailyRankState(5);
  assert.equal(bronzeMax.rank?.name, "青铜");
  assert.equal(bronzeMax.stars, 5);
  assert.equal(bronzeMax.nextRank?.name, "白银");
  assert.equal(bronzeMax.nextStars, 1);

  const goldMax = getDailyRankState(15);
  assert.equal(goldMax.rank?.name, "黄金");
  assert.equal(goldMax.stars, 5);
  assert.equal(goldMax.nextRank?.name, "钻石");

  const kingThree = getDailyRankState(23);
  assert.equal(kingThree.rank?.name, "王者");
  assert.equal(kingThree.stars, 3);

  const top = getDailyRankState(30);
  assert.equal(top.rank?.name, "大师");
  assert.equal(top.stars, 5);
  assert.equal(top.nextRank, null);
  assert.equal(top.maxed, true);

  const beyond = getDailyRankState(35);
  assert.equal(beyond.rank?.name, "大师");
  assert.equal(beyond.stars, 5);
  assert.equal(beyond.maxed, true);
});
