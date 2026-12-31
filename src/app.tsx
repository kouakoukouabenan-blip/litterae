import { PanneauMessages } from "./components/Annonces";
import { marquerLue, ouvrirMessages } from "./lib/annonces";
import { useEffect, useRef } from "preact/hooks";
import { useRoute } from "./lib/router";
import { marquerDecouverte } from "./lib/install";
import { demarrerChemins, noterPartie, partie } from "./lib/chemins";
import { BottomNav } from "./components/Nav";
import { ToastHost } from "./components/Toast";
import { OfflineNotice } from "./components/OfflineNotice";
import { CoursScreen } from "./screens/Cours";
import { AccueilScreen } from "./screens/Accueil";
import { LeconScreen } from "./screens/Lecon";
import { SujetsScreen } from "./screens/Sujets";
import { SujetScreen } from "./screens/Sujet";
import { OeuvresScreen } from "./screens/Oeuvres";
import { OeuvreScreen } from "./screens/Oeuvre";
import { OutilsScreen } from "./screens/Outils";
import { EntrainementScreen } from "./screens/Entrainement";
import { AtelierScreen } from "./screens/Atelier";
import { CarnetScreen, MesFichesScreen } from "./screens/Carnet";
import { NotFound } from "./screens/NotFound";
import { AProposScreen, CguScreen, ConfidentialiteScreen } from "./screens/Infos";
import { InstallGate, InstallGuide } from "./components/Install";
import { DemandeNotifs } from "./components/DemandeNotifs";
import { DemandeAchat } from "./components/DemandeAchat";
import { Bienvenue } from "./components/Bienvenue";
import { LeconLangueScreen } from "./screens/Langue";
import { PremierChoix, RepereMethode } from "./components/DecouverteMethodes";
import { GuideAccueil } from "./components/GuideAccueil";
import { RelancePaiement } from "./components/RelancePaiement";
import { FinAcces } from "./components/FinAcces";
import { AvantPayer, preparerAvantPaiement } from "./components/AvantPayer";
import { CommentPayer } from "./components/CommentPayer";
import { AccesScreen } from "./screens/Acces";
import { ContactScreen } from "./screens/Contact";
import { DefiScreen } from "./screens/Defi";
import { DevoirScreen, MesDevoirsScreen } from "./screens/Devoir";
import { RevisionsScreen } from "./screens/Revisions";
import { ParcoursScreen } from "./screens/Parcours";
import { CollectionScreen } from "./screens/Collection";
import { DuelScreen } from "./screens/Duel";
import { CommentaireScreen } from "./screens/Commentaire";
import { ResumeScreen } from "./screens/Resume";
import { FormationScreen } from "./screens/Formation";
import { ComposaScreen } from "./screens/Composa";
import { MonSujetScreen } from "./screens/MonSujet";
import { BacBlancAccueil, BacBlancScreen } from "./screens/BacBlanc";
import { useEcouteComposa } from "./lib/composa";
import { reverifier } from "./lib/licence";
import { synchroAccesNotifs } from "./lib/notifications";
import { noterMethodeDuJour } from "./lib/methodes";
import { synchroniser } from "./lib/synchro";
import { demarrerStats, noter } from "./lib/stats";
import { actualiserQuestions } from "./lib/contact";
import { prevenirAchatHorsLigne } from "./components/Achat";
import { preparerRappel } from "./lib/rappels";
import { ecouterNotifications } from "./lib/sonNotification";

function useScrollMemory(key: string) {
  const positions = useRef(new Map<string, number>());
  const popped = useRef(false);
  useEffect(() => {
    const onPop = () => { popped.current = true; };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  useEffect(() => {
    // Revenir en arrière retrouve la position ; ouvrir une nouvelle page repart du haut.
    window.scrollTo(0, popped.current ? positions.current.get(key) ?? 0 : 0);
    popped.current = false;
    const save = () => positions.current.set(key, window.scrollY);
    window.addEventListener("scroll", save, { passive: true });
    return () => window.removeEventListener("scroll", save);
  }, [key]);
}

export function App() {
  useEffect(() => {
    // Nouveautés (site mis à jour, ou leçon, fiche, correction publiées depuis le tableau de bord) :
    // la liste et le contenu payant sont rechargés tout de suite, puis la page est relancée pour les afficher.
    // Sinon, vérification quotidienne de la clé.
    synchroniser().then(change => { if (!change) reverifier(); });
    prevenirAchatHorsLigne();
    preparerAvantPaiement();
    demarrerStats();
    demarrerChemins();
    ecouterNotifications();
    // Réponses de l'auteur aux questions (accès complet) et nouveautés : au démarrage et au retour dans l'appli.
    actualiserQuestions();
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") { actualiserQuestions(); synchroniser(); }
      // En quittant l'appli : le rappel personnel (s'il part) proposera la suite de ce que l'élève vient de faire.
      else preparerRappel();
    });
    setTimeout(preparerRappel, 4000);
    setTimeout(synchroAccesNotifs, 3000);
    noterMethodeDuJour();
    // Ouverture depuis une notification : l'adresse porte le numéro du message.
    const depuisNotif = new URLSearchParams(location.search).get("annonce");
    if (depuisNotif) {
      noter({ t: "notif", ref: depuisNotif });
      // Notification du jour : on compte aussi sa sorte (question, défi, série…) pour savoir laquelle fait revenir.
      const sorte = new URLSearchParams(location.search).get("type");
      if (depuisNotif === "rappel" && sorte && /^[a-z]+$/.test(sorte)) noter({ t: "notif", ref: `rappel:${sorte}` });
      // Message sans bouton : on l'ouvre directement sous la cloche.
      if (/^\d+$/.test(depuisNotif)) { if (!location.hash || location.hash === "#/") ouvrirMessages(Number(depuisNotif)); else marquerLue(Number(depuisNotif)); }
      history.replaceState(null, "", location.pathname + location.hash);
    }
  }, []);
  // Devoirs en cours envoyés par COMPOSA (espace Devoirs), pour la case de l'accueil.
  useEcouteComposa();
  const { path, params } = useRoute();
  const [section = "accueil", id] = path;
  useEffect(() => { noter({ t: "ecran", ref: section }); }, [section]);
  // Partie utilisée (une fois par jour) : sert à comparer ce que font les élèves qui achètent et les autres.
  const sousPartie = section === "cc" || section === "rs" ? path[1] : "";
  useEffect(() => { noterPartie(partie([section, sousPartie ?? ""])); }, [section, sousPartie]);
  // Première leçon, fiche ou sujet ouvert : l'élève a découvert l'app, on peut lui proposer d'installer.
  useEffect(() => { if (id && ["cours", "sujets", "oeuvres", "entrainement"].includes(section)) marquerDecouverte(); }, [section, id]);
  useScrollMemory(path.join("/"));

  let screen;
  switch (section) {
    case "accueil": screen = <AccueilScreen />; break;
    case "cours": screen = id ? <LeconScreen id={id} /> : <CoursScreen />; break;
    case "sujets": screen = id ? <SujetScreen num={id} /> : <SujetsScreen params={params} />; break;
    case "oeuvres": screen = id ? <OeuvreScreen id={id} params={params} /> : <OeuvresScreen params={params} />; break;
    case "outils": screen = <OutilsScreen />; break;
    case "langue": screen = id ? <LeconLangueScreen id={id} /> : <OutilsScreen />; break;
    case "carnet": screen = <CarnetScreen />; break;
    case "mes-fiches": screen = <MesFichesScreen />; break;
    case "entrainement": screen = id ? <AtelierScreen num={id} params={params} /> : <EntrainementScreen params={params} />; break;
    case "a-propos": screen = <AProposScreen />; break;
    case "cgu": screen = <CguScreen />; break;
    case "confidentialite": screen = <ConfidentialiteScreen />; break;
    case "acces": screen = <AccesScreen params={params} />; break;
    case "contact": screen = <ContactScreen params={params} />; break;
    case "defi": screen = <DefiScreen />; break;
    case "devoir": screen = <DevoirScreen />; break;
    case "devoirs": screen = <MesDevoirsScreen />; break;
    case "revisions": screen = <RevisionsScreen />; break;
    case "progres": case "parcours": screen = <ParcoursScreen params={params} />; break;
    case "collection": screen = <CollectionScreen />; break;
    case "cc": screen = <CommentaireScreen path={path} params={params} />; break;
    case "rs": screen = <ResumeScreen path={path} params={params} />; break;
    case "formation": screen = <FormationScreen path={path} params={params} />; break;
    case "duel": screen = <DuelScreen params={params} />; break;
    case "composa": screen = <ComposaScreen params={params} />; break;
    case "bac-blanc": screen = id ? <BacBlancScreen key={id} n={id} /> : <BacBlancAccueil />; break;
    case "mon-sujet": screen = <MonSujetScreen key={`${id}-${params.get("id") ?? ""}`} type={id} modifie={params.get("id") ?? ""} />; break;
    default: screen = <NotFound />;
  }

  return (
    <>
      <a class="skip-link" href="#contenu">Aller au contenu</a>
      <OfflineNotice />
      {screen}
      <BottomNav />
      <ToastHost />
      <InstallGuide />
      <DemandeNotifs />
      <DemandeAchat />
      <Bienvenue />
      <FinAcces />
      <AvantPayer />
      <PanneauMessages />
      <RepereMethode />
      <GuideAccueil />
      <RelancePaiement />
      <PremierChoix />
      <CommentPayer />
      <InstallGate />
    </>
  );
}
