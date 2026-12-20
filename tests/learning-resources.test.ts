import assert from "node:assert/strict";
import test from "node:test";
import learningResources from "@/data/learning-resources.json";

test("学习资源分组完整且链接有效", () => {
  assert.ok(learningResources.groups.length > 0);
  assert.equal(
    new Set(learningResources.groups.map((group) => group.title)).size,
    learningResources.groups.length,
  );

  const links = learningResources.groups.flatMap((group) => group.links);
  assert.ok(links.length > 0);
  assert.equal(new Set(links.map((link) => link.url)).size, links.length);
  assert.equal(new Set(links.map((link) => link.name)).size, links.length);

  for (const link of links) {
    assert.ok(link.name.trim().length > 0);
    assert.equal(new URL(link.url).protocol, "https:");
  }
});
