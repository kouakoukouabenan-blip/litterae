import type { ComponentChildren } from "preact";
import { Page } from "../components/Page";
import { PageHeader } from "../components/PageHeader";
import { Icon } from "../components/Icon";
import { useInstallAction } from "../components/Install";
import { FREE_SUBJECTS, FREE_WORKS, PRICE, PAYE, DUREE, DUREE_DEPUIS } from "../lib/access";
import { OEUVRES, SUJETS, NB_DETAILLEES } from "../lib/data";
import { LECONS } from "../lib/lecons";
import { CONTACT_EMAIL, EDITEUR, MISE_A_JOUR } from "../lib/site";
import { AchatLien } from "../components/Achat";
import { ReglageNotifs } from "../components/Annonces";
import { METHODES } from "../lib/methodes";

/** « la dissertation littéraire et le commentaire composé » : suit automatiquement les méthodes prêtes. */
function listeMethodes(pretes: boolean) {
  const noms = METHODES.filter(m => m.prete === pretes).map(m => m.nom.charAt(0).toLowerCase() + m.nom.slice(1));
  return noms.length > 1 ? `${noms.slice(0, -1).join(", ")} et ${noms[noms.length - 1]}` : noms[0] ?? "";
}

function Contact() {
  return CONTACT_EMAIL ? <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> : <>l'adresse indiquée sur la page de paiement</>;
}

function Legal({ title, eyebrow, children }: { title: string; eyebrow: string; children: ComponentChildren }) {
  return (
    <Page title={title} back="#/a-propos">
      <article class="reading">
        <PageHeader eyebrow={eyebrow} title={title}>Dernière mise à jour : {MISE_A_JOUR}.</PageHeader>
        <div class="prose legal">{children}</div>
      </article>
    </Page>
  );
}

export function AProposScreen() {
  const { installed, start } = useInstallAction();
  return (
    <Page title="À propos">
      <div class="reading reading-left">
        <PageHeader eyebrow="À propos" title="Ce que fait Litterae">
          Pour réussir tes épreuves écrites au bac, méthode par méthode.
        </PageHeader>
        <div class="prose">
          <h2 class="section-title">Plusieurs méthodes</h2>
          <p>Litterae t'accompagne aujourd'hui en {listeMethodes(true)}{listeMethodes(false) ? <>, et bientôt en {listeMethodes(false)}</> : null}. Chaque méthode a ses cours, ses exercices et ses sujets ; choisis la tienne avec le bouton en haut de l'écran. De nouvelles méthodes et de nouveaux contenus s'ajoutent au fil du temps.</p>

          <h2 class="section-title">Fonctionnalités</h2>
          <dl class="features">
            <dt><Icon name="menu_book" />Le cours de dissertation</dt>
            <dd>{LECONS.length} leçons pour passer du sujet à la conclusion : comprendre le sujet, rédiger l'introduction, le développement et la conclusion. Ta progression est retenue.</dd>
            <dt><Icon name="history_edu" />Les sujets corrigés de dissertation</dt>
            <dd>{SUJETS.length} sujets traités de bout en bout : thème, thèse, reformulation, plan dialectique, arguments illustrés, transition et conclusion. Filtre par orientation.</dd>
            <dt><Icon name="edit" />J'ai un devoir</dt>
            <dd>Colle le sujet donné en classe : l'appli t'aide à le comprendre (fonction de la littérature, thèmes, mots difficiles) et te propose des pistes de plan, des œuvres à citer et des sujets corrigés proches. Ce sont des pistes, pas une copie toute faite : c'est toi qui rédiges, avec tes mots.</dd>
            <dt><Icon name="local_library" />Le moteur de recherche d'œuvres</dt>
            <dd>{OEUVRES.length} œuvres, dont {NB_DETAILLEES} fiches détaillées (résumé complet, idées d'illustration, phrase d'exemple) ; les autres sont des fiches courtes pour repérer une œuvre par thème. Cherche par titre, auteur, thème ou mot-clé, puis combine les filtres : fonction littéraire, thème, genre, aire géographique, pays, idée d'argument.</dd>
            <dt><Icon name="inventory_2" />La boîte à outils</dt>
            <dd>Dictionnaire littéraire avec recherche (le sens des mots des sujets et leur fonction ; 10 mots gratuits, tout le dictionnaire avec l'accès complet), formules d'introduction, de transition et de conclusion à copier, connecteurs logiques, et plus de 100 arguments rangés par fonction avec leur explication et des exemples d'œuvres.</dd>
            <dt><Icon name="person" />Mon espace</dt>
            <dd>Ton carnet (œuvres enregistrées et notes personnelles, gardées sur ton appareil), ta clé d'accès et tes messages à l'auteur. Avec l'accès complet, ses réponses à tes questions arrivent ici.</dd>
            <dt><Icon name="wifi_off" />Sans connexion</dt>
            <dd>Une fois ouverte, Litterae reste consultable sans Internet.</dd>
          </dl>

          <h2 class="section-title">Accès gratuit et accès complet</h2>
          <p>Gratuit : une partie de chaque méthode. En dissertation littéraire : 5 leçons du cours au choix, la boîte à outils (avec 10 mots du dictionnaire au choix), les {FREE_SUBJECTS} premiers sujets corrigés et {FREE_WORKS} fiches d'œuvres au choix, plus une à chaque série de 7 jours d'affilée (la recherche dans toutes les œuvres reste libre).</p>
          <p>Accès complet : tout le contenu réservé de toutes les méthodes, avec ce qui s'y ajoute, pour {PRICE} {PAYE} par Mobile Money, et les réponses de l'auteur à tes questions directement dans l'application. Tu reçois une clé d'accès par e-mail, valable sur 2 appareils. <AchatLien label="Acheter une clé sur Chariow" /></p>

          {!installed && (
            <>
              <h2 class="section-title">Installer l'application</h2>
              <p>Litterae s'installe depuis le navigateur, sans Play Store ni App Store.</p>
              <button type="button" class="btn btn-primary align-start" onClick={start}><Icon name="install_mobile" size={20} />Installer Litterae</button>
            </>
          )}

          <ReglageNotifs />

          <h2 class="section-title">Informations</h2>
          <ul class="list list-compact">
            <li><a class="row" href="#/contact"><span class="row-body"><span class="row-title">Nous contacter</span><span class="meta">Une question, une leçon ou une œuvre à proposer, une erreur à signaler</span></span><Icon name="chevron_right" /></a></li>
            <li><a class="row" href="#/cgu"><span class="row-body"><span class="row-title">Conditions générales d'utilisation et de vente</span></span><Icon name="chevron_right" /></a></li>
            <li><a class="row" href="#/confidentialite"><span class="row-body"><span class="row-title">Confidentialité et données personnelles</span></span><Icon name="chevron_right" /></a></li>
          </ul>
          <p class="small muted">Litterae est conçue par Prof {EDITEUR}, auteur de « La dissertation littéraire, version simplifiée ».</p>
        </div>
      </div>
    </Page>
  );
}

export function CguScreen() {
  return (
    <Legal title="Conditions générales" eyebrow="Utilisation et vente">
      <h2 class="section-title">1. Objet</h2>
      <p>Les présentes conditions encadrent l'utilisation de Litterae, application web qui aide les élèves à préparer leurs épreuves écrites (dissertation littéraire, commentaire composé et autres méthodes ajoutées au fil du temps), et l'achat de son accès complet. Utiliser Litterae vaut acceptation de ces conditions.</p>

      <h2 class="section-title">2. Éditeur</h2>
      <p>Litterae est éditée à titre personnel par {EDITEUR}. Contact : <Contact />.</p>

      <h2 class="section-title">3. Contenu</h2>
      <p>Pour chaque méthode, Litterae propose des cours, des exercices et des sujets corrigés, des sujets d'entraînement, et des outils comme les résumés d'œuvres, le dictionnaire ou les formules de rédaction. De nouvelles méthodes et de nouveaux contenus peuvent s'ajouter : ces conditions s'appliquent aussi à eux. Ces contenus sont une aide à l'apprentissage : ils ne remplacent ni l'enseignement de ton professeur ni la lecture des œuvres. Les résumés et corrigés sont rédigés avec soin mais peuvent contenir des erreurs ; tu peux les signaler depuis la page <a href="#/contact?sujet=erreur">Contact</a>.</p>

      <h2 class="section-title">4. Accès gratuit</h2>
      <p>Sans paiement, tu as accès à une partie du contenu de chaque méthode, signalée dans l'application. Par exemple, en dissertation littéraire : 5 leçons du cours et {FREE_WORKS} fiches d'œuvres de ton choix, la boîte à outils et les {FREE_SUBJECTS} premiers sujets corrigés. Les contenus gratuits au choix sont comptés sur ton appareil. L'éditeur peut faire évoluer le contenu de l'accès gratuit.</p>

      <h2 class="section-title">5. Accès complet</h2>
      {DUREE ? (
        <>
          <p>L'accès complet coûte {PRICE} (francs CFA) et dure {DUREE} à partir du jour de l'achat. Pendant ce temps, il ouvre tout le contenu réservé de Litterae, toutes méthodes confondues, y compris les contenus ajoutés en cours de route. Si un jour un nouveau service était vendu à part, ce serait clairement indiqué avant tout achat.</p>
          <p>La date de fin est indiquée dans l'application (Mon espace, puis Accès complet). À cette date, l'application repasse en version gratuite : ce que tu as écrit et enregistré sur ton appareil reste. Pour continuer, tu achètes une nouvelle clé ; si tu le fais avant la fin, les jours qui te restaient s'ajoutent à la nouvelle clé, sur le même appareil.</p>
          <p>Les clés achetées avant le {DUREE_DEPUIS} gardent leur accès sans limite de durée, comme prévu au moment de leur achat.</p>
        </>
      ) : (
        <p>L'accès complet coûte {PRICE} (francs CFA), payés une seule fois. Il ouvre tout le contenu réservé de Litterae, toutes méthodes confondues, y compris les contenus ajoutés par la suite, pour la durée de vie du service. Si un jour un nouveau service était vendu à part, ce serait clairement indiqué avant tout achat, et ce que tu as déjà payé resterait ouvert.</p>
      )}
      <p>L'accès complet permet aussi de poser des questions à l'auteur depuis la page Contact et de recevoir la réponse dans l'application. L'auteur répond dès qu'il le peut, sans délai garanti ; il ne rédige pas les devoirs à la place des élèves et peut ne pas répondre à un message irrespectueux ou hors sujet.</p>
      <p>Le paiement se fait par Mobile Money (Wave, Orange Money, MTN MoMo, Moov Money) via la plateforme Chariow, qui traite la transaction. Litterae ne voit ni ne conserve tes codes de paiement. <AchatLien label="Page d'achat sur Chariow" /></p>
      <p>Après le paiement, Chariow t'envoie par e-mail une clé d'accès personnelle. Elle s'active sur 2 appareils au maximum. Une clé partagée publiquement ou utilisée frauduleusement peut être désactivée.</p>
      <p>Le contenu étant numérique et disponible immédiatement, il n'y a pas de remboursement une fois l'accès activé, sauf si l'accès ne fonctionne pas et que le problème ne peut pas être résolu : écris alors à l'adresse de contact.</p>

      <h2 class="section-title">6. Usage personnel</h2>
      <p>L'accès est personnel. Les contenus de Litterae sont protégés par le droit d'auteur : tu peux les lire, les citer et t'en servir pour tes devoirs, mais pas les copier en masse, les revendre ni les republier ailleurs.</p>

      <h2 class="section-title">7. Disponibilité</h2>
      <p>L'éditeur fait son possible pour que Litterae reste accessible, sans pouvoir garantir l'absence d'interruption. Le contenu déjà ouvert reste consultable hors connexion.</p>

      <h2 class="section-title">8. Modification des conditions</h2>
      <p>Ces conditions peuvent évoluer. La date de mise à jour figure en haut de cette page. Les conditions applicables à un achat sont celles en vigueur au jour du paiement.</p>

      <h2 class="section-title">9. Droit applicable</h2>
      <p>Ces conditions sont soumises au droit ivoirien. En cas de désaccord, une solution amiable est recherchée en priorité.</p>
    </Legal>
  );
}

export function ConfidentialiteScreen() {
  return (
    <Legal title="Confidentialité" eyebrow="Données personnelles">
      <h2 class="section-title">En bref</h2>
      <p>Litterae ne te demande pas de créer de compte. Ta progression, ton carnet et tes notes restent sur ton appareil. Si tu achètes l'accès complet, ton nom, ton adresse e-mail et ton numéro de téléphone donnés à Chariow servent uniquement à t'envoyer ta clé, à te la redonner si tu la perds et à t'aider en cas de problème.</p>

      <h2 class="section-title">Ce qui est gardé sur ton appareil</h2>
      <ul class="bullets">
        <li>La méthode choisie, les leçons que tu as lues, tes exercices, brouillons et ateliers, et ta progression dans les formations.</li>
        <li>Les œuvres enregistrées et tes notes personnelles.</li>
        <li>Les leçons, fiches d'œuvres et mots du dictionnaire ouverts gratuitement.</li>
        <li>Ton choix concernant l'installation de l'application.</li>
        <li>Si tu as acheté l'accès complet : ta clé d'accès, ton nom tel que tu l'as donné à Chariow (pour t'accueillir par ton prénom), le contenu débloqué et un identifiant anonyme de l'appareil.</li>
      </ul>
      <p>Ces informations sont stockées dans ton navigateur. Elles ne sont envoyées à personne, sauf les statistiques anonymes décrites plus bas. Si tu effaces les données du navigateur, elles sont supprimées.</p>

      <h2 class="section-title">Hébergement</h2>
      <p>Le site est hébergé par GitHub Pages (GitHub, Inc.) et notre serveur par Cloudflare. Leurs ordinateurs se trouvent hors de Côte d'Ivoire, surtout en Europe et aux États-Unis : les informations décrites sur cette page y sont donc gardées. Comme tout hébergeur, GitHub et Cloudflare peuvent enregistrer des données techniques de connexion, comme l'adresse IP, pour la sécurité du service.</p>

      <h2 class="section-title">Paiement</h2>
      <p>Le paiement se fait sur la plateforme Chariow, qui recueille ton nom, ton adresse e-mail et ton numéro de téléphone. Ces informations sont visibles par l'auteur de Litterae, dans son espace Chariow et dans le tableau de bord de Litterae. Elles servent uniquement à :</p>
      <ul class="bullets">
        <li>t'envoyer ta clé d'accès ;</li>
        <li>te redonner ta clé si tu la perds ou ne la retrouves pas (par e-mail ou WhatsApp) ;</li>
        <li>te contacter en cas de problème avec ton achat, ou pour répondre à tes questions.</li>
      </ul>
      <p>Elles ne sont ni vendues, ni données à quelqu'un d'autre, ni utilisées pour de la publicité. Notre serveur en garde une copie pour retrouver ta clé plus vite. Si c'est un parent qui a payé, ce sont ses informations à lui qui sont utilisées. Tu peux demander à tout moment que ces informations soient effacées de notre côté (voir « Tes droits »).</p>

      <h2 class="section-title">Vérification des clés</h2>
      <p>Quand tu saisis ta clé, elle est envoyée avec l'identifiant anonyme de ton appareil à notre serveur (hébergé par Cloudflare), qui la vérifie auprès de Chariow et renvoie le nom donné lors de l'achat, gardé seulement sur ton appareil. La clé est ensuite revérifiée environ une fois par semaine. Aucune autre information n'est transmise.</p>

      <h2 class="section-title">Statistiques anonymes</h2>
      <p>Pour savoir ce qui est utile aux élèves, Litterae envoie à notre serveur des chiffres anonymes : un identifiant tiré au hasard pour ton appareil, le type d'appareil (Android, iPhone ou ordinateur), si l'application est installée, l'heure d'arrivée, le pays et la ville approximatifs de la connexion (comptés seulement en totaux, sans être reliés à ton appareil), les parties, fiches d'œuvres, sujets, leçons et mots du dictionnaire ouverts, les mots tapés dans les recherches, les contenus réservés affichés et les touches sur « Acheter », le type de contenu partagé (leçon, fiche, sujet ou mot), le rang des fiches, leçons et mots gratuits ouverts sans clé (par exemple « 3e fiche gratuite »), les étapes de ton parcours (première fiche ouverte, 2 puis 6 fiches, sujet de l'atelier commencé, terminé ou envoyé, signalées une seule fois et comptées en totaux), les parties de l'application utilisées (comptées une fois par jour), et, une seule fois quand une clé est activée sur l'appareil, les parties déjà utilisées avant, le nombre de jours depuis la première ouverture et l'endroit où « Acheter » a été touché (gardés seulement en totaux, jamais enregistrés avec la clé ni avec l'identifiant de l'appareil), et les messages de l'accueil vus ou touchés. Aucun nom, aucune adresse e-mail, aucun numéro n'est envoyé. Ces chiffres sont gardés au plus 13 mois. Le site utilise aussi Cloudflare Web Analytics, qui compte les visites sans cookie et sans suivre les visiteurs d'un site à l'autre.</p>

      <h2 class="section-title">Messages envoyés depuis la page Contact</h2>
      <p>Quand tu écris depuis la page Contact, ton message est envoyé à notre serveur avec le prénom et le contact (WhatsApp ou e-mail) que tu choisis de laisser, la page concernée et le type d'appareil. Ils servent uniquement à lire ton message et à te répondre. L'adresse de connexion n'est pas gardée : seule une empreinte illisible sert à bloquer les envois abusifs pendant une journée. Avec l'accès complet, le message est aussi relié à ta clé d'accès (et, si tu as accepté les notifications, à l'adresse technique de ton téléphone) pour que la réponse te parvienne dans l'application. Les messages sont supprimés au plus tard 13 mois après leur lecture.</p>

      <h2 class="section-title">Corrections dans « J'ai un devoir »</h2>
      <p>Quand tu corriges la fonction que l'appli a trouvée pour ton sujet, le texte du sujet, ce que l'appli avait lu et ta correction sont envoyés à notre serveur, sans ton nom, ta clé ni rien qui permette de te reconnaître. L'auteur de Litterae vérifie la bonne lecture, qui sert ensuite à tous les élèves qui tapent ce sujet. N'écris donc rien de personnel dans le sujet.</p>

      <h2 class="section-title">Photos de tes sujets</h2>
      <p>Quand tu prends en photo la feuille d'un sujet, la photo est lue sur ton téléphone : elle n'est ni envoyée à notre serveur, ni gardée. Seul le texte lu reste, sur ton appareil. Internet sert seulement à télécharger l'outil de lecture.</p>

      <h2 class="section-title">Notifications</h2>
      <p>Si tu acceptes les notifications, ton navigateur fournit une adresse technique d'envoi, gardée sur notre serveur pour t'envoyer les messages de Litterae, avec l'identifiant anonyme de l'appareil et le fait que tu as l'accès complet ou non (certains messages ne s'adressent qu'à l'un des deux groupes). Elle ne permet pas de t'identifier. Tu peux arrêter à tout moment depuis la page À propos ou les réglages du navigateur.</p>
      <p>Rappels : si tu ne reviens pas pendant 3 jours, Litterae peut te rappeler ce que tu faisais. Le texte du rappel est choisi sur ton téléphone, à partir de ce que tu y as ouvert ; notre serveur garde seulement la date à laquelle réveiller ton téléphone (repoussée à chaque visite), jamais ce que tu lis. Les suggestions « Pour toi » de l'accueil sont calculées de la même façon, sur ton téléphone. Tu peux couper les rappels depuis la page À propos.</p>
      <p>Ta progression (série de jours, objectif du jour, révisions, défis, niveau par étape) est aussi calculée et gardée sur ton téléphone. Notre serveur reçoit seulement des totaux anonymes : un objectif du jour atteint, un défi relevé, une séance de révision, une série de 3, 7, 14 ou 30 jours.</p>

      <h2 class="section-title">Publicité</h2>
      <p>Litterae n'affiche pas de publicité et ne transmet aucune donnée à des annonceurs.</p>

      <h2 class="section-title">Tes droits</h2>
      <p>Conformément à la loi ivoirienne n° 2013-450 relative à la protection des données à caractère personnel, tu peux demander l'accès, la rectification ou la suppression des données te concernant en écrivant à <Contact />.</p>
    </Legal>
  );
}
