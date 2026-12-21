import test from "node:test";
import assert from "node:assert/strict";
import { Ledger } from "../ledger.js";

const seeded = () => { const l = new Ledger(); l.receive("North", 73); l.receive("South", 45); return l; };

test("the count is the sum of the movements", () => {
  const l = seeded(); l.sell("North", 3);
  assert.equal(l.stock("North"), 70);
});
test("a transfer moves stock and keeps the total", () => {
  const l = seeded(); const before = l.snapshot().total;
  l.transfer("North", "South", 20);
  assert.deepEqual([l.stock("North"), l.stock("South"), l.snapshot().total], [53, 65, before]);
});
test("sending more than you have is refused and writes nothing", () => {
  const l = seeded(); const before = l.snapshot().movements.length;
  assert.throws(() => l.transfer("North", "South", 500), /only has 73/);
  assert.equal(l.snapshot().movements.length, before);
});
test("bad quantities and unknown warehouses are refused", () => {
  const l = seeded();
  for (const bad of [0, -5, 1.5, NaN, "20"]) assert.throws(() => l.receive("North", bad));
  assert.throws(() => l.transfer("North", "Moon", 5), /Unknown warehouse/);
  assert.throws(() => l.transfer("North", "North", 5), /different/);
  assert.equal(l.stock("North"), 73);
});
