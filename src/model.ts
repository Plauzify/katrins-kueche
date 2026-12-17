export type Item = { name: string; n: number; u: string };
export type Recipe = {
  id: string;
  name: string;
  icon: string;
  portions: number;
  items: Item[];
  notes: string;
};
export type Meal = { recipe: Recipe; count: number };
export type Week = {
  days: Record<string, Meal[]>;
  extra: Item[];
  bought: Record<string, number>;
};
export type Data = { recipes: Recipe[]; weeks: Record<string, Week> };
export const empty = (): Week => ({ days: {}, extra: [], bought: {} });
export const uid = () =>
  Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");
export function monday(delta = 0) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + delta * 7);
  return d;
}
export function key(d: Date) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
const round = (v: number) => Math.round(v * 100000) / 100000;
export function normalize(i: Item) {
  const factor = ["kg", "l"].includes(i.u) ? 1000 : 1;
  const u = i.u === "kg" ? "g" : i.u === "l" ? "ml" : i.u;
  const name = i.name.trim().replace(/\s+/g, " ");
  const word = name.toLowerCase();
  const aliases: Record<string, string> = {
    tomate: "tomaten",
    zwiebel: "zwiebeln",
    kartoffel: "kartoffeln",
    karotte: "karotten",
    ei: "eier",
  };
  return {
    name,
    u,
    n: round(i.n * factor),
    id: (Object.hasOwn(aliases, word) ? aliases[word] : word) + "_" + u,
  };
}
export function list(w: Week) {
  const rows = new Map<string, ReturnType<typeof normalize>>();
  function add(i: Item, factor = 1) {
    const r = normalize(i);
    r.n = round((rows.get(r.id)?.n ?? 0) + r.n * factor);
    rows.set(r.id, r);
  }
  for (const day of Object.values(w.days))
    for (const m of day)
      for (const i of m.recipe.items) add(i, m.count / m.recipe.portions);
  w.extra.forEach((i) => add(i));
  return [...rows.values()].map((r) => ({
    ...r,
    left: Math.max(0, round(r.n - (w.bought[r.id] || 0))),
  }));
}
export function amount(n: number, u: string) {
  if (n >= 1000 && ["g", "ml"].includes(u)) {
    u = u === "g" ? "kg" : "l";
    n /= 1000;
  }
  return n.toLocaleString("de-DE", { maximumFractionDigits: 3 }) + " " + u;
}
export function initial(demo = false): Data {
  const recipes: Recipe[] = [];
  function recipe(
    name: string,
    icon: string,
    ...items: [string, number, string][]
  ) {
    recipes.push({
      id: uid(),
      name,
      icon,
      portions: 4,
      items: items.map(([name, n, u]) => ({ name, n, u })),
      notes: "",
    });
  }
  recipe(
    "Spaghetti Bolognese",
    "spaghetti",
    ["Tomaten", 500, "g"],
    ["Karotten", 3, "Stk."],
    ["Zwiebeln", 2, "Stk."],
    ["Knoblauch", 1, "Knolle"],
    ["Hackfleisch", 500, "g"],
    ["Spaghetti", 500, "g"],
    ["Parmesan", 100, "g"],
  );
  recipe(
    "Kartoffelgratin",
    "pot-of-food",
    ["Kartoffeln", 1, "kg"],
    ["Sahne", 250, "ml"],
    ["Gouda", 150, "g"],
    ["Butter", 30, "g"],
  );
  recipe(
    "Gemüsepfanne mit Reis",
    "curry-rice",
    ["Paprika", 2, "Stk."],
    ["Brokkoli", 1, "Stk."],
    ["Zwiebeln", 1, "Stk."],
    ["Reis", 300, "g"],
  );
  recipe(
    "Bunter Bauernsalat",
    "green-salad",
    ["Tomaten", 250, "g"],
    ["Gurke", 1, "Stk."],
    ["Feta", 200, "g"],
  );
  recipe(
    "Pfannkuchen",
    "pancakes",
    ["Milch", 500, "ml"],
    ["Eier", 3, "Stk."],
    ["Mehl", 250, "g"],
    ["Butter", 20, "g"],
  );
  recipe(
    "Pizza Margherita",
    "pizza",
    ["Tomaten", 300, "g"],
    ["Mozzarella", 250, "g"],
    ["Mehl", 500, "g"],
    ["Hefe", 1, "Pck."],
  );
  const week = empty();
  if (demo) {
    recipes
      .slice(0, 5)
      .forEach((recipe, i) => (week.days[i] = [{ recipe, count: 4 }]));
    week.bought = { mehl_g: 250, reis_g: 300, butter_g: 50, "eier_Stk.": 3 };
  }
  return { recipes, weeks: { [key(monday())]: week } };
}
