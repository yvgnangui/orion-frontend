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
    throw new Error(body.message || `Erreur ${res.status}`);
  }
  if (res.status === 204) return null;
  return res.json();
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
  createCommande: (data) => request("/commandes", { method: "POST", body: JSON.stringify(data) }),
  validerCommande: (id, dateLivraisonPlanifiee) =>
    request(`/commandes/${id}/valider`, { method: "PATCH", body: JSON.stringify({ dateLivraisonPlanifiee }) }),
  confirmerLivraison: (id) =>
    request(`/commandes/${id}/confirmer-livraison`, { method: "PATCH" }),
  updateCommande: (id, data) =>
    request(`/commandes/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  deleteCommande: (id) =>
    request(`/commandes/${id}`, { method: "DELETE" }),

  saveToken: (token) => localStorage.setItem("orion_token", token),
  clearToken: () => localStorage.removeItem("orion_token"),
  getToken,
};
