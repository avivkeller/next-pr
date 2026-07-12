import assert from "node:assert/strict";
import test from "node:test";
import { parseRepo, nextPrNumber } from "./index.js";

test("parseRepo handles plain slugs", () => {
  assert.deepEqual(parseRepo("nodejs/node"), { owner: "nodejs", repo: "node" });
});

test("parseRepo handles urls and .git suffixes", () => {
  assert.deepEqual(parseRepo("https://github.com/nodejs/node.git"), {
    owner: "nodejs",
    repo: "node",
  });
});

test("parseRepo rejects garbage", () => {
  assert.throws(() => parseRepo("nodejs"), /Invalid repo/);
});

test("nextPrNumber returns max(issue, pull) + 1", async (t) => {
  t.mock.method(globalThis, "fetch", async (url) => ({
    ok: true,
    json: async () => [{ number: url.includes("/issues") ? 500 : 497 }],
  }));

  assert.equal(await nextPrNumber("nodejs/node"), 501);
});

test("nextPrNumber handles empty repos", async (t) => {
  t.mock.method(globalThis, "fetch", async () => ({ ok: true, json: async () => [] }));

  assert.equal(await nextPrNumber("me/empty"), 1);
});

test("nextPrNumber surfaces API errors", async (t) => {
  t.mock.method(globalThis, "fetch", async () => ({
    ok: false,
    status: 404,
    statusText: "Not Found",
  }));

  await assert.rejects(nextPrNumber("me/nope"), /404/);
});