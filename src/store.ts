import { useEffect, useState, useRef } from "react";
import { db } from "./cloud";
import { initial, type Data } from "./model";
type Kitchen = { id: number; revision: number; data: Data };
export function useKitchen() {
  const [row, setRow] = useState<Kitchen>(),
    [userId, setUserId] = useState<string>();
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [online, setOnline] = useState(navigator.onLine);
  const lock = useRef(false),
    current = useRef("");
  async function refresh() {
    const id = current.current;
    if (!id) return;
    const { data, error } = await db
      .from("family_board")
      .select()
      .maybeSingle();
    if (current.current !== id) return;
    if (error) {
      setError("Abgleich fehlgeschlagen. Verbindung prüfen.");
      return;
    }
    if (!data) {
      setRow(undefined);
      setError("Dieses Konto hat keinen Familienzugang.");
      return;
    }
    setRow((old) => (old && old.revision > data.revision ? old : data));
  }
  useEffect(() => {
    const { data } = db.auth.onAuthStateChange((_event, session) => {
      const id = session?.user.id ?? "";
      if (id !== current.current) {
        current.current = id;
        setRow(undefined);
        setError("");
      }
      setUserId(id);
    });
    function network() {
      setOnline(navigator.onLine);
    }
    window.addEventListener("online", network);
    window.addEventListener("offline", network);
    return () => {
      data.subscription.unsubscribe();
      window.removeEventListener("online", network);
      window.removeEventListener("offline", network);
    };
  }, []);
  useEffect(() => {
    if (!userId || !online) return;
    refresh();
    const channel = db
      .channel("family")
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "family_board" },
        refresh,
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") refresh();
      });
    const poll = setInterval(refresh, 30000);
    window.addEventListener("focus", refresh);
    return () => {
      db.removeChannel(channel);
      clearInterval(poll);
      window.removeEventListener("focus", refresh);
    };
  }, [userId, online]);
  async function save(change: (d: Data) => void) {
    if (lock.current || !row || !userId || current.current !== userId)
      return false;
    const next = structuredClone(row.data);
    change(next);
    if (!online) {
      setError("Offline – bitte nach dem Verbinden erneut versuchen.");
      return false;
    }
    lock.current = true;
    setBusy(true);
    try {
      const { data, error } = await db
        .from("family_board")
        .update({ revision: row.revision + 1, data: next })
        .eq("id", row.id)
        .eq("revision", row.revision)
        .select()
        .maybeSingle();
      if (userId !== current.current) return false;
      if (!data) {
        setError(
          error
            ? "Speichern fehlgeschlagen. Verbindung prüfen."
            : "Liste wurde inzwischen geändert. Bitte erneut versuchen.",
        );
        await refresh();
        return false;
      }
      setRow((old) => (old && old.revision > data.revision ? old : data));
      return true;
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return {
    data: row?.data ?? initial(),
    row,
    userId,
    busy,
    error,
    setError,
    online,
    save,

    refresh,
  };
}
