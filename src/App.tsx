import { BrowserRouter, Routes, Route, Navigate, NavLink, Outlet, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { useEcranLarge } from "./indicateurs";
import Cockpit from "./pages/Cockpit";
import { AuthProvider, useAuth } from "./auth";
import { DonneesProvider, useDonnees, useRole } from "./donnees";
import type { Role } from "./types";
import Icon from "./Icon";
import FicheAction from "./FicheAction";
import { PanneauSources } from "./Sources";
import { Bandeau } from "./composants";
import { dateHeure } from "./format";
import Login from "./pages/Login";
import Agenda from "./pages/Agenda";
import Actions from "./pages/Actions";
import Finances from "./pages/Finances";
import Livrables from "./pages/Livrables";
import Projets from "./pages/Projets";
import FicheProjet from "./pages/FicheProjet";
import EspaceProjet from "./pages/EspaceProjet";
import Documents from "./pages/Documents";
import Reunions from "./pages/Reunions";
import FicheReunion from "./pages/FicheReunion";
import Plus from "./pages/Plus";
import Rapport from "./pages/Rapport";
import MonSuivi from "./pages/MonSuivi";
import Semaine from "./pages/Semaine";

// Bouton + : s’efface quand on fait défiler vers le bas (lecture), revient dès qu’on remonte.
function useDefileVersLeBas() {
  const [bas, setBas] = useState(false);
  useEffect(() => {
    let avant = window.scrollY;
    const suivre = () => {
      const y = window.scrollY;
      if (Math.abs(y - avant) < 8) return;
      setBas(y > avant && y > 80);
      avant = y;
    };
    window.addEventListener("scroll", suivre, { passive: true });
    return () => window.removeEventListener("scroll", suivre);
  }, []);
  return bas;
}

function Layout({ role }: { role: Role }) {
  const { user, logout } = useAuth();
  const { donnees, erreur, setEditer, copieLocale } = useDonnees();
  const ecranLarge = useEcranLarge();
  const { pathname } = useLocation();
  const large = ecranLarge && (pathname === "/" || pathname.endsWith("/seance"));
  const fabCache = useDefileVersLeBas() && !ecranLarge;
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="logo"><img src="/logo-192.png" alt="" /></div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h1>Projets européens</h1>
          <div className="sub">EPCI de Corse – Ports HC{role === "lecteur" ? " · lecture" : ""}</div>
        </div>
        <button className="header-logout" onClick={() => void logout()} title={user?.email ?? ""}>Quitter</button>
      </header>

      {copieLocale && (
        <div className="copie-locale" role="status">
          Hors connexion : copie du {dateHeure(copieLocale)}. Les modifications ne sont pas enregistrées.
        </div>
      )}

      <main className={`app-main${large ? " large" : ""}`}>
        {erreur ? <div className="vide">Chargement impossible : {erreur}</div>
          : !donnees ? <div className="vide">Chargement…</div>
          : <Outlet />}
      </main>

      {role === "admin" && donnees && (
        <>
          {pathname !== "/plus" && <button className={`fab${fabCache ? " cache" : ""}`} aria-label="Nouvelle action" title="Nouvelle action" onClick={() => setEditer("nouvelle")}>
            <Icon name="plus" size={28} />
          </button>}
          <FicheAction />
        </>
      )}

      {donnees && <PanneauSources />}
      {donnees && <Bandeau />}

      {/* Téléphone : 5 onglets (Finances, Livrables, Projets dans « Plus ») ; PC : tout. */}
      <nav className="tabbar">
        <NavLink to="/" end><Icon name="calendar" size={21} />{ecranLarge ? "Cockpit" : "Agenda"}</NavLink>
        <NavLink to="/actions"><Icon name="list" size={21} />Actions</NavLink>
        <NavLink to="/reunions"><Icon name="users" size={21} />Réunions</NavLink>
        {ecranLarge && <NavLink to="/semaine"><Icon name="calendar" size={21} />Semaine</NavLink>}
        {ecranLarge && <NavLink to="/finances"><Icon name="euro" size={21} />Finances</NavLink>}
        {ecranLarge && <NavLink to="/livrables"><Icon name="inbox" size={21} />Livrables</NavLink>}
        {ecranLarge && role === "admin" && <NavLink to="/suivi"><Icon name="list" size={21} />Mon suivi</NavLink>}
        <NavLink to="/documents"><Icon name="folder" size={21} />Docs</NavLink>
        {ecranLarge
          ? <NavLink to="/projets"><Icon name="card" size={21} />Projets</NavLink>
          : <NavLink to="/plus" className={({ isActive }) => (isActive || (["/finances", "/livrables", "/projets", "/suivi", "/semaine"].includes(pathname) || pathname.startsWith("/projets/")) ? "active" : "")}><Icon name="gear" size={21} />Plus</NavLink>}
      </nav>
    </div>
  );
}

// Accueil : cockpit complet sur PC, agenda « agir vite » sur téléphone.
function Accueil() {
  return useEcranLarge() ? <Cockpit /> : <Agenda />;
}

function AuthedApp() {
  const { user, loading, logout } = useAuth();
  const role = useRole(user?.id);
  if (loading) return <div className="full-center muted">Chargement…</div>;
  if (!user) return <Login />;
  if (role === null) return <div className="full-center muted">Chargement…</div>;
  if (role === "aucun") return (
    <div className="full-center muted" style={{ flexDirection: "column", gap: 12 }}>
      <div>Ce compte n’a pas accès aux Projets européens.</div>
      <button className="btn" onClick={() => void logout()}>Changer de compte</button>
    </div>
  );
  return (
    <DonneesProvider estAdmin={role === "admin"}>
      <Routes>
        <Route element={<Layout role={role} />}>
          <Route index element={<Accueil />} />
          <Route path="actions" element={<Actions />} />
          <Route path="finances" element={<Finances />} />
          <Route path="livrables" element={<Livrables />} />
          <Route path="projets" element={<Projets />} />
          <Route path="projets/:id" element={<EspaceProjet />} />
          <Route path="projets/:id/fiche" element={<FicheProjet />} />
          <Route path="documents" element={<Documents />} />
          <Route path="reunions" element={<Reunions />} />
          <Route path="reunions/:id" element={<FicheReunion />} />
          <Route path="reunions/:id/seance" element={<FicheReunion seance />} />
          <Route path="semaine" element={<Semaine />} />
          <Route path="plus" element={<Plus />} />
          <Route path="rapport" element={<Rapport />} />
          {role === "admin" && <Route path="suivi" element={<MonSuivi />} />}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </DonneesProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AuthedApp />
      </BrowserRouter>
    </AuthProvider>
  );
}
