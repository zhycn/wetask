import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import { emptyHidden, hiddenKeyFor, loadHidden, parseHidden, saveHidden } from "@/lib/hidden";
import {
  ACTIVE_KEY,
  LEGACY_PROGRESS_KEY,
  MAX_WORKSPACES,
  WORKSPACES_KEY,
  WORKSPACE_EMOJIS,
  addWorkspace,
  ensureWorkspaces,
  loadWorkspaces,
  makeWorkspace,
  progressKeyFor,
  readActiveId,
  removeWorkspace,
  saveWorkspaces,
  writeActiveId,
} from "@/lib/workspaces";

class MemoryStorage {
  private readonly values = new Map<string, string>();

  get length() {
    return this.values.size;
  }

  clear() {
    this.values.clear();
  }

  getItem(key: string) {
    return this.values.get(key) ?? null;
  }

  key(index: number) {
    return [...this.values.keys()][index] ?? null;
  }

  removeItem(key: string) {
    this.values.delete(key);
  }

  setItem(key: string, value: string) {
    this.values.set(key, value);
  }
}

const local = new MemoryStorage();
const session = new MemoryStorage();

beforeEach(() => {
  local.clear();
  session.clear();
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    writable: true,
    value: { localStorage: local, sessionStorage: session },
  });
});

afterEach(() => {
  Reflect.deleteProperty(globalThis, "window");
});

test("存储 key 带上空间 id，旧版 key 保留为迁移来源", () => {
  assert.equal(LEGACY_PROGRESS_KEY, "wetask.progress.v1");
  assert.equal(progressKeyFor("ws_123"), "wetask.progress.v1:ws_123");
  assert.equal(hiddenKeyFor("ws_123"), "wetask.hidden.v1:ws_123");
});

test("parseHidden 过滤坏数据并去重", () => {
  assert.deepEqual(parseHidden({ ids: ["a", "a", "", 3, "b"] }), { version: 1, ids: ["a", "b"] });
  assert.equal(parseHidden(null), null);
  assert.equal(parseHidden({}), null);
});

test("隐藏列表按空间隔离存取，坏 JSON 回退为空", () => {
  saveHidden("ws_1", { version: 1, ids: ["study-01", "fit-02"] });
  assert.deepEqual(loadHidden("ws_1").ids, ["study-01", "fit-02"]);
  assert.deepEqual(loadHidden("ws_2"), emptyHidden());

  local.setItem(hiddenKeyFor("ws_1"), "not-json");
  assert.deepEqual(loadHidden("ws_1"), emptyHidden());
});

test("makeWorkspace 生成带 ws_ 前缀的 id，并修正名称和默认 emoji", () => {
  const workspace = makeWorkspace("  读书  ", undefined);
  assert.match(workspace.id, /^ws_[a-z0-9]+_[a-z0-9]+$/);
  assert.equal(workspace.name, "读书");
  assert.equal(workspace.emoji, WORKSPACE_EMOJIS[0]);
  assert.ok(!Number.isNaN(Date.parse(workspace.createdAt)));

  const longName = makeWorkspace("一".repeat(20));
  assert.equal(longName.name.length, 12);
  assert.equal(makeWorkspace("   ").name, "未命名");
});

test("ensureWorkspaces 首次创建默认空间并幂等", () => {
  const first = ensureWorkspaces();
  assert.equal(first.list.length, 1);
  const workspace = first.list[0];
  assert.ok(workspace);
  assert.equal(workspace.name, "我的打卡");
  assert.equal(first.activeId, workspace.id);
  assert.equal(local.getItem(ACTIVE_KEY), workspace.id);
  assert.equal(session.getItem(ACTIVE_KEY), workspace.id);
  assert.deepEqual(loadWorkspaces(), first.list);

  const second = ensureWorkspaces();
  assert.deepEqual(second.list, first.list);
  assert.equal(second.activeId, first.activeId);
});

test("ensureWorkspaces 把旧版单人记录复制到第一个空间，旧 key 不删除", () => {
  const legacy = JSON.stringify({ version: 1, days: { "2026-01-01": ["study-01"] } });
  local.setItem(LEGACY_PROGRESS_KEY, legacy);

  const { list, activeId } = ensureWorkspaces();
  const workspace = list[0];
  assert.ok(workspace);
  assert.equal(activeId, workspace.id);
  assert.equal(local.getItem(progressKeyFor(workspace.id)), legacy);
  assert.equal(local.getItem(LEGACY_PROGRESS_KEY), legacy);
});

test("当前空间优先取 sessionStorage，无效的 id 回退到第一个空间", () => {
  const first = makeWorkspace("甲");
  const second = makeWorkspace("乙");
  saveWorkspaces([first, second]);
  local.setItem(ACTIVE_KEY, second.id);
  session.setItem(ACTIVE_KEY, first.id);
  assert.equal(readActiveId(), first.id);

  session.removeItem(ACTIVE_KEY);
  assert.equal(readActiveId(), second.id);

  writeActiveId("missing");
  const ensured = ensureWorkspaces();
  assert.equal(ensured.activeId, first.id);
  assert.equal(readActiveId(), first.id);
});

test("loadWorkspaces 丢弃结构不完整的记录", () => {
  local.setItem(
    WORKSPACES_KEY,
    JSON.stringify([
      { id: "broken" },
      { id: "ok", name: "可用", emoji: "🌱", createdAt: "2026-01-01T00:00:00.000Z" },
    ]),
  );
  assert.deepEqual(loadWorkspaces(), [
    { id: "ok", name: "可用", emoji: "🌱", createdAt: "2026-01-01T00:00:00.000Z" },
  ]);

  local.setItem(WORKSPACES_KEY, "not-json");
  assert.deepEqual(loadWorkspaces(), []);
});

test("addWorkspace 受 MAX_WORKSPACES 限制", () => {
  for (let index = 0; index < MAX_WORKSPACES; index += 1) {
    assert.ok(addWorkspace(`空间 ${index}`));
  }
  assert.equal(addWorkspace("超出上限"), null);
  assert.equal(loadWorkspaces().length, MAX_WORKSPACES);
});

test("removeWorkspace 同时清理该空间的进度与隐藏记录", () => {
  const first = makeWorkspace("甲");
  const second = makeWorkspace("乙");
  saveWorkspaces([first, second]);
  local.setItem(progressKeyFor(first.id), JSON.stringify({ version: 1, days: {} }));
  saveHidden(first.id, { version: 1, ids: ["study-01"] });

  removeWorkspace(first.id);

  assert.equal(local.getItem(progressKeyFor(first.id)), null);
  assert.equal(local.getItem(hiddenKeyFor(first.id)), null);
  assert.deepEqual(loadWorkspaces(), [second]);
});
