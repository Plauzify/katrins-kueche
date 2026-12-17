import { useState, useEffect, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import {
  BookOpen,
  CalendarDays,
  ShoppingBasket,
  Users,
  ChevronLeft,
  ChevronRight,
  Plus,
  Check,
  X,
  Trash2,
  Pencil,
  Search,
  ArrowRight,
  Carrot,
  Milk,
  Package,
  Beef,
  Cloud,
  Undo2,
  ChevronDown,
  Heart,
} from "lucide-react";
import "@fontsource-variable/dm-sans/index.css";
import "@fontsource-variable/nunito/index.css";
import "./style.css";
import {
  empty,
  uid,
  list,
  monday,
  key,
  amount,
  type Item,
  type Week,
  type Recipe,
} from "./model";
import { useKitchen } from "./store";
import { Gate, logout } from "./login";

const days = [
  "Montag",
  "Dienstag",
  "Mittwoch",
  "Donnerstag",
  "Freitag",
  "Samstag",
  "Sonntag",
];
const nav = ["Einkaufsliste", "Wochenplan", "Gerichte"];
const groups = [
  "Obst & Gemüse",
  "Kühlregal",
  "Fleisch & Fisch",
  "Vorrat & Sonstiges",
];
const icons = [Carrot, Milk, Beef, Package];
const food = [
  "tomat:tomato karott:carrot möhr:carrot zwiebel:onion knoblauch:garlic kartoffel:potato paprika:bell-pepper brokkoli:broccoli gurke:cucumber apfel:red-apple äpfel:red-apple banane:banana zitrone:lemon salat:leafy-green pilz:mushroom basilikum:herb erdbeer:strawberry avocado:avocado",
  "milch:glass-of-milk sahne:glass-of-milk butter:butter eier:egg ei$:egg käse:cheese-wedge parmesan:cheese-wedge gouda:cheese-wedge feta:cheese-wedge mozzarella:cheese-wedge joghurt:glass-of-milk",
  "fleisch:cut-of-meat fisch:fish lachs:fish hähnchen:poultry-leg",
  "spaghetti:spaghetti nudel:spaghetti reis:cooked-rice mehl:sheaf-of-rice brot:bread salz:salt",
];
function lookup(name: string) {
  for (const [g, group] of food.entries())
    for (const p of group.split(" ")) {
      const [word, pic] = p.split(":");
      if (new RegExp(word, "i").test(name)) return { g, pic };
    }
  return { g: 3, pic: "package" };
}
const units = [
  "Stk.",
  "g",
  "kg",
  "ml",
  "l",
  "Pck.",
  "Bund",
  "Dose",
  "Knolle",
  "Zehen",
  "EL",
  "TL",
  "Fl.",
];
const dishIcons: Record<string, string> = {
  "pot-of-food": "Eintopf",
  spaghetti: "Spaghetti",
  pizza: "Pizza",
  "green-salad": "Salat",
  "curry-rice": "Curry mit Reis",
  pancakes: "Pfannkuchen",
  "steaming-bowl": "Nudelsuppe",
  fish: "Fisch",
  "cabanossi-soup": "Cabanossi-Wurst-Suppe",
  "gyros-soup": "Gyrossuppe",
  carbonara: "Spaghetti Carbonara",
  currywurst: "Currywurst",
  "fried-fish": "Backfisch",
  "french-fries": "Pommes",
};
const blank = (): Item => ({ name: "", n: 1, u: "Stk." });
function Art({ pic }: { pic: string }) {
  return <img alt="" src={import.meta.env.BASE_URL + "food/" + pic + ".svg"} />;
}
function Fields({ i, on }: { i: Item; on: (x: Item) => void }) {
  return (
    <>
      <input
        placeholder="Zutat"
        aria-label="Zutat"
        list="suggest"
        required
        pattern=".*\S.*"
        value={i.name}
        onChange={(e) => on({ ...i, name: e.target.value })}
      />
      <input
        aria-label="Menge"
        type="number"
        step="any"
        min=".001"
        required
        value={i.n || ""}
        onChange={(e) => on({ ...i, n: +e.target.value })}
      />
      <select
        aria-label="Einheit"
        value={i.u}
        onChange={(e) => on({ ...i, u: e.target.value })}
      >
        {units.map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
    </>
  );
}
function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", esc);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", esc);
      document.body.style.overflow = "";
    };
  }, []);
  return (
    <div
      className="shade"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <section className="modal" role="dialog" aria-modal aria-label={title}>
        <div className="line">
          <h2>{title}</h2>
          <button aria-label="Schließen" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}
function App({ s }: { s: ReturnType<typeof useKitchen> }) {
  const { data, save } = s;
  const [tab, go] = useState(0),
    [offset, shift] = useState(0),
    [modal, show] = useState(""),
    [done, setDone] = useState(false);
  const [q, query] = useState(""),
    [item, setItem] = useState(blank),
    [edit, setEdit] = useState(-1);
  const [r, setR] = useState<Recipe>(data.recipes[0]),
    [day, setDay] = useState(0),
    [count, portions] = useState(4);

  const [toast, tell] = useState(""),
    [undo, revert] = useState<(() => void) | null>(null);
  const date = monday(offset),
    wk = key(date),
    w = data.weeks[wk] || empty(),
    rows = list(w).map((i) => ({ ...i, ...lookup(i.name) }));
  const end = new Date(date);
  end.setDate(end.getDate() + 6);
  const fmt = (d: Date) =>
    d.toLocaleDateString("de-DE", { day: "numeric", month: "short" });
  const bought = rows.filter((i) => !i.left),
    open = rows.length - bought.length;
  const close = () => show("");
  function notice(msg: string, back?: () => void) {
    tell(msg);
    revert(() => back || null);
  }
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => tell(""), 4000);
    return () => clearTimeout(t);
  }, [toast, undo]);
  useEffect(() => {
    if (s.row) {
      close();
      tell("");
      shift(0);
    }
  }, [s.row?.id]);

  const change = (fn: (week: Week) => void) =>
    save((d) => fn((d.weeks[wk] ??= empty())));
  function addRecipe(recipe?: Recipe) {
    setR(
      recipe ?? {
        id: uid(),
        name: "",
        portions: 4,
        items: [blank()],
        notes: "",
        icon: "pot-of-food",
      },
    );
    show("Gericht bearbeiten");
  }
  function plan(j: number, recipe?: Recipe, index = -1) {
    setDay(j);
    setEdit(index);
    setR(recipe ?? data.recipes[0]);
    portions(index >= 0 ? w.days[j][index].count : (recipe?.portions ?? 4));
    show("Gericht einplanen");
  }
  function add(i = -1) {
    setEdit(i);
    setItem(w.extra[i] ?? blank());
    show(i < 0 ? "Artikel hinzufügen" : "Artikel bearbeiten");
  }
  const action = [() => add(), () => plan(0), () => addRecipe()][tab];
  const weekView = (mini: boolean) => (
    <div className={mini ? "mini" : "schedule"}>
      {days.map((dayName, j) => {
        const entries = w.days[j] || [];
        return (
          <div className="day" key={j}>
            <b>{mini ? dayName.slice(0, 2) : dayName}</b>
            <div>
              {entries.map(({ recipe, count }, index) => (
                <button
                  className="meal"
                  key={index}
                  onClick={() => plan(j, recipe, index)}
                >
                  <Art pic={recipe.icon} />
                  <span>{recipe.name}</span>
                  {!mini && <small>{count} Pers.</small>}
                </button>
              ))}
              {!entries.length && (
                <button className="muted meal" onClick={() => plan(j)}>
                  <Plus size={17} />
                  Gericht wählen
                </button>
              )}
            </div>
            {!mini && entries.length > 0 && (
              <button aria-label="Weiteres Gericht" onClick={() => plan(j)}>
                <Plus />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
  function tiles(items: typeof rows) {
    return (
      <div className="tiles">
        {items.map((i) => (
          <button
            key={i.id}
            className={"tile " + (!i.left ? "checked" : "")}
            onClick={async () => {
              const old = w.bought[i.id] || 0;
              if (await change((v) => (v.bought[i.id] = i.left ? i.n : 0))) {
                notice(i.name + (i.left ? " gekauft" : " wieder offen"), () => {
                  change((v) => (v.bought[i.id] = old));
                  tell("");
                });
              }
            }}
          >
            <span className="circle">
              <Check size={16} />
            </span>
            <Art pic={i.pic} />
            <strong>{i.name}</strong>
            <small>{amount(i.left || i.n, i.u)}</small>
          </button>
        ))}
      </div>
    );
  }
  return (
    <>
      <header>
        <div className="wrap">
          <button className="brand" onClick={() => go(0)}>
            <img src={import.meta.env.BASE_URL + "icon.svg"} alt="" />
            Katrins Küche
          </button>
          <nav>
            {nav.map((v, j) => {
              const Icon = [ShoppingBasket, CalendarDays, BookOpen][j];
              return (
                <button
                  key={v}
                  className={tab === j ? "active" : ""}
                  onClick={() => {
                    go(j);
                    window.scrollTo(0, 0);
                  }}
                >
                  <Icon size={20} />
                  {v}
                </button>
              );
            })}
          </nav>
          <button className="account" onClick={() => show("Familienzugang")}>
            <Users size={19} />
            {s.online ? "Meine Familie" : "Offline"}
          </button>
        </div>
      </header>
      <main className="wrap">
        <div className="title">
          <div>
            <h1>{nav[tab]}</h1>
            {tab < 2 ? (
              <div className="week">
                <button
                  aria-label="Vorige Woche"
                  onClick={() => shift(offset - 1)}
                >
                  <ChevronLeft />
                </button>
                <button onClick={() => shift(0)}>
                  {fmt(date)} – {fmt(end)} {end.getFullYear()}
                </button>
                <button
                  aria-label="Nächste Woche"
                  onClick={() => shift(offset + 1)}
                >
                  <ChevronRight />
                </button>
              </div>
            ) : (
              <p>{data.recipes.length} Familienrezepte</p>
            )}
          </div>
          <button className="primary" onClick={action}>
            <Plus />
            {["Artikel hinzufügen", "Gericht einplanen", "Neues Gericht"][tab]}
          </button>
        </div>
        {tab === 0 && (
          <div className="columns">
            <div>
              <div className="progress">
                <div className="line">
                  <span>
                    <ShoppingBasket size={20} /> <b>{open} offen</b>
                  </span>
                  <button onClick={() => setDone(!done)}>
                    <Check size={17} />
                    {bought.length} von {rows.length} gekauft{" "}
                    <ChevronDown size={16} />
                  </button>
                </div>
                <div className="track">
                  <div
                    style={{
                      width: (100 * bought.length) / (rows.length || 1) + "%",
                    }}
                  />
                </div>
              </div>
              {done && bought.length > 0 && (
                <section>
                  <h2>Gekauft</h2>
                  {tiles(bought)}
                </section>
              )}
              {!open && (
                <div className="empty">
                  <Art pic="basket" />
                  <h2>
                    {rows.length
                      ? "Alles eingekauft!"
                      : "Deine Liste ist noch leer"}
                  </h2>
                  <button onClick={() => go(1)}>
                    Zur Wochenplanung <ArrowRight />
                  </button>
                </div>
              )}
              {groups.map((name, g) => {
                const items = rows.filter((i) => i.g === g && i.left),
                  Icon = icons[g];
                return items.length ? (
                  <section key={g}>
                    <h2>
                      <Icon size={22} />
                      {name}
                      <em>{items.length}</em>
                    </h2>
                    {tiles(items)}
                  </section>
                ) : null;
              })}
              {w.extra.length > 0 && (
                <section>
                  <h2>Manuell hinzugefügt</h2>
                  {w.extra.map((i, j) => (
                    <button className="manual" key={j} onClick={() => add(j)}>
                      {i.name} · {amount(i.n, i.u)} <Pencil size={15} />
                    </button>
                  ))}
                </section>
              )}
              {bought.length > 0 && (
                <section>
                  <button
                    className="manual"
                    onClick={() => {
                      setDone(!done);
                      if (!done) window.scrollTo(0, 0);
                    }}
                  >
                    <Check /> Gekauft ({bought.length}) <ChevronDown />
                  </button>
                </section>
              )}
            </div>
            <aside>
              <div className="panel">
                <h2>
                  <CalendarDays />
                  Wochenplan
                </h2>
                {weekView(true)}
                <button className="full" onClick={() => go(1)}>
                  Wochenplan öffnen <ArrowRight size={18} />
                </button>
              </div>
              <button className="hint" onClick={() => show("Familienzugang")}>
                <Cloud size={21} />
                {s.busy
                  ? "Speichert …"
                  : s.online
                    ? "Mit Familie verbunden"
                    : "Offline · Nur lesen"}
              </button>
            </aside>
          </div>
        )}
        {tab === 1 && (
          <>
            <div className="panel">{weekView(false)}</div>
            <button className="full" onClick={() => go(0)}>
              <ShoppingBasket />
              Zur Einkaufsliste · {open} offen
            </button>
          </>
        )}
        {tab === 2 && (
          <>
            <label className="search">
              <Search />
              <input
                placeholder="Gerichte suchen"
                value={q}
                onChange={(e) => query(e.target.value)}
              />
            </label>
            <div className="recipes">
              {data.recipes
                .filter((x) => x.name.toLowerCase().includes(q.toLowerCase()))
                .map((x) => (
                  <div className="panel" key={x.id}>
                    <button className="recipe" onClick={() => addRecipe(x)}>
                      <Art pic={x.icon} />
                      <b>{x.name}</b>
                      <small>
                        {x.portions} Portionen · {x.items.length} Zutaten
                      </small>
                    </button>
                    <button className="full" onClick={() => plan(0, x)}>
                      <Plus size={18} />
                      Einplanen
                    </button>
                  </div>
                ))}
            </div>
          </>
        )}
      </main>
      <footer>
        Mit <Heart size={14} aria-label="Liebe" /> für die Familie
      </footer>
      <datalist id="suggest">
        {[
          ...new Set(data.recipes.flatMap((x) => x.items.map((i) => i.name))),
        ].map((v) => (
          <option key={v}>{v}</option>
        ))}
      </datalist>
      {modal && (
        <Modal close={close} title={modal}>
          {modal.startsWith("Artikel") && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (
                  await change((v) => {
                    v.extra[edit < 0 ? v.extra.length : edit] = item;
                  })
                )
                  close();
              }}
            >
              <div className="fields">
                <Fields i={item} on={setItem} />
              </div>
              <button className="primary">Speichern</button>
              {edit >= 0 && (
                <button
                  type="button"
                  onClick={async () => {
                    if (await change((v) => v.extra.splice(edit, 1))) close();
                  }}
                >
                  Entfernen
                </button>
              )}
            </form>
          )}
          {modal === "Gericht bearbeiten" && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (
                  await save((d) => {
                    const j = d.recipes.findIndex((x) => x.id === r.id);
                    d.recipes[j < 0 ? d.recipes.length : j] = r;
                  })
                ) {
                  close();
                  query("");
                }
              }}
            >
              <label>
                Name
                <input
                  required
                  placeholder="z. B. Kartoffelsuppe"
                  value={r.name}
                  onChange={(e) => setR({ ...r, name: e.target.value })}
                />
              </label>
              <div className="choices" role="group" aria-label="Gerichtssymbol">
                {Object.entries(dishIcons).map(([pic, label]) => (
                  <button
                    key={pic}
                    type="button"
                    aria-label={label}
                    title={label}
                    aria-pressed={r.icon === pic}
                    className={r.icon === pic ? "active" : ""}
                    onClick={() => setR({ ...r, icon: pic })}
                  >
                    <Art pic={pic} />
                  </button>
                ))}
              </div>
              <small aria-live="polite">Symbol · {dishIcons[r.icon]}</small>
              <label>
                Portionen
                <input
                  required
                  type="number"
                  min="1"
                  value={r.portions || ""}
                  onChange={(e) => setR({ ...r, portions: +e.target.value })}
                />
              </label>
              <b>Zutaten</b>
              {r.items.map((i, j) => (
                <div className="fields" key={j}>
                  <Fields
                    i={i}
                    on={(v) =>
                      setR({
                        ...r,
                        items: r.items.map((a, k) => (k === j ? v : a)),
                      })
                    }
                  />
                  <button
                    type="button"
                    aria-label="Zutat löschen"
                    disabled={r.items.length === 1}
                    onClick={() =>
                      setR({ ...r, items: r.items.filter((_, k) => j !== k) })
                    }
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setR({ ...r, items: [...r.items, blank()] })}
              >
                <Plus />
                Zutat hinzufügen
              </button>
              <textarea
                placeholder="Zubereitung (optional)"
                value={r.notes}
                onChange={(e) => setR({ ...r, notes: e.target.value })}
              />
              <button className="primary">Gericht speichern</button>
              {data.recipes.length > 1 &&
                data.recipes.some((x) => x.id === r.id) && (
                  <button
                    type="button"
                    onClick={async () => {
                      if (
                        confirm(
                          "Gericht aus der Sammlung löschen? Geplante Mahlzeiten bleiben erhalten.",
                        ) &&
                        (await save(
                          (d) =>
                            (d.recipes = d.recipes.filter(
                              (x) => x.id !== r.id,
                            )),
                        ))
                      )
                        close();
                    }}
                  >
                    Gericht löschen
                  </button>
                )}
            </form>
          )}
          {modal === "Gericht einplanen" && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (
                  await change((v) => {
                    const a = (v.days[day] ??= []);
                    a[edit < 0 ? a.length : edit] = { recipe: r, count };
                  })
                ) {
                  close();
                  notice("Wochenplan und Einkaufsliste aktualisiert");
                }
              }}
            >
              <label>
                Tag
                <select
                  disabled={edit >= 0}
                  value={day}
                  onChange={(e) => setDay(+e.target.value)}
                >
                  {days.map((v, j) => (
                    <option value={j} key={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Gericht
                <select
                  value={r.id}
                  onChange={(e) => {
                    const x = data.recipes.find(
                      (a) => a.id === e.target.value,
                    )!;
                    setR(x);
                    portions(x.portions);
                  }}
                >
                  {[r, ...data.recipes.filter((x) => x.id !== r.id)].map(
                    (x) => (
                      <option key={x.id} value={x.id}>
                        {x.name}
                      </option>
                    ),
                  )}
                </select>
              </label>
              <label>
                Portionen
                <input
                  type="number"
                  min="1"
                  required
                  value={count || ""}
                  onChange={(e) => portions(+e.target.value)}
                />
              </label>
              <small>
                {r.items
                  .map(
                    (i) =>
                      amount((i.n * count) / r.portions, i.u) + " " + i.name,
                  )
                  .join(" · ")}
              </small>
              <button className="primary">Wochenplan speichern</button>
              {edit >= 0 && (
                <button
                  type="button"
                  onClick={async () => {
                    if (await change((v) => v.days[day].splice(edit, 1)))
                      close();
                  }}
                >
                  Aus dem Plan entfernen
                </button>
              )}
            </form>
          )}
          {modal === "Familienzugang" && (
            <div className="family">
              <p>Du bist in der gemeinsamen Familienküche angemeldet.</p>
              <button className="primary" onClick={logout}>
                Abmelden
              </button>
            </div>
          )}
        </Modal>
      )}
      {(toast || s.error) && (
        <div className="toast" role="status">
          {s.error || toast}
          {undo && !s.error && (
            <button onClick={undo}>
              <Undo2 size={17} />
              Rückgängig
            </button>
          )}
          <button
            aria-label="Hinweis schließen"
            onClick={() => {
              s.setError("");
              tell("");
            }}
          >
            <X size={16} />
          </button>
        </div>
      )}
    </>
  );
}
function Root() {
  const s = useKitchen();
  return s.row ? <App key={s.userId} s={s} /> : <Gate s={s} />;
}
createRoot(document.getElementById("root")!).render(<Root />);
