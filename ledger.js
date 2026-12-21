// The whole idea lives here: we never store a stock count.
// We store movements, and the count is the sum of them.

export const WAREHOUSES = ["North", "Central", "South"];

export class Ledger {
  #movements = [];

  /** The one source of truth: add up everything that happened. */
  stock(warehouse) {
    return this.#movements
      .filter((m) => m.warehouse === warehouse)
      .reduce((sum, m) => sum + m.qty, 0);
  }

  receive(warehouse, qty) {
    return this.#write([{ type: "received", warehouse, qty: whole(qty) }]);
  }

  sell(warehouse, qty) {
    this.#mustHave(warehouse, whole(qty));
    return this.#write([{ type: "sold", warehouse, qty: -qty }]);
  }

  /** One transfer is two movements, saved together or not at all. */
  transfer(from, to, qty) {
    if (from === to) throw new Error("Pick two different warehouses.");
    this.#mustHave(from, whole(qty));
    return this.#write([
      { type: "transferred", warehouse: from, qty: -qty, note: `to ${to}` },
      { type: "transferred", warehouse: to, qty, note: `from ${from}` },
    ]);
  }

  snapshot() {
    const stock = Object.fromEntries(WAREHOUSES.map((w) => [w, this.stock(w)]));
    const total = Object.values(stock).reduce((a, b) => a + b, 0);
    return { stock, total, movements: this.#movements.slice(-8).reverse() };
  }

  #mustHave(warehouse, qty) {
    const have = this.stock(warehouse);
    if (qty > have) throw new Error(`${warehouse} only has ${have} cartons.`);
  }

  #write(entries) {
    for (const e of entries) if (!WAREHOUSES.includes(e.warehouse)) throw new Error("Unknown warehouse.");
    const at = new Date().toISOString();
    const saved = entries.map((e, i) => ({ id: this.#movements.length + i + 1, at, ...e }));
    this.#movements.push(...saved);
    return saved;
  }
}

function whole(qty) {
  if (!Number.isInteger(qty) || qty <= 0) throw new Error("Quantity must be a whole number above zero.");
  return qty;
}
