const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://api.orionci.net";

function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("orion_token");
}

async function request(path, options = {}) {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const err = new Error(body.message || `Erreur ${res.status}`);
    err.status = res.status;
    throw err;
  }
  if (res.status === 204) return null;
  return res.json();
}

export function fichierEnDataUrl(fichier) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(fichier);
  });
}

export const api = {
  login: (identifiant, code) =>
    request("/auth/login", { method: "POST", body: JSON.stringify({ identifiant, code }) }),
  register: (identifiant, code) =>
    request("/auth/register", { method: "POST", body: JSON.stringify({ identifiant, code }) }),
  me: () => request("/auth/me"),

  getClients: () => request("/clients"),
  getClient: (id) => request(`/clients/${id}`),
  createClient: (data) => request("/clients", { method: "POST", body: JSON.stringify(data) }),

  getProduits: () => request("/produits"),
  createProduit: (data) => request("/produits", { method: "POST", body: JSON.stringify(data) }),

  getCommandes: () => request("/commandes"),
  getCommande: (id) => request(`/commandes/${id}`),
  createCommande: (data) => request("/commandes", { method: "POST", body: JSON.stringify(data) }),
  validerBon: (id) => request(`/commandes/${id}/valider`, { method: "PATCH" }),
  updateCommande: (id, data) =>
    request(`/commandes/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  deleteCommande: (id) =>
    request(`/commandes/${id}`, { method: "DELETE" }),

  creerRetrait: (data) => request("/commandes/retraits", { method: "POST", body: JSON.stringify(data) }),
  validerRetrait: (id) => request(`/commandes/retraits/${id}/valider`, { method: "PATCH" }),
  confirmerLivraisonRetrait: (id) => request(`/commandes/retraits/${id}/confirmer-livraison`, { method: "PATCH" }),
  facturerRetrait: (id) => request(`/commandes/retraits/${id}/facturer`, { method: "PATCH" }),
  enregistrerPaiementRetrait: (id, montantPaye) =>
    request(`/commandes/retraits/${id}/paiement`, { method: "PATCH", body: JSON.stringify({ montantPaye }) }),

  getDepenses: () => request("/depenses"),
  createDepense: (data) => request("/depenses", { method: "POST", body: JSON.stringify(data) }),
  deleteDepense: (id) => request(`/depenses/${id}`, { method: "DELETE" }),

  getObjectifMoisCourant: () => request("/objectifs/mois-courant"),
  definirObjectifMoisCourant: (quantiteTonnes) =>
    request("/objectifs/mois-courant", { method: "PUT", body: JSON.stringify({ quantiteTonnes }) }),

  saveToken: (token) => localStorage.setItem("orion_token", token),
  clearToken: () => localStorage.removeItem("orion_token"),
  getToken,
};
