// Service worker Orion CRM : mise en cache de l'app + file d'attente pour le mode hors-ligne.
// Les commandes créées hors-ligne sont stockées dans IndexedDB puis renvoyées
// automatiquement au serveur dès le retour de connexion, sans action de l'utilisateur
// (Background Sync API — supportée nativement sur Chrome/Edge Android ; sur iOS/Safari,
// la synchronisation se déclenche au premier retour au premier plan de l'app).

const CACHE_NAME = "orion-crm-v1";
const APP_SHELL = ["/", "/manifest.json", "/icons/icon-192.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Stratégie : réseau d'abord, repli sur le cache si hors-ligne (pour les pages/assets).
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});

// Rejoue automatiquement la file des actions en attente (commandes créées hors-ligne)
// dès que la connexion revient — déclenché par le navigateur, sans intervention utilisateur.
self.addEventListener("sync", (event) => {
  if (event.tag === "orion-sync-commandes") {
    event.waitUntil(rejouerFileAttente());
  }
});

async function rejouerFileAttente() {
  const db = await ouvrirIndexedDB();
  const tx = db.transaction("file_attente", "readwrite");
  const store = tx.objectStore("file_attente");
  const actions = await toutRecuperer(store);

  for (const action of actions) {
    try {
      await fetch(action.url, {
        method: action.method,
        headers: action.headers,
        body: action.body,
      });
      store.delete(action.id);
    } catch (e) {
      // Toujours hors-ligne : on réessaiera au prochain événement "sync".
      break;
    }
  }
}

function ouvrirIndexedDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("orion-offline", 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore("file_attente", { keyPath: "id", autoIncrement: true });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function toutRecuperer(store) {
  return new Promise((resolve, reject) => {
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
