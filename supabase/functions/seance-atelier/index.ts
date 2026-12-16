// Point d'entrée de la fonction : tout est expliqué dans atelier.ts (les tablettes) et tri.ts (le conducteur).
import { traiter } from "./atelier.ts";

Deno.serve((req) => traiter(req, {
  url: Deno.env.get("SUPABASE_URL")!,
  service: Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  cle: Deno.env.get("ANTHROPIC_API_KEY") ?? "",
  anon: Deno.env.get("SUPABASE_ANON_KEY") ?? "",
  cleTri: Deno.env.get("ANTHROPIC_API_KEY_LOIC") || Deno.env.get("ANTHROPIC_API_KEY") || "",
}));
