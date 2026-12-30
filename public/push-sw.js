// Notifications de Litterae, chargé par le service worker de l'application.
// Le serveur envoie une notification vide ; on va chercher le dernier message à afficher.
const SERVEUR = "https://litterae-serveur.kouakoukouabenan.workers.dev";

/** Texte du rappel personnel rangé par l'appli (src/lib/rappels.ts). */
async function rappel() {
  let r = null;
  try {
    r = await (await (await caches.open("litterae-rappel")).match("/rappel"))?.json();
  } catch {
    // Pas encore de texte rangé.
  }
  // Un texte prévu pour chaque jour (question, défi, série…) ; sinon, texte d'avant : le premier, puis celui de la suite.
  const d = new Date();
  const jour = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  if (r?.parJour?.[jour]) r = r.parJour[jour];
  else if (r?.expire && Date.now() > r.expire && r.ensuite) r = r.ensuite;
  const lien = typeof r?.lien === "string" && r.lien.startsWith("#/") ? r.lien : "#/accueil";
  const type = typeof r?.type === "string" && /^[a-z]+$/.test(r.type) ? r.type : null;
  return { id: "rappel", type, titre: r?.titre || "Litterae", texte: r?.texte || "Ta dissertation avance mieux un peu chaque jour. Reprends où tu en étais.", lien };
}

self.addEventListener("push", event => {
  event.waitUntil((async () => {
    let annonce = null;
    try {
      // L'adresse du téléphone permet de recevoir aussi une notification personnelle (réponse à une question).
      const endpoint = (await self.registration.pushManager.getSubscription())?.endpoint ?? "";
      const r = await fetch(SERVEUR + "/push/dernier" + (endpoint ? `?e=${encodeURIComponent(endpoint)}` : ""), { cache: "no-store" });
      const d = await r.json();
      annonce = d.annonce;
      // Rappel après quelques jours d'absence : le texte a été choisi par l'appli sur ce téléphone.
      if (!annonce && d.rappel) annonce = await rappel();
    } catch {
      // Hors connexion ou serveur injoignable : notification générique.
    }
    // Appli ouverte à l'écran : elle joue son propre petit son et montre le message ; la notification reste muette pour ne pas sonner deux fois.
    const fenetres = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const visibles = fenetres.filter(f => f.visibilityState === "visible" && f.url.startsWith(self.registration.scope));
    visibles.forEach(f => f.postMessage({ type: "litterae-notification", annonce }));
    await self.registration.showNotification(annonce?.titre ?? "Litterae", {
      body: annonce ? annonce.texte : "Un nouveau message t'attend sur l'accueil.",
      // Logo actuel. Le badge (barre d'état Android) doit être blanc sur fond transparent, sinon il devient un carré plein.
      icon: "identite-afrique/icon-192.png",
      badge: "identite-afrique/badge-96.png",
      tag: annonce ? `annonce-${annonce.id}` : "litterae",
      lang: "fr",
      // Appli fermée : son habituel du téléphone, une vibration, et le son même si une notification précédente est remplacée.
      silent: visibles.length > 0,
      renotify: visibles.length === 0,
      vibrate: visibles.length > 0 ? undefined : [200, 100, 200],
      data: { id: annonce?.id ?? null, type: annonce?.type ?? null, lien: annonce?.lien?.startsWith("#/") ? annonce.lien : "#/" }
    });
  })());
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  const { id, type, lien } = event.notification.data ?? {};
  const url = self.registration.scope + (id ? `?annonce=${id}${type ? `&type=${type}` : ""}` : "") + (lien ?? "#/");
  event.waitUntil((async () => {
    const fenetres = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const ouverte = fenetres.find(f => f.url.startsWith(self.registration.scope));
    if (ouverte) {
      await ouverte.focus();
      return ouverte.navigate(url);
    }
    return self.clients.openWindow(url);
  })());
});
