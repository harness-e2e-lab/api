import { test } from "node:test";
import assert from "node:assert/strict";

const base = process.env.HARNESS_TARGET_API_URL;
const run = process.env.HARNESS_EXECUTION_ID ?? "local";
const headers = { "X-Acceptance-Criterion": "EAC-1", "content-type": "application/json" };

const list = async () => {
  const res = await fetch(`${base}/items`, { headers });
  assert.equal(res.status, 200);
  return res.json();
};

test("GET /items total equals the number of saved items", async () => {
  const before = await list();
  assert.ok(Number.isInteger(before.total), "total must be an integer");
  assert.equal(before.total, before.items.length);

  let expected = before.total;
  for (const n of [1, 2]) {
    const res = await fetch(`${base}/items`, {
      method: "POST",
      headers,
      body: JSON.stringify({ title: `eac-1 ${run} item ${n}` }),
    });
    assert.equal(res.status, 201);
    expected += 1;

    const after = await list();
    assert.ok(Number.isInteger(after.total), "total must be an integer");
    assert.equal(after.total, after.items.length);
    assert.equal(after.total, expected);
  }
});
