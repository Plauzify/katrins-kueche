import { createClient } from "@supabase/supabase-js";
export const db = createClient(
  "https://zjvnufefrdegbjxlfoij.supabase.co",
  "sb_publishable_4d9qaoKkQ8XvjDK3A7Yt6Q__DEcZTtp",
  { auth: { detectSessionInUrl: false, storageKey: "katrins-kueche-auth" } },
);
