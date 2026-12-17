import type { DomaineSuivi, Priorite, StatutAction, StatutEcheance, StatutLivrable, TypeEcheance, TypeSuivi } from "./types";

export const LIB_TYPE_SUIVI: Record<TypeSuivi, string> = {
  reunion: "Réunion", convocation: "Convocation", rendez_vous: "Rendez-vous", action: "Action", echeance: "Échéance", info: "Info",
};
export const LIB_DOMAINE_SUIVI: Record<DomaineSuivi, string> = {
  cse: "CSE", cse_central: "CSE Central", cssct: "CSSCT", nao: "NAO", rh: "RH", port_qse: "Port / QSE", epci: "EPCI de Corse", perso: "Perso", autre: "Autre",
};
// « 10:00:00 » et « 12:15:00 » → « 10h00 – 12h15 ».
export function horaire(debut: string | null, fin: string | null): string {
  const h = (t: string | null) => (t ? t.slice(0, 5).replace(":", "h") : "");
  return [h(debut), h(fin)].filter(Boolean).join(" – ");
}

// Dates stockées en AAAA-MM-JJ ; affichées en JJ/MM/AAAA.
export function aujourdhui(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function ajouterJours(iso: string, jours: number): string {
  const [a, m, j] = iso.split("-").map(Number);
  const d = new Date(a, m - 1, j + jours);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function date(iso: string | null | undefined): string {
  if (!iso) return "—";
  const [a, m, j] = iso.slice(0, 10).split("-");
  return `${j}/${m}/${a}`;
}

const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
// « 03/11/2026 à 14:05 » : pour dater une copie hors connexion.
export function dateHeure(iso: string): string {
  const d = new Date(iso);
  return `${d.toLocaleDateString("fr-FR")} à ${d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`;
}

export function jourMois(iso: string): { jour: string; mois: string } {
  const [, m, j] = iso.split("-");
  return { jour: String(Number(j)), mois: MOIS[Number(m) - 1] };
}

const euros = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });
export function montant(n: number | null | undefined): string {
  return n == null ? "—" : euros.format(n);
}

export function pourcent(n: number | null): string {
  return n == null ? "—" : `${Math.round(n * 100)} %`;
}

export const LIB_STATUT_ACTION: Record<StatutAction, string> = {
  a_faire: "À faire", en_cours: "En cours", fait: "Fait", abandonne: "Abandonné",
};
export const LIB_PRIORITE: Record<Priorite, string> = { haute: "Haute", normale: "Normale", basse: "Basse" };
export const LIB_TYPE_ECHEANCE: Record<TypeEcheance, string> = {
  cdp: "CdP", rapport: "Rapport", livrable: "Livrable", evenement: "Événement", autre: "Échéance",
};
export const LIB_STATUT_ECHEANCE: Record<StatutEcheance, string> = { prevu: "Prévu", fait: "Fait", annule: "Annulé" };
export const LIB_STATUT_LIVRABLE: Record<StatutLivrable, string> = {
  a_faire: "À faire", en_cours: "En cours", envoye: "Envoyé", approuve: "Approuvé",
};

export const COULEUR_STATUT_LIVRABLE: Record<StatutLivrable, string> = {
  a_faire: "", en_cours: "orange", envoye: "bleu", approuve: "vert",
};

// Clavier virtuel : sur téléphone, ne pas l’ouvrir d’office à l’ouverture d’un panneau.
export const focusAuto = () => typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches;
