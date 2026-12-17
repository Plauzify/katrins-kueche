import { useState } from "react";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { db } from "./cloud";
import type { useKitchen } from "./store";

export async function logout() {
  const { error } = await db.auth.signOut({ scope: "local" });
  if (error) alert("Abmeldung fehlgeschlagen. Bitte die Verbindung prüfen.");
}
export function Gate({ s }: { s: ReturnType<typeof useKitchen> }) {
  const [pending, setPending] = useState(false),
    [visible, setVisible] = useState(false);
  return (
    <main className="welcome">
      <section className="panel">
        <img src={import.meta.env.BASE_URL + "icon.svg"} alt="" />
        <h1>Katrins Küche</h1>
        <p>Weil Prinzessinnen einfach besser kochen</p>
        {s.userId === undefined || s.userId ? (
          <div className="family">
            <p role="status">
              {!s.online
                ? "Keine Internetverbindung"
                : s.error || "Familienküche wird geladen …"}
            </p>
            {s.userId && (
              <>
                <button
                  onClick={() => {
                    s.setError("");
                    s.refresh();
                  }}
                >
                  Erneut versuchen
                </button>
                <button onClick={logout}>Abmelden</button>
              </>
            )}
          </div>
        ) : (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const form = new FormData(e.currentTarget);
              const name = String(form.get("username")).trim().toLowerCase();
              setPending(true);
              s.setError("");
              try {
                const hash = await crypto.subtle.digest(
                  "SHA-256",
                  new TextEncoder().encode("katrins-kueche-" + name),
                );
                const email =
                  Array.from(new Uint8Array(hash), (n) =>
                    n.toString(16).padStart(2, "0"),
                  )
                    .join("")
                    .slice(0, 40) + "@example.invalid";
                const { error } = await db.auth.signInWithPassword({
                  email,
                  password: String(form.get("password")),
                });
                if (error)
                  s.setError(
                    error.status === 429
                      ? "Bitte später erneut versuchen."
                      : "Anmeldung fehlgeschlagen. Bitte Namen und Passwort prüfen.",
                  );
              } catch {
                s.setError("Verbindung fehlgeschlagen.");
              } finally {
                setPending(false);
              }
            }}
          >
            <label>
              Benutzername
              <input
                name="username"
                required
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                maxLength={60}
              />
            </label>
            <label>
              Passwort
              <span className="pw">
                <input
                  required
                  type={visible ? "text" : "password"}
                  name="password"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  aria-label={
                    visible ? "Passwort ausblenden" : "Passwort anzeigen"
                  }
                  onClick={() => setVisible(!visible)}
                >
                  {visible ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </span>
            </label>
            {s.error && <p role="alert">{s.error}</p>}
            <button className="primary" disabled={pending || !s.online}>
              {pending
                ? "Anmeldung läuft …"
                : s.online
                  ? "Anmelden"
                  : "Keine Internetverbindung"}
            </button>
          </form>
        )}
        <small>
          <LockKeyhole size={15} /> Privater Familienzugang
        </small>
      </section>
    </main>
  );
}
import "./welcome.css";
