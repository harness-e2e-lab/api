import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { openapiDocument, openapiYaml } from "../src/openapi.js";

test("openapi.yaml is current; run npm run openapi:dump after a contract change", () => {
  const committed = readFileSync(new URL("../openapi.yaml", import.meta.url), "utf8");
  assert.equal(committed, openapiYaml());
});

test("documents the fields of an item", () => {
  const { Item } = openapiDocument().components.schemas;
  assert.deepEqual(Object.keys(Item.properties), ["id", "title", "slug", "savedAt"]);
});
