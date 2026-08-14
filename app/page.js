"use client";
import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  LayoutDashboard, Users, ShoppingCart, Package, BarChart3,
  Plus, Search, X, Truck, CheckCircle2, Clock, FileWarning,
  Bell, Phone, MapPin, ArrowUpRight, LogOut, Lock, User as UserIcon, AlertCircle, Menu, Edit2, Trash2,
} from "lucide-react";
import { api } from "../lib/api";

const NAVY = "#00367D";
const ORANGE = "#ED772B";

const STATUTS = {
  EN_ATTENTE_VALIDATION: { label: "En attente de validation", bg: "#FDF3E7", text: "#8A5A15", dot: "#E6A23C" },
  VALIDEE_ATTENTE_LIVRAISON: { label: "Validée, en attente de livraison", bg: "#E9EFFA", text: "#1E4E9C", dot: "#3E7BD6" },
  LIVREE: { label: "Livrée", bg: "#EAF6EF", text: "#177A4C", dot: "#2FAE72" },
  FACTUREE: { label: "Facturée", bg: "#EAF0FA", text: NAVY, dot: NAVY },
  ANNULEE: { label: "Annulée", bg: "#FBEAEA", text: "#B23A2E", dot: "#D8432E" },
};

function fmt(n) {
  return new Intl.NumberFormat("fr-FR").format(n || 0) + " F";
}

const CATEGORIES_TAILLE = {
  TRES_GROS: { label: "Très gros", bg: "#EAF0FA", text: "#0B2A5B" },
  GROS: { label: "Gros", bg: "#E9EFFA", text: "#1E4E9C" },
  MOYEN: { label: "Moyen", bg: "#FDF3E7", text: "#8A5A15" },
  PETIT: { label: "Petit", bg: "#FBEFEA", text: "#B4551F" },
  TRES_PETIT: { label: "Très petit", bg: "#FBEAEA", text: "#B23A2E" },
};

// Catégorise un client selon son choix manuel, sinon selon son potentiel mensuel (tonnes).
function categoriserClient(client) {
  if (client?.categorieTaille) return client.categorieTaille;
  const p = client?.potentielMensuelTonnes || 0;
  if (p >= 50) return "TRES_GROS";
  if (p >= 20) return "GROS";
  if (p >= 10) return "MOYEN";
  if (p >= 5) return "PETIT";
  return "TRES_PETIT";
}

function CategorieTailleBadge({ client }) {
  const cat = CATEGORIES_TAILLE[categoriserClient(client)];
  return (
    <span className="inline-flex items-center text-xs font-medium px-2.5 py-1 rounded-full" style={{ background: cat.bg, color: cat.text }}>
      {cat.label}
    </span>
  );
}

function StatutBadge({ statut }) {
  const s = STATUTS[statut] || STATUTS.EN_ATTENTE_VALIDATION;
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full" style={{ background: s.bg, color: s.text }}>
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: s.dot }} />
      {s.label}
    </span>
  );
}

// ---------- Connexion ----------
function LoginScreen({ onLogin }) {
  const [mode, setMode] = useState("connexion");
  const [identifiant, setIdentifiant] = useState("");
  const [code, setCode] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [erreur, setErreur] = useState("");
  const [succes, setSucces] = useState("");
  const [chargement, setChargement] = useState(false);
  const codeRef = useRef(null);

  useEffect(() => {
    if (mode === "connexion" && succes && codeRef.current) codeRef.current.focus();
  }, [mode, succes]);

  async function handleConnexion() {
    if (!identifiant.trim() || !code.trim()) return setErreur("Veuillez renseigner l'identifiant et le code d'accès.");
    setErreur(""); setChargement(true);
    try {
      const res = await api.login(identifiant.trim(), code);
      api.saveToken(res.access_token);
      onLogin(res.user);
    } catch (e) {
      setErreur(e.message || "Identifiant ou code d'accès incorrect.");
    } finally {
      setChargement(false);
    }
  }

  async function handleCreation() {
    if (!identifiant.trim() || !code.trim() || !confirmation.trim()) return setErreur("Merci de remplir tous les champs.");
    if (code !== confirmation) return setErreur("Les deux codes d'accès ne correspondent pas. Réessayez.");
    if (code.length < 4) return setErreur("Le code d'accès doit contenir au moins 4 caractères.");
    setErreur(""); setChargement(true);
    try {
      await api.register(identifiant.trim(), code);
      setSucces("Compte créé avec succès. Vous pouvez vous connecter.");
      setCode(""); setConfirmation(""); setMode("connexion");
    } catch (e) {
      setErreur(e.message || "Impossible de créer le compte.");
    } finally {
      setChargement(false);
    }
  }

  return (
    <div style={{ background: NAVY }} className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="flex justify-center mb-8">
          <div className="bg-white rounded-xl px-5 py-3">
            <img src="/icons/logo.png" alt="Orion International" className="h-9 w-auto" />
          </div>
        </div>
        <div className="bg-white rounded-2xl p-7 shadow-xl">
          <div className="flex bg-gray-50 rounded-lg p-1 text-sm mb-6">
            <button onClick={() => { setMode("connexion"); setErreur(""); }} className="flex-1 py-1.5 rounded-md" style={{ background: mode === "connexion" ? "#fff" : "transparent", color: mode === "connexion" ? "#111827" : "#9CA3AF" }}>Connexion</button>
            <button onClick={() => { setMode("creation"); setErreur(""); setSucces(""); }} className="flex-1 py-1.5 rounded-md" style={{ background: mode === "creation" ? "#fff" : "transparent", color: mode === "creation" ? "#111827" : "#9CA3AF" }}>Créer un compte</button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Identifiant</label>
              <div className="relative">
                <UserIcon size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input value={identifiant} onChange={(e) => setIdentifiant(e.target.value)} className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-lg text-sm" placeholder="Nom d'utilisateur" />
              </div>
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Code d'accès</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input ref={codeRef} type="password" value={code} onChange={(e) => setCode(e.target.value)} className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-lg text-sm" placeholder="••••••••" />
              </div>
            </div>
            {mode === "creation" && (
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Confirmer le code d'accès</label>
                <div className="relative">
                  <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type="password" value={confirmation} onChange={(e) => setConfirmation(e.target.value)} className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-lg text-sm" placeholder="Ressaisissez le même code" />
                </div>
              </div>
            )}
            {succes && <div className="flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 rounded-lg px-3 py-2"><CheckCircle2 size={13} /> {succes}</div>}
            {erreur && <div className="flex items-center gap-1.5 text-xs text-red-600 bg-red-50 rounded-lg px-3 py-2"><AlertCircle size={13} /> {erreur}</div>}
            <button
              type="button"
              disabled={chargement}
              onClick={mode === "connexion" ? handleConnexion : handleCreation}
              style={{ background: mode === "connexion" ? ORANGE : NAVY }}
              className="w-full text-white text-sm font-medium py-2.5 rounded-lg shadow-sm disabled:opacity-60 mt-2"
            >
              {chargement ? "Veuillez patienter..." : mode === "connexion" ? "Se connecter" : "Créer mon compte"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------- Coquille applicative ----------
function Sidebar({ view, setView, role, user, onLogout, mobileOpen, setMobileOpen }) {
  const items = [
    { id: "dashboard", label: "Tableau de bord", icon: LayoutDashboard, roles: ["NIVEAU_1", "NIVEAU_2"] },
    { id: "clients", label: "Clients", icon: Users, roles: ["NIVEAU_1", "NIVEAU_2"] },
    { id: "commandes", label: "Commandes", icon: ShoppingCart, roles: ["NIVEAU_1", "NIVEAU_2"] },
    { id: "produits", label: "Produits", icon: Package, roles: ["NIVEAU_1"] },
    { id: "rapports", label: "Rapports", icon: BarChart3, roles: ["NIVEAU_1"] },
  ];
  return (
    <>
      {mobileOpen && (
        <div className="fixed inset-0 bg-black/40 z-40 md:hidden" onClick={() => setMobileOpen(false)} />
      )}
      <div
        style={{ background: NAVY, width: 240 }}
        className={
          "h-screen flex flex-col shrink-0 fixed md:static top-0 left-0 z-50 transition-transform duration-200 " +
          (mobileOpen ? "translate-x-0" : "-translate-x-full") +
          " md:translate-x-0"
        }
      >
        <div className="flex items-center justify-between px-5 py-6">
          <div className="bg-white rounded-lg px-2.5 py-1.5"><img src="/icons/logo.png" alt="Orion International" className="h-6 w-auto" /></div>
          <button onClick={() => setMobileOpen(false)} className="text-white/60 md:hidden"><X size={20} /></button>
        </div>
        <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
          {items.filter((it) => it.roles.includes(role)).map((it) => {
            const Icon = it.icon; const active = view === it.id;
            return (
              <button
                key={it.id}
                onClick={() => { setView(it.id); setMobileOpen(false); }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm"
                style={{ background: active ? "rgba(255,255,255,0.12)" : "transparent", color: active ? "#fff" : "rgba(255,255,255,0.65)" }}
              >
                <Icon size={18} /><span>{it.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="px-3 pb-5">
          <div className="rounded-lg p-3 flex items-center gap-2.5" style={{ background: "rgba(255,255,255,0.06)" }}>
            <div style={{ background: ORANGE }} className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-medium shrink-0">{role === "NIVEAU_1" ? "AD" : "CO"}</div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-white truncate">{user?.identifiant}</p>
              <p className="text-[11px]" style={{ color: "rgba(255,255,255,0.5)" }}>{role === "NIVEAU_1" ? "Administrateur" : "Commercial"}</p>
            </div>
            <button onClick={onLogout} className="text-white/50 hover:text-white shrink-0"><LogOut size={15} /></button>
          </div>
        </div>
      </div>
    </>
  );
}

function Topbar({ title, onMenuClick }) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 md:px-8 py-4 md:py-5 border-b border-gray-100">
      <div className="flex items-center gap-3 min-w-0">
        <button onClick={onMenuClick} className="text-gray-500 md:hidden shrink-0"><Menu size={22} /></button>
        <h1 className="text-lg md:text-xl font-semibold text-gray-900 truncate">{title}</h1>
      </div>
      <div className="relative hidden sm:block shrink-0">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input placeholder="Rechercher..." className="pl-9 pr-4 py-2 text-sm rounded-lg border border-gray-200 w-40 md:w-56" />
      </div>
    </div>
  );
}

function KpiCard({ label, value, icon: Icon }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5">
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm text-gray-400">{label}</p>
        <div style={{ background: "#F5F6F8" }} className="w-8 h-8 rounded-lg flex items-center justify-center"><Icon size={15} style={{ color: NAVY }} /></div>
      </div>
      <p className="text-2xl font-semibold text-gray-900">{value}</p>
    </div>
  );
}

// ---------- Vues ----------
function Dashboard({ commandes, clients }) {
  const caTotal = commandes.filter((c) => ["LIVREE", "FACTUREE"].includes(c.statut)).reduce((s, c) => s + c.montantTotalTtc, 0);
  const enAttente = commandes.filter((c) => c.statut === "EN_ATTENTE_VALIDATION").length;
  return (
    <div className="p-4 md:p-8 space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiCard label="Chiffre d'affaires" value={fmt(caTotal)} icon={ArrowUpRight} />
        <KpiCard label="Commandes en attente" value={enAttente} icon={Clock} />
        <KpiCard label="Clients enregistrés" value={clients.length} icon={Users} />
      </div>
      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <h3 className="font-medium text-gray-900 mb-4">Commandes récentes</h3>
        {commandes.length === 0 && <p className="text-sm text-gray-400">Aucune commande pour l'instant.</p>}
        <div className="space-y-1">
          {commandes.slice(0, 8).map((c) => (
            <div key={c.id} className="flex items-center justify-between py-2.5 border-b border-gray-50 last:border-0">
              <div><p className="text-sm text-gray-900">{c.client?.nomRaisonSociale}</p></div>
              <div className="flex items-center gap-4"><span className="text-sm text-gray-600">{fmt(c.montantTotalTtc)}</span><StatutBadge statut={c.statut} /></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ClientModal({ onClose, onCreated }) {
  const [type, setType] = useState("PARTICULIER");
  const [form, setForm] = useState({ nomRaisonSociale: "", categorie: "ELEVEUR", localisation: "", telephone: "", email: "", adresse: "", dfe: "", rccm: "", modePaiementDefaut: "ESPECE", potentielMensuelTonnes: "", categorieTaille: "" });
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);

  async function handleSave() {
    if (!form.nomRaisonSociale.trim()) return setErreur("Le nom / raison sociale est requis.");
    setEnvoi(true); setErreur("");
    try {
      await api.createClient({
        ...form,
        type,
        potentielMensuelTonnes: form.potentielMensuelTonnes ? Number(form.potentielMensuelTonnes) : null,
        categorieTaille: form.categorieTaille || null,
      });
      onCreated();
    } catch (e) {
      setErreur(e.message || "Erreur lors de la création du client.");
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-lg p-6 max-h-[90vh] overflow-auto">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-semibold text-gray-900">Nouveau client</h3>
          <button onClick={onClose}><X size={18} /></button>
        </div>
        <div className="space-y-4">
          <div className="flex bg-gray-50 rounded-lg p-1 text-sm">
            {["PARTICULIER", "ENTREPRISE"].map((t) => (
              <button key={t} onClick={() => setType(t)} className="flex-1 py-1.5 rounded-md" style={{ background: type === t ? "#fff" : "transparent" }}>{t === "PARTICULIER" ? "Particulier" : "Entreprise"}</button>
            ))}
          </div>
          <input value={form.nomRaisonSociale} onChange={(e) => setForm({ ...form, nomRaisonSociale: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" placeholder="Nom / Raison sociale" />
          {type === "ENTREPRISE" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input value={form.dfe} onChange={(e) => setForm({ ...form, dfe: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" placeholder="DFE" />
              <input value={form.rccm} onChange={(e) => setForm({ ...form, rccm: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" placeholder="RCCM" />
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select value={form.categorie} onChange={(e) => setForm({ ...form, categorie: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
              <option value="ELEVEUR">Éleveur</option><option value="DISTRIBUTEUR">Distributeur</option>
            </select>
            <input value={form.localisation} onChange={(e) => setForm({ ...form, localisation: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" placeholder="Localisation" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input value={form.telephone} onChange={(e) => setForm({ ...form, telephone: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" placeholder="Téléphone" />
            <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" placeholder="E-mail" />
          </div>
          <input value={form.adresse} onChange={(e) => setForm({ ...form, adresse: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" placeholder="Adresse" />
          <select value={form.modePaiementDefaut} onChange={(e) => setForm({ ...form, modePaiementDefaut: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
            <option value="ESPECE">Espèce</option><option value="VERSEMENT">Versement</option><option value="VIREMENT">Virement</option><option value="CHEQUE">Chèque</option><option value="MOBILE_MONEY_GMA">Mobile Money GMA</option>
          </select>
          <div className="pt-2 border-t border-gray-100">
            <p className="text-xs font-medium text-gray-700 mt-3 mb-3">Potentiel & catégorie</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Potentiel mensuel (tonnes)</label>
                <input type="number" value={form.potentielMensuelTonnes} onChange={(e) => setForm({ ...form, potentielMensuelTonnes: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" placeholder="Ex : 25" />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Catégorie (optionnel)</label>
                <select value={form.categorieTaille} onChange={(e) => setForm({ ...form, categorieTaille: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
                  <option value="">Automatique (selon potentiel)</option>
                  <option value="TRES_GROS">Très gros</option>
                  <option value="GROS">Gros</option>
                  <option value="MOYEN">Moyen</option>
                  <option value="PETIT">Petit</option>
                  <option value="TRES_PETIT">Très petit</option>
                </select>
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-2">Très gros ≥ 50t, Gros ≥ 20t, Moyen 10-19t, Petit 5-9t, Très petit &lt; 5t. Le prix de vente est majoré automatiquement selon la catégorie (Moyen +250F, Petit +500F, Très petit +1000F).</p>
          </div>
          {erreur && <div className="text-xs text-red-600 bg-red-50 rounded-lg px-3 py-2">{erreur}</div>}
        </div>
        <div className="flex justify-end gap-2 mt-6">
          <button onClick={onClose} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600">Annuler</button>
          <button disabled={envoi} onClick={handleSave} style={{ background: NAVY }} className="px-4 py-2 text-sm rounded-lg text-white disabled:opacity-60">{envoi ? "Enregistrement..." : "Enregistrer"}</button>
        </div>
      </div>
    </div>
  );
}

function HistoriqueModal({ client, onClose }) {
  const [detail, setDetail] = useState(null);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    api.getClient(client.id).then(setDetail).finally(() => setChargement(false));
  }, [client.id]);

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-lg p-6 max-h-[90vh] overflow-auto">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold text-gray-900">Historique — {client.nomRaisonSociale}</h3>
          <button onClick={onClose}><X size={18} /></button>
        </div>
        <div className="flex items-center gap-2 mb-4">
          <CategorieTailleBadge client={client} />
          <span className="text-xs text-gray-400">{client.potentielMensuelTonnes ? `${client.potentielMensuelTonnes} t/mois` : "Potentiel non renseigné"}</span>
        </div>
        {chargement && <p className="text-sm text-gray-400">Chargement...</p>}
        {!chargement && (!detail?.commandes || detail.commandes.length === 0) && (
          <p className="text-sm text-gray-400">Aucune commande pour ce client pour l'instant.</p>
        )}
        <div className="space-y-2">
          {detail?.commandes?.map((c) => (
            <div key={c.id} className="border border-gray-100 rounded-lg p-3 flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-900">Commande #{c.id}</p>
                <p className="text-xs text-gray-400">{new Date(c.dateCreation).toLocaleDateString("fr-FR")}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-700">{fmt(c.montantTotalTtc)}</span>
                <StatutBadge statut={c.statut} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Clients({ clients, onRefresh }) {
  const [showModal, setShowModal] = useState(false);
  const [historiqueClient, setHistoriqueClient] = useState(null);
  return (
    <div className="p-4 md:p-8">
      <div className="flex items-center justify-between mb-5">
        <p className="text-sm text-gray-400">{clients.length} clients enregistrés</p>
        <button onClick={() => setShowModal(true)} style={{ background: NAVY }} className="flex items-center gap-1.5 text-white text-sm px-4 py-2 rounded-lg"><Plus size={15} /> Nouveau client</button>
      </div>
      <div className="bg-white rounded-xl border border-gray-100 overflow-x-auto">
        {clients.length === 0 ? (
          <p className="text-sm text-gray-400 p-5">Aucun client pour l'instant.</p>
        ) : (
          <table className="w-full text-sm min-w-[700px]">
            <thead><tr className="border-b border-gray-100 text-left text-gray-400">
              <th className="px-5 py-3 font-medium">Client</th><th className="px-5 py-3 font-medium">Type</th><th className="px-5 py-3 font-medium">Taille</th><th className="px-5 py-3 font-medium">Contact</th><th className="px-5 py-3 font-medium"></th>
            </tr></thead>
            <tbody>
              {clients.map((c) => (
                <tr key={c.id} className="border-b border-gray-50 last:border-0">
                  <td className="px-5 py-3.5"><p className="text-gray-900">{c.nomRaisonSociale}</p><p className="text-xs text-gray-400 flex items-center gap-1"><MapPin size={11} />{c.localisation}</p></td>
                  <td className="px-5 py-3.5"><span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">{c.categorie}</span></td>
                  <td className="px-5 py-3.5"><CategorieTailleBadge client={c} /></td>
                  <td className="px-5 py-3.5 text-gray-500 flex items-center gap-1"><Phone size={12} />{c.telephone}</td>
                  <td className="px-5 py-3.5 text-right">
                    <button onClick={() => setHistoriqueClient(c)} className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600">Historique</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {showModal && <ClientModal onClose={() => setShowModal(false)} onCreated={() => { setShowModal(false); onRefresh(); }} />}
      {historiqueClient && <HistoriqueModal client={historiqueClient} onClose={() => setHistoriqueClient(null)} />}
    </div>
  );
}

function CommandeModal({ clients, produits, onClose, onCreated }) {
  const [clientId, setClientId] = useState(clients[0]?.id || "");
  const [produitId, setProduitId] = useState(produits[0]?.id || "");
  const [quantite, setQuantite] = useState(1);
  const [modePaiement, setModePaiement] = useState("ESPECE");
  const [credit, setCredit] = useState("");
  const [delaiPaiementJours, setDelaiPaiementJours] = useState("");
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);

  const clientSelectionne = clients.find((c) => String(c.id) === String(clientId));

  async function handleSave() {
    if (!clientId || !produitId) return setErreur("Sélectionnez un client et un produit.");
    setEnvoi(true); setErreur("");
    try {
      await api.createCommande({
        clientId: Number(clientId),
        modePaiement,
        credit: credit ? Number(credit) : null,
        delaiPaiementJours: delaiPaiementJours ? Number(delaiPaiementJours) : null,
        lignes: [{ produitId: Number(produitId), quantite: Number(quantite) }],
      });
      onCreated();
    } catch (e) {
      setErreur(e.message || "Erreur lors de la création de la commande.");
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-lg p-6 max-h-[90vh] overflow-auto">
        <div className="flex items-center justify-between mb-5"><h3 className="font-semibold text-gray-900">Nouvelle commande</h3><button onClick={onClose}><X size={18} /></button></div>
        {clients.length === 0 || produits.length === 0 ? (
          <p className="text-sm text-gray-400">Créez d'abord au moins un client et un produit.</p>
        ) : (
          <div className="space-y-4">
            <div>
              <select value={clientId} onChange={(e) => setClientId(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
                {clients.map((c) => <option key={c.id} value={c.id}>{c.nomRaisonSociale}</option>)}
              </select>
              {clientSelectionne && (
                <div className="mt-1.5"><CategorieTailleBadge client={clientSelectionne} /></div>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select value={produitId} onChange={(e) => setProduitId(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
                {produits.map((p) => <option key={p.id} value={p.id}>{p.nom}</option>)}
              </select>
              <input type="number" min="1" value={quantite} onChange={(e) => setQuantite(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
            </div>
            <select value={modePaiement} onChange={(e) => setModePaiement(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
              <option value="ESPECE">Espèce</option><option value="VERSEMENT">Versement</option><option value="VIREMENT">Virement</option><option value="CHEQUE">Chèque</option><option value="MOBILE_MONEY_GMA">Mobile Money GMA</option>
            </select>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Crédit accordé (F CFA)</label>
                <input type="number" min="0" value={credit} onChange={(e) => setCredit(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" placeholder="0" />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Délai de paiement (jours)</label>
                <input type="number" min="0" value={delaiPaiementJours} onChange={(e) => setDelaiPaiementJours(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" placeholder="0" />
              </div>
            </div>
            {erreur && <div className="text-xs text-red-600 bg-red-50 rounded-lg px-3 py-2">{erreur}</div>}
          </div>
        )}
        <div className="flex justify-end gap-2 mt-6">
          <button onClick={onClose} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600">Annuler</button>
          <button disabled={envoi || clients.length === 0} onClick={handleSave} style={{ background: NAVY }} className="px-4 py-2 text-sm rounded-lg text-white disabled:opacity-60">{envoi ? "Envoi..." : "Envoyer pour validation"}</button>
        </div>
      </div>
    </div>
  );
}

function EditCommandeModal({ commande, onClose, onSaved }) {
  const [modePaiement, setModePaiement] = useState(commande.modePaiement);
  const [credit, setCredit] = useState(commande.credit ?? "");
  const [delaiPaiementJours, setDelaiPaiementJours] = useState(commande.delaiPaiementJours ?? "");
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);

  async function handleSave() {
    setEnvoi(true); setErreur("");
    try {
      await api.updateCommande(commande.id, {
        modePaiement,
        credit: credit === "" ? null : Number(credit),
        delaiPaiementJours: delaiPaiementJours === "" ? null : Number(delaiPaiementJours),
      });
      onSaved();
    } catch (e) {
      setErreur(e.message || "Erreur lors de la modification.");
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-5"><h3 className="font-semibold text-gray-900">Modifier la commande #{commande.id}</h3><button onClick={onClose}><X size={18} /></button></div>
        <div className="space-y-4">
          <select value={modePaiement} onChange={(e) => setModePaiement(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
            <option value="ESPECE">Espèce</option><option value="VERSEMENT">Versement</option><option value="VIREMENT">Virement</option><option value="CHEQUE">Chèque</option><option value="MOBILE_MONEY_GMA">Mobile Money GMA</option>
          </select>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Crédit accordé (F CFA)</label>
              <input type="number" min="0" value={credit} onChange={(e) => setCredit(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Délai de paiement (jours)</label>
              <input type="number" min="0" value={delaiPaiementJours} onChange={(e) => setDelaiPaiementJours(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
            </div>
          </div>
          {erreur && <div className="text-xs text-red-600 bg-red-50 rounded-lg px-3 py-2">{erreur}</div>}
        </div>
        <div className="flex justify-end gap-2 mt-6">
          <button onClick={onClose} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600">Annuler</button>
          <button disabled={envoi} onClick={handleSave} style={{ background: NAVY }} className="px-4 py-2 text-sm rounded-lg text-white disabled:opacity-60">{envoi ? "Enregistrement..." : "Enregistrer"}</button>
        </div>
      </div>
    </div>
  );
}

function Commandes({ commandes, clients, produits, role, onRefresh }) {
  const [showModal, setShowModal] = useState(false);
  const [commandeAModifier, setCommandeAModifier] = useState(null);
  const actionLabel = { EN_ATTENTE_VALIDATION: "Valider", VALIDEE_ATTENTE_LIVRAISON: "Confirmer livraison" };

  async function agir(c) {
    try {
      if (c.statut === "EN_ATTENTE_VALIDATION") await api.validerCommande(c.id, new Date().toISOString());
      else if (c.statut === "VALIDEE_ATTENTE_LIVRAISON") await api.confirmerLivraison(c.id);
      onRefresh();
    } catch (e) {
      alert(e.message);
    }
  }

  async function supprimer(c) {
    if (!confirm(`Supprimer la commande #${c.id} ? Cette action est définitive.`)) return;
    try {
      await api.deleteCommande(c.id);
      onRefresh();
    } catch (e) {
      alert(e.message);
    }
  }

  return (
    <div className="p-4 md:p-8">
      <div className="flex items-center justify-between mb-5">
        <p className="text-sm text-gray-400">{commandes.length} commandes</p>
        <button onClick={() => setShowModal(true)} style={{ background: NAVY }} className="flex items-center gap-1.5 text-white text-sm px-4 py-2 rounded-lg"><Plus size={15} /> Nouvelle commande</button>
      </div>
      <div className="space-y-3">
        {commandes.length === 0 && <p className="text-sm text-gray-400">Aucune commande pour l'instant.</p>}
        {commandes.map((c) => (
          <div key={c.id} className="bg-white rounded-xl border border-gray-100 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-4">
              <div style={{ background: "#F5F6F8" }} className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"><ShoppingCart size={16} style={{ color: NAVY }} /></div>
              <div>
                <p className="text-sm text-gray-900">#{c.id} · {c.client?.nomRaisonSociale}</p>
                {(c.credit || c.delaiPaiementJours) && (
                  <p className="text-xs text-gray-400">
                    {c.credit ? `Crédit : ${fmt(c.credit)}` : ""}{c.credit && c.delaiPaiementJours ? " · " : ""}{c.delaiPaiementJours ? `Délai : ${c.delaiPaiementJours} j` : ""}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-sm text-gray-700">{fmt(c.montantTotalTtc)}</span>
              <StatutBadge statut={c.statut} />
              {role === "NIVEAU_1" && actionLabel[c.statut] && (
                <button onClick={() => agir(c)} style={{ background: NAVY }} className="flex items-center gap-1.5 text-xs font-medium text-white px-3 py-1.5 rounded-lg">
                  {c.statut === "VALIDEE_ATTENTE_LIVRAISON" ? <Truck size={13} /> : <CheckCircle2 size={13} />}{actionLabel[c.statut]}
                </button>
              )}
              {role === "NIVEAU_1" && (
                <>
                  <button onClick={() => setCommandeAModifier(c)} title="Modifier" className="text-gray-400 hover:text-gray-700 p-1.5"><Edit2 size={15} /></button>
                  <button onClick={() => supprimer(c)} title="Supprimer" className="text-gray-400 hover:text-red-600 p-1.5"><Trash2 size={15} /></button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
      {showModal && <CommandeModal clients={clients} produits={produits} onClose={() => setShowModal(false)} onCreated={() => { setShowModal(false); onRefresh(); }} />}
      {commandeAModifier && (
        <EditCommandeModal
          commande={commandeAModifier}
          onClose={() => setCommandeAModifier(null)}
          onSaved={() => { setCommandeAModifier(null); onRefresh(); }}
        />
      )}
    </div>
  );
}

function Produits({ produits, onRefresh }) {
  const [form, setForm] = useState({ nom: "", prixUnitaire: "", unite: "sac", tauxTva: 9 });
  const [showForm, setShowForm] = useState(false);

  async function handleSave() {
    if (!form.nom.trim() || !form.prixUnitaire) return;
    await api.createProduit({ ...form, prixUnitaire: Number(form.prixUnitaire), tauxTva: Number(form.tauxTva) });
    setForm({ nom: "", prixUnitaire: "", unite: "sac", tauxTva: 9 });
    setShowForm(false);
    onRefresh();
  }

  return (
    <div className="p-4 md:p-8">
      <div className="flex items-center justify-between mb-5">
        <p className="text-sm text-gray-400">{produits.length} produits au catalogue</p>
        <button onClick={() => setShowForm(!showForm)} style={{ background: NAVY }} className="flex items-center gap-1.5 text-white text-sm px-4 py-2 rounded-lg"><Plus size={15} /> Nouveau produit</button>
      </div>
      {showForm && (
        <div className="bg-white rounded-xl border border-gray-100 p-5 mb-5 grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} className="border border-gray-200 rounded-lg px-3 py-2 text-sm col-span-2" placeholder="Nom du produit" />
          <input type="number" value={form.prixUnitaire} onChange={(e) => setForm({ ...form, prixUnitaire: e.target.value })} className="border border-gray-200 rounded-lg px-3 py-2 text-sm" placeholder="Prix HT" />
          <button onClick={handleSave} style={{ background: NAVY }} className="text-white text-sm rounded-lg">Ajouter</button>
        </div>
      )}
      <div className="bg-white rounded-xl border border-gray-100 overflow-x-auto">
        {produits.length === 0 ? <p className="text-sm text-gray-400 p-5">Aucun produit pour l'instant.</p> : (
          <table className="w-full text-sm min-w-[600px]">
            <thead><tr className="border-b border-gray-100 text-left text-gray-400"><th className="px-5 py-3 font-medium">Produit</th><th className="px-5 py-3 font-medium">Prix HT</th><th className="px-5 py-3 font-medium">TVA</th></tr></thead>
            <tbody>{produits.map((p) => (<tr key={p.id} className="border-b border-gray-50 last:border-0"><td className="px-5 py-3.5 text-gray-900">{p.nom}</td><td className="px-5 py-3.5 text-gray-600">{fmt(p.prixUnitaire)}</td><td className="px-5 py-3.5 text-gray-600">{p.tauxTva}%</td></tr>))}</tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function Rapports({ commandes }) {
  const totalTTC = commandes.filter((c) => ["LIVREE", "FACTUREE"].includes(c.statut)).reduce((s, c) => s + c.montantTotalTtc, 0);
  const tva = commandes.reduce((s, c) => s + (c.montantTva || 0), 0);
  const beneficeNetBrut = Math.round(totalTTC * 0.35);
  const provision = Math.round(beneficeNetBrut * 0.25);
  const resultatNet = beneficeNetBrut - provision;
  const lignes = [
    { label: "Chiffre d'affaires TTC", val: totalTTC },
    { label: "TVA collectée", val: tva },
    { label: "Bénéfice net brut estimé", val: beneficeNetBrut },
    { label: "Provision impôts (25%)", val: -provision },
    { label: "Résultat net final", val: resultatNet, strong: true },
  ];
  return (
    <div className="p-4 md:p-8">
      <div className="bg-white rounded-xl border border-gray-100 p-5 max-w-xl">
        <h3 className="font-medium text-gray-900 mb-4">Bilan</h3>
        {lignes.map((l) => (
          <div key={l.label} className={"flex items-center justify-between py-2.5 " + (l.strong ? "" : "border-b border-gray-50")}>
            <span className={l.strong ? "text-sm font-medium text-gray-900" : "text-sm text-gray-500"}>{l.label}</span>
            <span className={l.strong ? "text-base font-semibold" : "text-sm text-gray-700"} style={l.strong ? { color: NAVY } : {}}>{fmt(l.val)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------- Racine ----------
export default function OrionApp() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [view, setView] = useState("dashboard");
  const [clients, setClients] = useState([]);
  const [produits, setProduits] = useState([]);
  const [commandes, setCommandes] = useState([]);
  const [mobileOpen, setMobileOpen] = useState(false);

  const role = user?.niveau || "NIVEAU_2";

  async function chargerDonnees() {
    try {
      const [c, p, cmd] = await Promise.all([api.getClients(), api.getProduits(), api.getCommandes()]);
      setClients(c); setProduits(p); setCommandes(cmd);
    } catch (e) {
      // Session expirée ou serveur indisponible
      api.clearToken();
      setUser(null);
    }
  }

  useEffect(() => {
    const token = api.getToken();
    if (token) {
      api.me().then((me) => setUser({ identifiant: me.identifiant, niveau: me.niveau })).catch(() => api.clearToken()).finally(() => setChecking(false));
    } else {
      setChecking(false);
    }
    if (navigator.serviceWorker) {
      navigator.serviceWorker.register("/service-worker.js").catch(() => {});
    }
  }, []);

  useEffect(() => {
    if (user) chargerDonnees();
  }, [user]);

  const effectiveView = useMemo(() => {
    if (role === "NIVEAU_2" && (view === "produits" || view === "rapports")) return "dashboard";
    return view;
  }, [role, view]);

  const titles = { dashboard: "Tableau de bord", clients: "Clients", commandes: "Commandes", produits: "Produits", rapports: "Rapports & état financier" };

  if (checking) return <div style={{ background: NAVY }} className="min-h-screen" />;
  if (!user) return <LoginScreen onLogin={setUser} />;

  return (
    <div className="flex h-screen bg-gray-50" style={{ fontFamily: "Inter, sans-serif" }}>
      <Sidebar view={effectiveView} setView={setView} role={role} user={user} onLogout={() => { api.clearToken(); setUser(null); }} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <div className="flex-1 flex flex-col overflow-auto min-w-0">
        <Topbar title={titles[effectiveView]} onMenuClick={() => setMobileOpen(true)} />
        {effectiveView === "dashboard" && <Dashboard commandes={commandes} clients={clients} />}
        {effectiveView === "clients" && <Clients clients={clients} onRefresh={chargerDonnees} />}
        {effectiveView === "commandes" && <Commandes commandes={commandes} clients={clients} produits={produits} role={role} onRefresh={chargerDonnees} />}
        {effectiveView === "produits" && <Produits produits={produits} onRefresh={chargerDonnees} />}
        {effectiveView === "rapports" && <Rapports commandes={commandes} />}
      </div>
    </div>
  );
}
