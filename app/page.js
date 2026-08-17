"use client";
import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  LayoutDashboard, Users, ShoppingCart, Package, BarChart3,
  Plus, Search, X, Truck, CheckCircle2, Clock, FileWarning,
  Bell, Phone, MapPin, ArrowUpRight, LogOut, Lock, User as UserIcon, AlertCircle, Menu, Edit2, Trash2,
  Camera, Upload, Wallet, Target, TrendingUp, Receipt,
} from "lucide-react";
import { api, fichierEnDataUrl } from "../lib/api";

const NAVY = "#00367D";
const ORANGE = "#ED772B";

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

const STATUTS_BON = {
  EN_ATTENTE_VALIDATION: { label: "En attente de validation", bg: "#FDF3E7", text: "#8A5A15", dot: "#E6A23C" },
  VALIDE: { label: "Validé", bg: "#E9EFFA", text: "#1E4E9C", dot: "#3E7BD6" },
  EN_COURS: { label: "En cours de retrait", bg: "#EAF0FA", text: NAVY, dot: NAVY },
  TERMINE: { label: "Soldé", bg: "#EAF6EF", text: "#177A4C", dot: "#2FAE72" },
  ANNULE: { label: "Annulé", bg: "#FBEAEA", text: "#B23A2E", dot: "#D8432E" },
};

const STATUTS_RETRAIT = {
  EN_ATTENTE_VALIDATION: { label: "En attente de validation", bg: "#FDF3E7", text: "#8A5A15", dot: "#E6A23C" },
  VALIDE: { label: "Validé", bg: "#E9EFFA", text: "#1E4E9C", dot: "#3E7BD6" },
  LIVRE: { label: "Livré", bg: "#EAF0FA", text: NAVY, dot: NAVY },
  FACTURE: { label: "Facturé", bg: "#EAF6EF", text: "#177A4C", dot: "#2FAE72" },
  ANNULE: { label: "Annulé", bg: "#FBEAEA", text: "#B23A2E", dot: "#D8432E" },
};

function StatutBonBadge({ statut }) {
  const s = STATUTS_BON[statut] || STATUTS_BON.EN_ATTENTE_VALIDATION;
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full" style={{ background: s.bg, color: s.text }}>
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: s.dot }} />
      {s.label}
    </span>
  );
}

function StatutRetraitBadge({ statut }) {
  const s = STATUTS_RETRAIT[statut] || STATUTS_RETRAIT.EN_ATTENTE_VALIDATION;
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2 py-0.5 rounded-full" style={{ background: s.bg, color: s.text }}>
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: s.dot }} />
      {s.label}
    </span>
  );
}

function PaiementBadge({ retrait }) {
  const paye = retrait.montantPaye || 0;
  const total = retrait.montantTotalTtc || 0;
  if (paye >= total && total > 0) return <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">Payée</span>;
  if (paye > 0) return <span className="text-xs px-2 py-0.5 rounded-full bg-orange-50" style={{ color: ORANGE }}>Partiellement payée</span>;
  return <span className="text-xs px-2 py-0.5 rounded-full bg-red-50 text-red-600">Impayée</span>;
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
    { id: "depenses", label: "Dépenses", icon: Wallet, roles: ["NIVEAU_1"] },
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
function tousLesRetraits(commandes) {
  return commandes.flatMap((c) =>
    (c.lignes || []).flatMap((l) =>
      (l.retraits || []).map((r) => ({ ...r, client: c.client, produit: l.produit, commande: c }))
    )
  );
}

function ObjectifModal({ objectif, onClose, onSaved }) {
  const [quantiteTonnes, setQuantiteTonnes] = useState(objectif?.quantiteTonnes ?? "");
  const [envoi, setEnvoi] = useState(false);

  async function handleSave() {
    setEnvoi(true);
    try {
      await api.definirObjectifMoisCourant(Number(quantiteTonnes) || 0);
      onSaved();
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-sm p-6">
        <div className="flex items-center justify-between mb-4"><h3 className="font-semibold text-gray-900">Objectif du mois</h3><button onClick={onClose}><X size={18} /></button></div>
        <label className="text-xs text-gray-500 mb-1 block">Quantité visée (tonnes)</label>
        <input type="number" min="0" value={quantiteTonnes} onChange={(e) => setQuantiteTonnes(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" placeholder="Ex : 50" />
        <div className="flex justify-end gap-2 mt-6">
          <button onClick={onClose} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600">Annuler</button>
          <button disabled={envoi} onClick={handleSave} style={{ background: NAVY }} className="px-4 py-2 text-sm rounded-lg text-white disabled:opacity-60">{envoi ? "..." : "Enregistrer"}</button>
        </div>
      </div>
    </div>
  );
}

function Dashboard({ commandes, clients, objectif, role, onRefresh }) {
  const [showObjectif, setShowObjectif] = useState(false);
  const retraits = tousLesRetraits(commandes);
  const retraitsCompteComme = retraits.filter((r) => ["VALIDE", "LIVRE", "FACTURE"].includes(r.statut));
  const caTotal = retraits.filter((r) => ["LIVRE", "FACTURE"].includes(r.statut)).reduce((s, r) => s + r.montantTotalTtc, 0);

  const maintenant = new Date();
  const debutMois = new Date(maintenant.getFullYear(), maintenant.getMonth(), 1);
  const finMois = new Date(maintenant.getFullYear(), maintenant.getMonth() + 1, 0);
  const quantiteMoisCourant = retraitsCompteComme
    .filter((r) => r.dateValidation && new Date(r.dateValidation) >= debutMois)
    .reduce((s, r) => s + r.quantite, 0);

  const joursEcoules = Math.min(maintenant.getDate(), finMois.getDate());
  const prorataAttendu = joursEcoules / finMois.getDate();
  const pourcentageObjectif = objectif?.quantiteTonnes ? (quantiteMoisCourant / objectif.quantiteTonnes) * 100 : null;
  const pourcentageAttendu = Math.round(prorataAttendu * 100);

  const septJours = new Date(maintenant.getTime() - 7 * 86400000);
  const quantiteSemaine = retraitsCompteComme
    .filter((r) => r.dateValidation && new Date(r.dateValidation) >= septJours)
    .reduce((s, r) => s + r.quantite, 0);
  const objectifSemaineTheorique = objectif?.quantiteTonnes ? objectif.quantiteTonnes / 4.33 : null;
  const pourcentageSemaine = objectifSemaineTheorique ? Math.round((quantiteSemaine / objectifSemaineTheorique) * 100) : null;

  const bonsEnAttente = commandes.filter((c) => c.statut === "EN_ATTENTE_VALIDATION").length;
  const retraitsEnAttente = retraits.filter((r) => r.statut === "EN_ATTENTE_VALIDATION").length;

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiCard label="Chiffre d'affaires" value={fmt(caTotal)} icon={ArrowUpRight} />
        <KpiCard label="Actions en attente" value={bonsEnAttente + retraitsEnAttente} icon={Clock} />
        <KpiCard label="Clients enregistrés" value={clients.length} icon={Users} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Target size={16} style={{ color: NAVY }} />
              <h3 className="font-medium text-gray-900">Objectif du mois</h3>
            </div>
            {role === "NIVEAU_1" && (
              <button onClick={() => setShowObjectif(true)} className="text-xs text-gray-400 hover:text-gray-700">Modifier</button>
            )}
          </div>
          {!objectif?.quantiteTonnes ? (
            <p className="text-sm text-gray-400">Aucun objectif défini pour ce mois par l'administrateur.</p>
          ) : (
            <>
              <div className="flex items-baseline justify-between mb-2">
                <p className="text-2xl font-semibold text-gray-900">{quantiteMoisCourant.toFixed(1)} t</p>
                <p className="text-sm text-gray-400">objectif {objectif.quantiteTonnes} t</p>
              </div>
              <div className="w-full h-2.5 rounded-full bg-gray-100 overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${Math.min(100, pourcentageObjectif || 0)}%`, background: pourcentageObjectif >= pourcentageAttendu ? "#2FAE72" : ORANGE }} />
              </div>
              <p className="text-xs text-gray-400 mt-2">{Math.round(pourcentageObjectif || 0)}% atteint · {pourcentageAttendu}% attendu à ce stade du mois</p>
            </>
          )}
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp size={16} style={{ color: ORANGE }} />
            <h3 className="font-medium text-gray-900">Performance de la semaine</h3>
          </div>
          <p className="text-2xl font-semibold text-gray-900">{quantiteSemaine.toFixed(1)} t</p>
          {pourcentageSemaine !== null ? (
            <p className="text-xs text-gray-400 mt-2">{pourcentageSemaine}% du rythme hebdomadaire nécessaire pour atteindre l'objectif du mois</p>
          ) : (
            <p className="text-xs text-gray-400 mt-2">Définissez un objectif mensuel pour voir ce suivi.</p>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <h3 className="font-medium text-gray-900 mb-4">Retraits récents</h3>
        {retraits.length === 0 && <p className="text-sm text-gray-400">Aucun retrait pour l'instant.</p>}
        <div className="space-y-1">
          {retraits.slice(0, 8).map((r) => (
            <div key={r.id} className="flex items-center justify-between py-2.5 border-b border-gray-50 last:border-0">
              <div><p className="text-sm text-gray-900">{r.client?.nomRaisonSociale}</p><p className="text-xs text-gray-400">{r.produit?.nom} · {r.quantite} unités</p></div>
              <div className="flex items-center gap-3"><span className="text-sm text-gray-600">{fmt(r.montantTotalTtc)}</span><StatutRetraitBadge statut={r.statut} /></div>
            </div>
          ))}
        </div>
      </div>
      {showObjectif && <ObjectifModal objectif={objectif} onClose={() => setShowObjectif(false)} onSaved={() => { setShowObjectif(false); onRefresh(); }} />}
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
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Nom du compte chez Orion International</label>
            <input value={form.nomRaisonSociale} onChange={(e) => setForm({ ...form, nomRaisonSociale: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" placeholder="Nom / Raison sociale" />
          </div>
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

  const bons = detail?.commandes || [];
  const tousRetraits = bons.flatMap((c) => (c.lignes || []).flatMap((l) => (l.retraits || []).map((r) => ({ ...r, produit: l.produit }))));
  const factures = tousRetraits.filter((r) => ["LIVRE", "FACTURE"].includes(r.statut));
  const payees = factures.filter((r) => (r.montantPaye || 0) >= r.montantTotalTtc);
  const partielles = factures.filter((r) => (r.montantPaye || 0) > 0 && (r.montantPaye || 0) < r.montantTotalTtc);
  const impayees = factures.filter((r) => !(r.montantPaye > 0));

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-2xl p-6 max-h-[90vh] overflow-auto">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold text-gray-900">Historique — {client.nomRaisonSociale}</h3>
          <button onClick={onClose}><X size={18} /></button>
        </div>
        <div className="flex items-center gap-2 mb-5">
          <CategorieTailleBadge client={client} />
          <span className="text-xs text-gray-400">{client.potentielMensuelTonnes ? `${client.potentielMensuelTonnes} t/mois` : "Potentiel non renseigné"}</span>
        </div>

        {chargement && <p className="text-sm text-gray-400">Chargement...</p>}

        {!chargement && factures.length > 0 && (
          <div className="grid grid-cols-3 gap-3 mb-5">
            <div className="bg-emerald-50 rounded-lg p-3 text-center">
              <p className="text-lg font-semibold text-emerald-700">{payees.length}</p>
              <p className="text-xs text-emerald-700">Payées</p>
            </div>
            <div className="rounded-lg p-3 text-center" style={{ background: "#FBEFEA" }}>
              <p className="text-lg font-semibold" style={{ color: ORANGE }}>{partielles.length}</p>
              <p className="text-xs" style={{ color: ORANGE }}>Partielles</p>
            </div>
            <div className="bg-red-50 rounded-lg p-3 text-center">
              <p className="text-lg font-semibold text-red-600">{impayees.length}</p>
              <p className="text-xs text-red-600">Impayées</p>
            </div>
          </div>
        )}

        {!chargement && bons.length === 0 && (
          <p className="text-sm text-gray-400">Aucun bon de commande pour ce client pour l'instant.</p>
        )}

        <div className="space-y-4">
          {bons.map((bon) => (
            <div key={bon.id} className="border border-gray-100 rounded-lg p-3">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-900">Bon #{bon.id} · {new Date(bon.dateCreation).toLocaleDateString("fr-FR")}</p>
                <StatutBonBadge statut={bon.statut} />
              </div>
              {(bon.lignes || []).map((l) => (
                <div key={l.id} className="pl-3 border-l-2 border-gray-100 mb-2">
                  <p className="text-xs text-gray-500 mb-1">{l.produit?.nom} — {l.quantiteRetireeCumulee}/{l.quantiteTotale} retiré{l.quantiteRetireeCumulee !== l.quantiteTotale ? ` (reste ${l.quantiteTotale - l.quantiteRetireeCumulee})` : ""}</p>
                  {(l.retraits || []).map((r) => (
                    <div key={r.id} className="flex items-center justify-between py-1 text-xs">
                      <span className="text-gray-600">{r.quantite} unités · {new Date(r.dateCreation).toLocaleDateString("fr-FR")}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-gray-700">{fmt(r.montantTotalTtc)}</span>
                        <StatutRetraitBadge statut={r.statut} />
                        {["LIVRE", "FACTURE"].includes(r.statut) && <PaiementBadge retrait={r} />}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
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
      setErreur(e.message || "Erreur lors de la création du bon de commande.");
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-lg p-6 max-h-[90vh] overflow-auto">
        <div className="flex items-center justify-between mb-5"><h3 className="font-semibold text-gray-900">Nouveau bon de commande</h3><button onClick={onClose}><X size={18} /></button></div>
        <p className="text-xs text-gray-400 mb-4">Le client s'engage sur une quantité totale. Il pourra ensuite venir la retirer en une ou plusieurs fois.</p>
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
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Quantité totale engagée</label>
                <input type="number" min="1" value={quantite} onChange={(e) => setQuantite(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
              </div>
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
        <div className="flex items-center justify-between mb-5"><h3 className="font-semibold text-gray-900">Modifier le bon #{commande.id}</h3><button onClick={onClose}><X size={18} /></button></div>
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

// Enregistrement d'un retrait partiel sur une ligne de bon de commande, avec preuve de paiement (fichier ou photo).
function RetraitModal({ ligne, onClose, onCreated }) {
  const restant = ligne.quantiteTotale - ligne.quantiteRetireeCumulee;
  const [quantite, setQuantite] = useState(Math.min(1, restant));
  const [fichier, setFichier] = useState(null);
  const [nomFichier, setNomFichier] = useState("");
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);

  async function handleFichier(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    setNomFichier(f.name);
    const dataUrl = await fichierEnDataUrl(f);
    setFichier(dataUrl);
  }

  async function handleSave() {
    const qte = Number(quantite);
    if (!qte || qte <= 0) return setErreur("Indiquez une quantité valide.");
    if (qte > restant) return setErreur(`La quantité restante disponible est de ${restant}.`);
    setEnvoi(true); setErreur("");
    try {
      await api.creerRetrait({ commandeLigneId: ligne.id, quantite: qte, preuveFichierUrl: fichier || undefined });
      onCreated();
    } catch (e) {
      setErreur(e.message || "Erreur lors de l'enregistrement du retrait.");
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-5"><h3 className="font-semibold text-gray-900">Nouveau retrait — {ligne.produit?.nom}</h3><button onClick={onClose}><X size={18} /></button></div>
        <p className="text-xs text-gray-400 mb-4">Quantité restante sur ce bon : <strong>{restant}</strong></p>
        <div className="space-y-4">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Quantité retirée aujourd'hui</label>
            <input type="number" min="1" max={restant} value={quantite} onChange={(e) => setQuantite(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Preuve de paiement</label>
            <div className="flex gap-2">
              <label className="flex-1 flex items-center justify-center gap-1.5 border border-dashed border-gray-200 rounded-lg py-3 text-xs text-gray-500 cursor-pointer hover:border-gray-300">
                <Upload size={14} /> Fichier
                <input type="file" accept="image/*,.pdf" className="hidden" onChange={handleFichier} />
              </label>
              <label className="flex-1 flex items-center justify-center gap-1.5 border border-dashed border-gray-200 rounded-lg py-3 text-xs text-gray-500 cursor-pointer hover:border-gray-300">
                <Camera size={14} /> Photo
                <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFichier} />
              </label>
            </div>
            {nomFichier && <p className="text-xs text-emerald-600 mt-1.5 flex items-center gap-1"><CheckCircle2 size={12} /> {nomFichier}</p>}
          </div>
          {erreur && <div className="text-xs text-red-600 bg-red-50 rounded-lg px-3 py-2">{erreur}</div>}
        </div>
        <div className="flex justify-end gap-2 mt-6">
          <button onClick={onClose} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600">Annuler</button>
          <button disabled={envoi} onClick={handleSave} style={{ background: NAVY }} className="px-4 py-2 text-sm rounded-lg text-white disabled:opacity-60">{envoi ? "Envoi..." : "Envoyer pour validation"}</button>
        </div>
      </div>
    </div>
  );
}

function PaiementModal({ retrait, onClose, onSaved }) {
  const [montantPaye, setMontantPaye] = useState(retrait.montantPaye || "");
  const [envoi, setEnvoi] = useState(false);

  async function handleSave() {
    setEnvoi(true);
    try {
      await api.enregistrerPaiementRetrait(retrait.id, Number(montantPaye) || 0);
      onSaved();
    } catch (e) {
      alert(e.message);
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-sm p-6">
        <div className="flex items-center justify-between mb-4"><h3 className="font-semibold text-gray-900">Enregistrer le paiement</h3><button onClick={onClose}><X size={18} /></button></div>
        <p className="text-xs text-gray-400 mb-4">Montant total dû : <strong>{fmt(retrait.montantTotalTtc)}</strong></p>
        <input type="number" min="0" max={retrait.montantTotalTtc} value={montantPaye} onChange={(e) => setMontantPaye(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" placeholder="Montant payé" />
        <div className="flex justify-end gap-2 mt-6">
          <button onClick={onClose} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600">Annuler</button>
          <button disabled={envoi} onClick={handleSave} style={{ background: NAVY }} className="px-4 py-2 text-sm rounded-lg text-white disabled:opacity-60">{envoi ? "..." : "Enregistrer"}</button>
        </div>
      </div>
    </div>
  );
}

function LigneBonCommande({ ligne, role, onRefresh }) {
  const [showRetrait, setShowRetrait] = useState(false);
  const [paiementRetrait, setPaiementRetrait] = useState(null);
  const restant = ligne.quantiteTotale - ligne.quantiteRetireeCumulee;
  const pourcentage = Math.round((ligne.quantiteRetireeCumulee / ligne.quantiteTotale) * 100);

  async function agirRetrait(r, action) {
    try {
      if (action === "valider") await api.validerRetrait(r.id);
      else if (action === "livrer") await api.confirmerLivraisonRetrait(r.id);
      else if (action === "facturer") await api.facturerRetrait(r.id);
      onRefresh();
    } catch (e) {
      alert(e.message);
    }
  }

  const actionSuivante = { EN_ATTENTE_VALIDATION: "valider", VALIDE: "livrer", LIVRE: "facturer" };
  const labelAction = { valider: "Valider", livrer: "Confirmer livraison", facturer: "Facturer" };

  return (
    <div className="border-t border-gray-50 pt-3 mt-3 first:border-t-0 first:pt-0 first:mt-0">
      <div className="flex items-center justify-between mb-1.5">
        <p className="text-sm text-gray-900">{ligne.produit?.nom}</p>
        <p className="text-xs text-gray-500">{ligne.quantiteRetireeCumulee}/{ligne.quantiteTotale} · reste {restant}</p>
      </div>
      <div className="w-full h-1.5 rounded-full bg-gray-100 overflow-hidden mb-2">
        <div className="h-full rounded-full" style={{ width: `${pourcentage}%`, background: NAVY }} />
      </div>

      {(ligne.retraits || []).length > 0 && (
        <div className="space-y-1.5 mb-2">
          {ligne.retraits.map((r) => (
            <div key={r.id} className="flex items-center justify-between text-xs bg-gray-50 rounded-lg px-2.5 py-1.5 flex-wrap gap-1.5">
              <span className="text-gray-600">{r.quantite} unités · {fmt(r.montantTotalTtc)}</span>
              <div className="flex items-center gap-1.5">
                <StatutRetraitBadge statut={r.statut} />
                {["LIVRE", "FACTURE"].includes(r.statut) && <PaiementBadge retrait={r} />}
                {role === "NIVEAU_1" && ["LIVRE", "FACTURE"].includes(r.statut) && (
                  <button onClick={() => setPaiementRetrait(r)} className="text-gray-400 hover:text-gray-700"><Wallet size={13} /></button>
                )}
                {role === "NIVEAU_1" && actionSuivante[r.statut] && (
                  <button onClick={() => agirRetrait(r, actionSuivante[r.statut])} style={{ background: NAVY }} className="text-white text-[11px] px-2 py-1 rounded">
                    {labelAction[actionSuivante[r.statut]]}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {restant > 0 && (
        <button onClick={() => setShowRetrait(true)} className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:border-gray-300">
          <Plus size={12} /> Nouveau retrait
        </button>
      )}

      {showRetrait && <RetraitModal ligne={ligne} onClose={() => setShowRetrait(false)} onCreated={() => { setShowRetrait(false); onRefresh(); }} />}
      {paiementRetrait && <PaiementModal retrait={paiementRetrait} onClose={() => setPaiementRetrait(null)} onSaved={() => { setPaiementRetrait(null); onRefresh(); }} />}
    </div>
  );
}

function Commandes({ commandes, clients, produits, role, onRefresh }) {
  const [showModal, setShowModal] = useState(false);
  const [commandeAModifier, setCommandeAModifier] = useState(null);

  async function validerBon(c) {
    try {
      await api.validerBon(c.id);
      onRefresh();
    } catch (e) {
      alert(e.message);
    }
  }

  async function supprimer(c) {
    if (!confirm(`Supprimer le bon de commande #${c.id} ? Cette action est définitive.`)) return;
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
        <p className="text-sm text-gray-400">{commandes.length} bons de commande</p>
        <button onClick={() => setShowModal(true)} style={{ background: NAVY }} className="flex items-center gap-1.5 text-white text-sm px-4 py-2 rounded-lg"><Plus size={15} /> Nouveau bon de commande</button>
      </div>
      <div className="space-y-3">
        {commandes.length === 0 && <p className="text-sm text-gray-400">Aucun bon de commande pour l'instant.</p>}
        {commandes.map((c) => (
          <div key={c.id} className="bg-white rounded-xl border border-gray-100 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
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
              <div className="flex items-center gap-2 flex-wrap">
                <StatutBonBadge statut={c.statut} />
                {role === "NIVEAU_1" && c.statut === "EN_ATTENTE_VALIDATION" && (
                  <button onClick={() => validerBon(c)} style={{ background: NAVY }} className="flex items-center gap-1.5 text-xs font-medium text-white px-3 py-1.5 rounded-lg">
                    <CheckCircle2 size={13} /> Valider le bon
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
            {c.statut !== "EN_ATTENTE_VALIDATION" && (
              <div className="pl-14">
                {(c.lignes || []).map((l) => (
                  <LigneBonCommande key={l.id} ligne={l} role={role} onRefresh={onRefresh} />
                ))}
              </div>
            )}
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
  const [form, setForm] = useState({ nom: "", prixAchat: "", prixUnitaire: "", unite: "sac", tauxTva: 9 });
  const [showForm, setShowForm] = useState(false);

  async function handleSave() {
    if (!form.nom.trim() || !form.prixUnitaire) return;
    await api.createProduit({ ...form, prixAchat: form.prixAchat ? Number(form.prixAchat) : 0, prixUnitaire: Number(form.prixUnitaire), tauxTva: Number(form.tauxTva) });
    setForm({ nom: "", prixAchat: "", prixUnitaire: "", unite: "sac", tauxTva: 9 });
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
        <div className="bg-white rounded-xl border border-gray-100 p-5 mb-5 grid grid-cols-1 sm:grid-cols-5 gap-3">
          <input value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} className="border border-gray-200 rounded-lg px-3 py-2 text-sm sm:col-span-2" placeholder="Nom du produit" />
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Prix d'achat (fournisseur)</label>
            <input type="number" value={form.prixAchat} onChange={(e) => setForm({ ...form, prixAchat: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" placeholder="0" />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Prix de vente HT</label>
            <input type="number" value={form.prixUnitaire} onChange={(e) => setForm({ ...form, prixUnitaire: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" placeholder="0" />
          </div>
          <button onClick={handleSave} style={{ background: NAVY }} className="text-white text-sm rounded-lg self-end h-[38px]">Ajouter</button>
        </div>
      )}
      <div className="bg-white rounded-xl border border-gray-100 overflow-x-auto">
        {produits.length === 0 ? <p className="text-sm text-gray-400 p-5">Aucun produit pour l'instant.</p> : (
          <table className="w-full text-sm min-w-[650px]">
            <thead><tr className="border-b border-gray-100 text-left text-gray-400">
              <th className="px-5 py-3 font-medium">Produit</th>
              <th className="px-5 py-3 font-medium">Prix d'achat</th>
              <th className="px-5 py-3 font-medium">Prix de vente HT</th>
              <th className="px-5 py-3 font-medium">Marge unitaire</th>
              <th className="px-5 py-3 font-medium">TVA</th>
            </tr></thead>
            <tbody>{produits.map((p) => (
              <tr key={p.id} className="border-b border-gray-50 last:border-0">
                <td className="px-5 py-3.5 text-gray-900">{p.nom}</td>
                <td className="px-5 py-3.5 text-gray-500">{fmt(p.prixAchat)}</td>
                <td className="px-5 py-3.5 text-gray-600">{fmt(p.prixUnitaire)}</td>
                <td className="px-5 py-3.5 text-emerald-600">{fmt(p.prixUnitaire - (p.prixAchat || 0))}</td>
                <td className="px-5 py-3.5 text-gray-600">{p.tauxTva}%</td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </div>
    </div>
  );
}

const LABELS_CATEGORIE_DEPENSE = {
  ACHAT_MARCHANDISE: "Achat marchandise",
  TRANSPORT: "Transport",
  SALAIRES: "Salaires",
  LOYER: "Loyer",
  AUTRE: "Autre",
};

function Depenses({ depenses, onRefresh }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ categorie: "ACHAT_MARCHANDISE", libelle: "", montant: "", tvaDeductible: "", fournisseur: "", date: "" });
  const [fichier, setFichier] = useState(null);
  const [nomFichier, setNomFichier] = useState("");
  const [envoi, setEnvoi] = useState(false);

  async function handleFichier(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    setNomFichier(f.name);
    setFichier(await fichierEnDataUrl(f));
  }

  async function handleSave() {
    if (!form.libelle.trim() || !form.montant) return;
    setEnvoi(true);
    try {
      await api.createDepense({ ...form, montant: Number(form.montant), tvaDeductible: Number(form.tvaDeductible || 0), justificatifUrl: fichier || undefined });
      setForm({ categorie: "ACHAT_MARCHANDISE", libelle: "", montant: "", tvaDeductible: "", fournisseur: "", date: "" });
      setFichier(null); setNomFichier("");
      setShowForm(false);
      onRefresh();
    } finally {
      setEnvoi(false);
    }
  }

  async function supprimer(id) {
    if (!confirm("Supprimer cette dépense ?")) return;
    await api.deleteDepense(id);
    onRefresh();
  }

  const totalMontant = depenses.reduce((s, d) => s + d.montant, 0);
  const totalTvaDeductible = depenses.reduce((s, d) => s + (d.tvaDeductible || 0), 0);

  return (
    <div className="p-4 md:p-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
        <KpiCard label="Total des dépenses" value={fmt(totalMontant)} icon={Receipt} />
        <KpiCard label="TVA déductible cumulée" value={fmt(totalTvaDeductible)} icon={Wallet} />
      </div>
      <div className="flex items-center justify-between mb-5">
        <p className="text-sm text-gray-400">{depenses.length} dépenses enregistrées</p>
        <button onClick={() => setShowForm(!showForm)} style={{ background: NAVY }} className="flex items-center gap-1.5 text-white text-sm px-4 py-2 rounded-lg"><Plus size={15} /> Nouvelle dépense</button>
      </div>
      {showForm && (
        <div className="bg-white rounded-xl border border-gray-100 p-5 mb-5 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select value={form.categorie} onChange={(e) => setForm({ ...form, categorie: e.target.value })} className="border border-gray-200 rounded-lg px-3 py-2 text-sm">
              {Object.entries(LABELS_CATEGORIE_DEPENSE).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
            <input value={form.fournisseur} onChange={(e) => setForm({ ...form, fournisseur: e.target.value })} className="border border-gray-200 rounded-lg px-3 py-2 text-sm" placeholder="Fournisseur (optionnel)" />
          </div>
          <input value={form.libelle} onChange={(e) => setForm({ ...form, libelle: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" placeholder="Libellé de la dépense" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Montant (F CFA)</label>
              <input type="number" value={form.montant} onChange={(e) => setForm({ ...form, montant: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">TVA déductible</label>
              <input type="number" value={form.tvaDeductible} onChange={(e) => setForm({ ...form, tvaDeductible: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" placeholder="0" />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Date</label>
              <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
            </div>
          </div>
          <div>
            <label className="flex-1 flex items-center justify-center gap-1.5 border border-dashed border-gray-200 rounded-lg py-2.5 text-xs text-gray-500 cursor-pointer hover:border-gray-300">
              <Upload size={13} /> Justificatif (fichier ou photo)
              <input type="file" accept="image/*,.pdf" className="hidden" onChange={handleFichier} />
            </label>
            {nomFichier && <p className="text-xs text-emerald-600 mt-1.5">{nomFichier}</p>}
          </div>
          <div className="flex justify-end gap-2">
            <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600">Annuler</button>
            <button disabled={envoi} onClick={handleSave} style={{ background: NAVY }} className="px-4 py-2 text-sm rounded-lg text-white disabled:opacity-60">{envoi ? "..." : "Enregistrer"}</button>
          </div>
        </div>
      )}
      <div className="bg-white rounded-xl border border-gray-100 overflow-x-auto">
        {depenses.length === 0 ? <p className="text-sm text-gray-400 p-5">Aucune dépense pour l'instant.</p> : (
          <table className="w-full text-sm min-w-[650px]">
            <thead><tr className="border-b border-gray-100 text-left text-gray-400">
              <th className="px-5 py-3 font-medium">Libellé</th><th className="px-5 py-3 font-medium">Catégorie</th><th className="px-5 py-3 font-medium">Montant</th><th className="px-5 py-3 font-medium">TVA déductible</th><th className="px-5 py-3 font-medium">Date</th><th className="px-5 py-3 font-medium"></th>
            </tr></thead>
            <tbody>{depenses.map((d) => (
              <tr key={d.id} className="border-b border-gray-50 last:border-0">
                <td className="px-5 py-3.5 text-gray-900">{d.libelle}{d.fournisseur ? ` — ${d.fournisseur}` : ""}</td>
                <td className="px-5 py-3.5 text-gray-500">{LABELS_CATEGORIE_DEPENSE[d.categorie]}</td>
                <td className="px-5 py-3.5 text-gray-600">{fmt(d.montant)}</td>
                <td className="px-5 py-3.5 text-gray-600">{fmt(d.tvaDeductible)}</td>
                <td className="px-5 py-3.5 text-gray-500">{new Date(d.date).toLocaleDateString("fr-FR")}</td>
                <td className="px-5 py-3.5 text-right"><button onClick={() => supprimer(d.id)} className="text-gray-400 hover:text-red-600"><Trash2 size={14} /></button></td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function Rapports({ commandes, depenses, objectif }) {
  const retraits = tousLesRetraits(commandes);
  const retraitsComptes = retraits.filter((r) => ["LIVRE", "FACTURE"].includes(r.statut));
  const totalTTC = retraitsComptes.reduce((s, r) => s + r.montantTotalTtc, 0);
  const tvaCollectee = retraitsComptes.reduce((s, r) => s + (r.montantTva || 0), 0);
  const margeVente = retraitsComptes.reduce((s, r) => {
    const prixAchat = r.produit?.prixAchat || 0;
    return s + (r.montantHt - prixAchat * r.quantite);
  }, 0);

  const totalDepenses = depenses.reduce((s, d) => s + d.montant, 0);
  const tvaDeductible = depenses.reduce((s, d) => s + (d.tvaDeductible || 0), 0);
  const tvaNetteAPayer = Math.max(0, tvaCollectee - tvaDeductible);

  const beneficeNetBrut = margeVente - totalDepenses;
  const provision = Math.round(Math.max(0, beneficeNetBrut) * 0.25);
  const resultatNet = beneficeNetBrut - provision;

  const quantiteVendue = retraits.filter((r) => ["VALIDE", "LIVRE", "FACTURE"].includes(r.statut)).reduce((s, r) => s + r.quantite, 0);

  const lignes = [
    { label: "Chiffre d'affaires TTC", val: totalTTC },
    { label: "TVA collectée", val: tvaCollectee },
    { label: "TVA déductible (dépenses)", val: -tvaDeductible },
    { label: "TVA nette à payer (régime RSI)", val: tvaNetteAPayer, strong: true },
  ];
  const lignesResultat = [
    { label: "Marge sur ventes (vente − achat)", val: margeVente },
    { label: "Dépenses", val: -totalDepenses },
    { label: "Bénéfice net brut", val: beneficeNetBrut },
    { label: "Provision impôts (25%)", val: -provision },
    { label: "Résultat net final", val: resultatNet, strong: true },
  ];

  return (
    <div className="p-4 md:p-8 space-y-6">
      {objectif?.quantiteTonnes && (
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center gap-2 mb-3"><Target size={16} style={{ color: NAVY }} /><h3 className="font-medium text-gray-900">Suivi de l'objectif mensuel</h3></div>
          <div className="flex items-baseline justify-between mb-2">
            <p className="text-2xl font-semibold text-gray-900">{quantiteVendue.toFixed(1)} t vendues</p>
            <p className="text-sm text-gray-400">objectif {objectif.quantiteTonnes} t</p>
          </div>
          <div className="w-full h-2.5 rounded-full bg-gray-100 overflow-hidden">
            <div className="h-full rounded-full" style={{ width: `${Math.min(100, (quantiteVendue / objectif.quantiteTonnes) * 100)}%`, background: NAVY }} />
          </div>
        </div>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="font-medium text-gray-900 mb-4">TVA (régime RSI)</h3>
          {lignes.map((l) => (
            <div key={l.label} className={"flex items-center justify-between py-2.5 " + (l.strong ? "" : "border-b border-gray-50")}>
              <span className={l.strong ? "text-sm font-medium text-gray-900" : "text-sm text-gray-500"}>{l.label}</span>
              <span className={l.strong ? "text-base font-semibold" : "text-sm text-gray-700"} style={l.strong ? { color: NAVY } : {}}>{fmt(l.val)}</span>
            </div>
          ))}
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="font-medium text-gray-900 mb-4">Bilan</h3>
          {lignesResultat.map((l) => (
            <div key={l.label} className={"flex items-center justify-between py-2.5 " + (l.strong ? "" : "border-b border-gray-50")}>
              <span className={l.strong ? "text-sm font-medium text-gray-900" : "text-sm text-gray-500"}>{l.label}</span>
              <span className={l.strong ? "text-base font-semibold" : "text-sm text-gray-700"} style={l.strong ? { color: NAVY } : {}}>{fmt(l.val)}</span>
            </div>
          ))}
        </div>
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
  const [depenses, setDepenses] = useState([]);
  const [objectif, setObjectif] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const role = user?.niveau || "NIVEAU_2";

  async function chargerDonnees() {
    try {
      const [c, p, cmd, obj] = await Promise.all([api.getClients(), api.getProduits(), api.getCommandes(), api.getObjectifMoisCourant()]);
      setClients(c); setProduits(p); setCommandes(cmd); setObjectif(obj);
      if (role === "NIVEAU_1") {
        setDepenses(await api.getDepenses());
      }
    } catch (e) {
      console.error("Erreur lors du chargement des données :", e);
      if (e.status === 401) {
        api.clearToken();
        setUser(null);
      }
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
    if (role === "NIVEAU_2" && (view === "produits" || view === "rapports" || view === "depenses")) return "dashboard";
    return view;
  }, [role, view]);

  const titles = { dashboard: "Tableau de bord", clients: "Clients", commandes: "Commandes", produits: "Produits", depenses: "Dépenses", rapports: "Rapports & état financier" };

  if (checking) return <div style={{ background: NAVY }} className="min-h-screen" />;
  if (!user) return <LoginScreen onLogin={setUser} />;

  return (
    <div className="flex h-screen bg-gray-50" style={{ fontFamily: "Inter, sans-serif" }}>
      <Sidebar view={effectiveView} setView={setView} role={role} user={user} onLogout={() => { api.clearToken(); setUser(null); }} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <div className="flex-1 flex flex-col overflow-auto min-w-0">
        <Topbar title={titles[effectiveView]} onMenuClick={() => setMobileOpen(true)} />
        {effectiveView === "dashboard" && <Dashboard commandes={commandes} clients={clients} objectif={objectif} role={role} onRefresh={chargerDonnees} />}
        {effectiveView === "clients" && <Clients clients={clients} onRefresh={chargerDonnees} />}
        {effectiveView === "commandes" && <Commandes commandes={commandes} clients={clients} produits={produits} role={role} onRefresh={chargerDonnees} />}
        {effectiveView === "produits" && <Produits produits={produits} onRefresh={chargerDonnees} />}
        {effectiveView === "depenses" && <Depenses depenses={depenses} onRefresh={chargerDonnees} />}
        {effectiveView === "rapports" && <Rapports commandes={commandes} depenses={depenses} objectif={objectif} />}
      </div>
    </div>
  );
}
