// Banc d'essai de atelier.ts, sur un faux réseau (aucun appel réel, aucune dépense).
//   deno test --allow-env --allow-read supabase/functions/seance-atelier/
import { assert, assertEquals } from "jsr:@std/assert@1";
import { contenu, cout, facture, lusAuPlus, MODELES, systemeDe, TACHES, FIN, traiter } from "./atelier.ts";

const AVANT = FIN - 3600e3; // une heure avant la fermeture programmée
const ENV = { url: "https://projet.test", service: "cle-service", cle: "sk-essai" };
const P = "11111111-2222-4333-8444-555555555555";
const BASE = { salle: "ESSAI", participant: P, tache: "quiz", modele: "opus", texte: "Le corbeau et le renard." };

type Reglages = { refus?: string; jetons?: number; lus?: number; panne?: "compte" | "flux" | "milieu"; stop?: string; lent?: boolean };
function faux(r: Reglages = {}) {
  const appels: { chemin: string; corps: any; entetes: Headers }[] = [];
  const aller = async (entree: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(entree instanceof Request ? entree.url : String(entree));
    const corps = init?.body ? JSON.parse(String(init.body)) : null;
    appels.push({ chemin: url.pathname, corps, entetes: new Headers(init?.headers) });
    const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json" } });
    if (url.pathname.endsWith("seance_atelier_reserver")) return json(r.refus ? { refus: r.refus } : { id: P, reste: 2, ...(r.jetons != null ? { jetons: r.jetons } : {}) });
    if (url.pathname.endsWith("seance_atelier_solder")) return new Response(null, { status: 204 });
    if (url.pathname === "/v1/messages/count_tokens") {
      if (r.panne === "compte") return json({ type: "error", error: { type: "invalid_request_error", message: "illisible" } }, 400);
      return json({ input_tokens: r.lus ?? 500 });
    }
    if (url.pathname === "/v1/messages") {
      if (r.panne === "flux") return json({ type: "error", error: { type: "invalid_request_error", message: "non" } }, 400);
      const ev = (type: string, o: object) => `event: ${type}\ndata: ${JSON.stringify({ type, ...o })}\n\n`;
      const debut = ev("message_start", { message: { id: "m", type: "message", role: "assistant", model: "claude-opus-5-5", content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 500, output_tokens: 1 } } }) +
        ev("content_block_start", { index: 0, content_block: { type: "text", text: "" } }) +
        ev("content_block_delta", { index: 0, delta: { type: "text_delta", text: "Bonjour " } });
      const fin = ev("content_block_delta", { index: 0, delta: { type: "text_delta", text: "à tous." } }) + ev("content_block_stop", { index: 0 }) +
        ev("message_delta", { delta: { stop_reason: r.stop ?? "end_turn", stop_sequence: null }, usage: { output_tokens: 1000 } }) + ev("message_stop", {});
      const enc = new TextEncoder();
      return new Response(new ReadableStream({
        async start(c) {
          c.enqueue(enc.encode(debut));
          if (r.panne === "milieu") { await new Promise((ok) => setTimeout(ok, 20)); c.error(new Error("coupure")); return; }
          if (r.lent) return; // ne finit jamais : la tablette s'en ira
          c.enqueue(enc.encode(fin)); c.close();
        },
      }), { headers: { "content-type": "text/event-stream" } });
    }
    return json({}, 404);
  };
  return { appels, aller: aller as typeof fetch };
}
const demande = (corps: unknown, extra: RequestInit = {}) =>
  new Request("https://f.test/seance-atelier", { method: "POST", body: typeof corps === "string" ? corps : JSON.stringify(corps), headers: { Origin: "https://mvanhoorde.github.io" }, ...extra });
const lignes = async (r: Response) => (await r.text()).trim().split("\n").map((l) => JSON.parse(l));
const solde = (a: ReturnType<typeof faux>["appels"]) => a.filter((x) => x.chemin.endsWith("solder")).map((x) => x.corps);

Deno.test("le coût se compte en millionièmes de dollar", () => {
  assertEquals(cout(MODELES.opus, 500, 1000), 22000); // 0,022 $
  assertEquals(cout(MODELES.haiku, 1000, 1000), 600);
});

Deno.test("une demande complète : texte au fil de l'eau, coût réel, solde", async () => {
  const f = faux();
  const l = await lignes(await traiter(demande(BASE), ENV, { maintenant: AVANT, fetch: f.aller }));
  assertEquals(l.filter((x) => x.t).map((x) => x.t).join(""), "Bonjour à tous.");
  const fin = l.at(-1).fin;
  assertEquals(fin, { cout: 0.022, lus: 500, ecrits: 1000, coupe: false });
  assertEquals(solde(f.appels), [{ p_id: P, p_etat: "fini", p_cout: 22000, p_lus: 500, p_ecrits: 1000 }]);
  const m = f.appels.find((x) => x.chemin === "/v1/messages")!;
  assertEquals(m.corps.model, "claude-opus-5-5");
  assertEquals(m.corps.output_config, { effort: "low" });
  assertEquals(m.corps.fallbacks, "default");
  // Le SDK choisit l'en-tête ; l'important est que la clé parte, et une seule fois.
  assertEquals(
    [m.entetes.get("x-api-key"), m.entetes.get("authorization")].filter((v) => v?.includes("sk-essai")).length,
    1,
  );
  // la base ne reçoit ni le document ni la réponse
  const base = JSON.stringify(f.appels.filter((x) => x.chemin.startsWith("/rest/")).map((x) => x.corps));
  assert(!/corbeau|Bonjour/i.test(base));
});

Deno.test("Haiku : pas de modèle de secours (il n'en a pas côté serveur)", async () => {
  const f = faux();
  await lignes(await traiter(demande({ ...BASE, modele: "haiku" }), ENV, { maintenant: AVANT, fetch: f.aller }));
  assertEquals(f.appels.find((x) => x.chemin === "/v1/messages")!.corps.fallbacks, undefined);
});

Deno.test("un refus de la base n'appelle jamais Claude", async () => {
  for (const [refus, statut] of [["BUDGET", 403], ["FERME", 403], ["ETAPE", 403], ["ESSAIS", 403], ["JETONS", 403], ["FILE", 429]] as const) {
    const f = faux({ refus });
    const r = await traiter(demande(BASE), ENV, { maintenant: AVANT, fetch: f.aller });
    assertEquals(r.status, statut);
    assertEquals(await r.json(), { refus });
    assertEquals(f.appels.length, 1);
  }
});

Deno.test("document trop long ou illisible : rien n'est compté", async () => {
  for (const [r, erreur] of [[{ lus: 50000 }, "TROP_LONG"], [{ panne: "compte" as const }, "ILLISIBLE"]] as const) {
    const f = faux(r);
    const rep = await traiter(demande(BASE), ENV, { maintenant: AVANT, fetch: f.aller });
    assertEquals((await rep.json()).erreur, erreur);
    assertEquals(solde(f.appels)[0].p_etat, "annule");
    assert(!f.appels.some((x) => x.chemin === "/v1/messages"));
  }
});

Deno.test("panne avant tout texte : annulée ; coupure au milieu : comptée", async () => {
  const a = faux({ panne: "flux" });
  const la = await lignes(await traiter(demande(BASE), ENV, { maintenant: AVANT, fetch: a.aller }));
  assertEquals(la.at(-1), { erreur: "CLAUDE" });
  assertEquals(solde(a.appels)[0].p_etat, "annule");
  const b = faux({ panne: "milieu" });
  const lb = await lignes(await traiter(demande(BASE), ENV, { maintenant: AVANT, fetch: b.aller }));
  assertEquals(lb.at(-1).erreur, "COUPURE");
  assertEquals(solde(b.appels), [{ p_id: P, p_etat: "fini", p_cout: 72000, p_lus: 500, p_ecrits: null }]); // 500 lus, 3 500 écrits au plus
});

Deno.test("la réservation est le coût maximal : aucune réponse possible ne coûte plus", async () => {
  const cas = [
    { texte: "é".repeat(15000) }, // deux octets par lettre
    { texte: "Le corbeau et le renard." },
    { texte: undefined, fichier: { type: "image/jpeg", donnees: "AAAA" } },
    { texte: undefined, fichier: { type: "application/pdf", donnees: "AAAA" } },
    { texte: undefined, tache: "idee-jeu", demande: "Un jeu pour réviser les angles." },
  ];
  for (const modele of Object.keys(MODELES)) {
    for (const x of cas) {
      const corps = { ...BASE, ...x, modele };
      const c = contenu(corps);
      assert("blocs" in c);
      const t = TACHES[corps.tache], au = lusAuPlus(systemeDe(t), c.blocs), f = faux({ lus: au });
      await lignes(await traiter(demande(corps), ENV, { maintenant: AVANT, fetch: f.aller }));
      const envoye = f.appels.find((a) => a.chemin === "/v1/messages")!.corps;
      // le document le plus lourd admis, et la réponse la plus longue demandée : la somme mise de côté
      assertEquals(f.appels[0].corps.p_cout, cout(MODELES[modele], au, envoye.max_tokens));
      // un document plus lourd que la réservation n'est jamais envoyé
      const g = faux({ lus: au + 1 });
      assertEquals((await (await traiter(demande(corps), ENV, { maintenant: AVANT, fetch: g.aller })).json()).erreur, "TROP_LONG");
      assert(!g.appels.some((a) => a.chemin === "/v1/messages"));
    }
  }
  // le pire cas de tous : un PDF, un jeu, Fable
  const pdf = contenu({ ...BASE, texte: undefined, tache: "jeu", fichier: { type: "application/pdf", donnees: "AAAA" } });
  assert("blocs" in pdf);
  assertEquals(cout(MODELES.fable, lusAuPlus(systemeDe(TACHES.jeu), pdf.blocs), TACHES.jeu.max), 488000);
});

Deno.test("un modèle de secours a répondu : les deux passages sont comptés", () => {
  assertEquals(facture(MODELES.opus, { input_tokens: 500, output_tokens: 1000 }), { lus: 500, ecrits: 1000, cout: 22000 });
  assertEquals(
    facture(MODELES.opus, { input_tokens: 500, output_tokens: 1000, iterations: [
      { type: "message", input_tokens: 500, output_tokens: 200 },
      { type: "fallback_message", input_tokens: 500, output_tokens: 1000 },
    ] }),
    { lus: 1000, ecrits: 1200, cout: 6000 + 27500 },
  );
});

Deno.test("la tablette s'en va : la demande est soldée", async () => {
  const f = faux({ lent: true });
  const r = await traiter(demande(BASE), ENV, { maintenant: AVANT, fetch: f.aller });
  const lecteur = r.body!.getReader();
  await lecteur.read(); await lecteur.read();
  await lecteur.cancel();
  assertEquals(solde(f.appels).length, 1);
  assertEquals([solde(f.appels)[0].p_etat, solde(f.appels)[0].p_cout], ["fini", 72000]); // au plus cher
});

Deno.test("réponse coupée au maximum : c'est dit", async () => {
  const f = faux({ stop: "max_tokens" });
  const l = await lignes(await traiter(demande(BASE), ENV, { maintenant: AVANT, fetch: f.aller }));
  assertEquals(l.at(-1).fin.coupe, true);
});

Deno.test("les formes refusées, sans réserver", async () => {
  const cas: [unknown, string][] = [
    ["pas du json", "FORMAT"], [{ ...BASE, participant: "moi" }, "FORMAT"], [{ ...BASE, modele: "gpt" }, "CHOIX"], [{ ...BASE, tache: "pirater" }, "CHOIX"],
    [{ ...BASE, texte: "" }, "VIDE"], [{ ...BASE, texte: "a".repeat(15001) }, "TROP_LONG"], [{ ...BASE, tache: "libre" }, "DEMANDE"],
    [{ ...BASE, fichier: { type: "text/html", donnees: "PGI+" } }, "FICHIER"], [{ ...BASE, fichier: { type: "image/png", donnees: "<script>" } }, "FICHIER"],
  ];
  for (const [corps, erreur] of cas) {
    const f = faux();
    const r = await traiter(demande(corps), ENV, { maintenant: AVANT, fetch: f.aller });
    assertEquals((await r.json()).erreur, erreur);
    assertEquals(f.appels.length, 0);
  }
});

Deno.test("un PDF et une photo partent au bon format, le document avant la consigne", () => {
  for (const [type, attendu] of [["application/pdf", "document"], ["image/jpeg", "image"]]) {
    const c = contenu({ ...BASE, fichier: { type, donnees: "AAAA" } });
    assert("blocs" in c);
    assertEquals((c.blocs[0] as { type: string }).type, attendu);
    assertEquals(c.blocs.length, 2);
  }
});

Deno.test("sans clé : « pas prêt », et la clé n'est jamais dite", async () => {
  const r = await traiter(new Request("https://f.test/", { method: "GET" }), ENV);
  assertEquals(await r.text(), '{"pret":true}');
  const sans = { ...ENV, cle: "" };
  assertEquals(await (await traiter(new Request("https://f.test/"), sans)).json(), { pret: false });
  assertEquals((await traiter(demande(BASE), sans)).status, 503);
});

Deno.test("une autre origine n'est pas autorisée à lire", async () => {
  const r = await traiter(new Request("https://f.test/", { headers: { Origin: "https://ailleurs.example" } }), ENV);
  assertEquals(r.headers.get("Access-Control-Allow-Origin"), "https://mvanhoorde.github.io");
});

Deno.test("une idée seule : pas de document, la demande suffit", async () => {
  const f = faux();
  const idee = "Un jeu pour réviser les angles en cinquième.";
  const l = await lignes(await traiter(demande({ salle: "ESSAI", participant: P, tache: "idee", modele: "opus", demande: idee }), ENV, { maintenant: AVANT, fetch: f.aller }));
  assert(l.at(-1).fin);
  const m = f.appels.find((x) => x.chemin === "/v1/messages")!.corps;
  assertEquals(m.messages[0].content.length, 1);
  assert(m.messages[0].content[0].text.includes(idee));
  assert(!/le document/i.test(m.system));
  // l'idée ne va jamais en base
  assert(!/angles/.test(JSON.stringify(f.appels.filter((x) => x.chemin.startsWith("/rest/")).map((x) => x.corps))));
  assertEquals(contenu({ tache: "idee", modele: "opus", demande: "court" }), { erreur: "IDEE" });
  assert(/document/.test(systemeDe(TACHES.quiz)) && /<!DOCTYPE html>/.test(systemeDe(TACHES["idee-jeu"])));
});

Deno.test("les tokens probables partent à la réservation", async () => {
  const f = faux();
  await lignes(await traiter(demande(BASE), ENV, { maintenant: AVANT, fetch: f.aller }));
  assertEquals(f.appels[0].corps.p_jetons, 3000 + 3500 / 2);
});

Deno.test("la part de tokens borne la réponse, et ce qu'il reste est dit", async () => {
  const f = faux({ jetons: 3000 });
  const l = await lignes(await traiter(demande(BASE), ENV, { maintenant: AVANT, fetch: f.aller }));
  assertEquals(f.appels.find((x) => x.chemin === "/v1/messages")!.corps.max_tokens, 2500); // 3000 − 500 lus
  assertEquals(l.at(-1).fin.jetons, 1500); // 3000 − 500 lus − 1000 écrits
  const large = faux({ jetons: 25000 });
  await lignes(await traiter(demande(BASE), ENV, { maintenant: AVANT, fetch: large.aller }));
  assertEquals(large.appels.find((x) => x.chemin === "/v1/messages")!.corps.max_tokens, 3500);
});

Deno.test("un document trop lourd pour ce qu'il reste : annulé, sans appeler Claude", async () => {
  const f = faux({ jetons: 10000, lus: 9000 });
  const r = await traiter(demande({ ...BASE, texte: undefined, fichier: { type: "application/pdf", donnees: "AAAA" } }), ENV, { maintenant: AVANT, fetch: f.aller });
  assertEquals([r.status, await r.json()], [403, { refus: "JETONS_DOC" }]);
  assertEquals(solde(f.appels)[0].p_etat, "annule");
  assert(!f.appels.some((x) => x.chemin === "/v1/messages"));
});

Deno.test("la page et la fonction parlent des mêmes tâches, des mêmes modèles et des mêmes prix", async () => {
  const brut = await Deno.readTextFile(new URL("../../../formation/seance/contenus/atelier.js", import.meta.url));
  const fenetre: any = {};
  new Function("window", brut)(fenetre);
  const A = fenetre.SEANCE_ATELIER;
  const ids = (l: { id: string }[]) => l.map((x) => x.id).sort();
  assertEquals([...ids(A.taches), ...ids(A.rendus)].sort(), Object.keys(TACHES).sort());
  assertEquals(ids(A.modeles), Object.keys(MODELES).sort());
  for (const m of A.modeles) assertEquals([m.lu, m.ecrit], [MODELES[m.id].lu, MODELES[m.id].ecrit]);
});

Deno.test("après les deux séances, l'atelier est fermé : rien ne part, même salle ouverte", async () => {
  const f = faux();
  const r = await traiter(demande(BASE), ENV, { maintenant: FIN, fetch: f.aller });
  assertEquals([r.status, (await r.json()).refus, f.appels.length], [403, "FERME", 0]);
  const g = await traiter(new Request("https://x.test", { method: "GET" }), ENV, { maintenant: FIN });
  assertEquals(await g.json(), { pret: false });
});
