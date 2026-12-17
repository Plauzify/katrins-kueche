import { test } from "node:test";
import assert from "node:assert/strict";
import { empty, list, initial } from "../src/model.ts";
test("Zutaten skalieren, zusammenfassen und nach Einkauf ergänzen", () => {
  const w = empty();
  w.days[2] = [{ recipe: initial().recipes[0], count: 2 }];
  w.extra.push({ name: "Tomate", u: "kg", n: 0.5 });
  assert.equal(list(w)[0].n, 750);
  w.bought.tomaten_g = 750;
  w.extra.push(
    { name: "Tomaten", u: "g", n: 200 },
    { name: "Tomaten", u: "Dose", n: 1 },
  );
  assert.equal(list(w)[0].left, 200);
  assert.equal(list(w).at(-1).u, "Dose");
  delete w.days[2];
  assert.equal(list(w)[0].left, 0);
});
