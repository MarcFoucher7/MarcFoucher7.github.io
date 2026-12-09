import type { Localized } from '../i18n';

/** Niveau d'un apprentissage critique : non acquis, en cours, acquis. */
export type AcLevel = 'NA' | 'EC' | 'A';

/** Niveau et preuve d'un AC pour un semestre. */
export interface AcSemester {
  level: AcLevel;
  proof: Localized;
}

/** Apprentissage critique (AC) du référentiel BUT Informatique. */
export interface CriticalLearning {
  code: string;
  title: Localized;
  detail: Localized;
  s3: AcSemester;
  s4: AcSemester;
}

/** Trace (preuve) jointe à une compétence : document, capture ou lien. */
export interface ButTrace {
  title: Localized;
  /** Type affiché : « PDF, 21 p. », « Code source sur GitHub »… */
  kind: Localized;
  href: string;
}

/** Compétence du référentiel, avec ses AC. */
export interface ButCompetence {
  name: Localized;
  domain: Localized;
  intro: Localized;
  acs: CriticalLearning[];
  /** SAÉ, ressource ou stage qui porte la compétence (affiché si renseigné). */
  mainTrace?: Localized;
  /** Texte réflexif, un paragraphe par entrée (remplace la liste des preuves si renseigné). */
  justification?: Localized[];
  /** Traces jointes (affichées si renseignées). */
  traces?: ButTrace[];
}

/** Année présentée (un onglet par année ; seul le BUT 2 est renseigné pour l'instant). */
export const butYear = {
  label: { fr: 'BUT 2', en: 'BUT 2' },
  period: '2025-2026',
  semesters: ['S3', 'S4'],
} as const;

/**
 * Compétences du BUT Informatique et auto-évaluation des AC aux semestres 3 et 4.
 * Source : la page Dossier S3 (dossier/index.html), reprise telle quelle. À tenir synchronisé.
 * Affiché seulement sur /veillard/ (version destinée à l'équipe pédagogique).
 * TODO(Marc) : renseigner pour chaque compétence `mainTrace`, `justification` et `traces`,
 * puis ajouter le BUT 1 et le BUT 3 (S5) pour avoir un onglet par année.
 */
const competences: ButCompetence[] = [
  {
    name: { fr: 'Réaliser', en: 'Realize' },
    domain: { fr: "Développement d'applications", en: 'Application Development' },
    intro: {
      fr: 'Partir des exigences et aller jusqu’à une application complète.',
      en: 'From requirements to a complete application.',
    },
    acs: [
      {
        code: 'AC1',
        title: { fr: 'Spécifications', en: 'Specifications' },
        detail: {
          fr: 'Élaborer & implémenter les besoins fonctionnels.',
          en: 'Elaborate & implement functional needs.',
        },
        s3: {
          level: 'A',
          proof: {
            fr: 'Cahier des charges & User Stories (Projet Morpion)',
            en: 'Specs & User Stories (Tic-Tac-Toe Project)',
          },
        },
        s4: {
          level: 'A',
          proof: {
            fr: 'Conception et validation de cahier des charges technique',
            en: 'Design and validation of technical specifications',
          },
        },
      },
      {
        code: 'AC2',
        title: { fr: 'Accessibilité & Ergonomie', en: 'Accessibility & Ergonomics' },
        detail: {
          fr: 'Interface utilisateur, accessibilité.',
          en: 'User interface, accessibility.',
        },
        s3: {
          level: 'A',
          proof: {
            fr: 'Maquettes Figma (Projet Timeline)',
            en: 'Figma Mockups (Timeline Project)',
          },
        },
        s4: {
          level: 'A',
          proof: {
            fr: 'Prototypes interactifs avancés et tests utilisateurs',
            en: 'Advanced interactive prototypes and user testing',
          },
        },
      },
      {
        code: 'AC3',
        title: { fr: 'Bonnes Pratiques', en: 'Good Practices' },
        detail: { fr: 'Code propre, architecture, Git.', en: 'Clean code, architecture, Git.' },
        s3: {
          level: 'A',
          proof: {
            fr: 'Historique Git propre & Architecture MVC',
            en: 'Clean Git history & MVC Architecture',
          },
        },
        s4: {
          level: 'A',
          proof: {
            fr: 'Gitflow, Pull Requests et Code Review systématique',
            en: 'Gitflow, Pull Requests and systematic Code Review',
          },
        },
      },
      {
        code: 'AC4',
        title: { fr: 'Tests', en: 'Tests' },
        detail: { fr: 'Tests unitaires et intégration.', en: 'Unit tests and integration.' },
        s3: {
          level: 'EC',
          proof: {
            fr: "Tests unitaires JUnit (Début d'automatisation)",
            en: 'JUnit Unit Tests (Start of automation)',
          },
        },
        s4: {
          level: 'A',
          proof: {
            fr: 'Automatisation via pipeline CI/CD (GitLab CI/GitHub Actions)',
            en: 'Automation via CI/CD pipeline (GitLab CI/GitHub Actions)',
          },
        },
      },
    ],
  },
  {
    name: { fr: 'Optimiser', en: 'Optimize' },
    domain: { fr: 'Algorithmique', en: 'Algorithmics' },
    intro: {
      fr: 'Sélectionner les algorithmes adéquats pour répondre à un problème.',
      en: 'Select adequate algorithms to solve a problem.',
    },
    acs: [
      {
        code: 'AC1',
        title: { fr: 'Structures de données', en: 'Data Structures' },
        detail: { fr: 'Choisir List, Map, Set, Graph...', en: 'Choose List, Map, Set, Graph...' },
        s3: {
          level: 'A',
          proof: {
            fr: 'Comparaison ArrayList vs LinkedList (Projet Java)',
            en: 'ArrayList vs LinkedList comparison (Java Project)',
          },
        },
        s4: {
          level: 'A',
          proof: {
            fr: "Implémentation d'arbres et graphes pour optimisation",
            en: 'Implementation of trees and graphs for optimization',
          },
        },
      },
      {
        code: 'AC2',
        title: { fr: 'Algorithmes', en: 'Algorithms' },
        detail: { fr: 'Complexité et performance.', en: 'Complexity and performance.' },
        s3: {
          level: 'A',
          proof: {
            fr: 'Algorithme Minimax (IA Morpion)',
            en: 'Minimax Algorithm (Tic-Tac-Toe AI)',
          },
        },
        s4: {
          level: 'A',
          proof: {
            fr: 'Analyse et réduction de la complexité temporelle O(n)',
            en: 'Analysis and reduction of time complexity O(n)',
          },
        },
      },
      {
        code: 'AC3',
        title: { fr: 'Sécurisation Algo', en: 'Algo Security' },
        detail: { fr: 'Vérification des entrées.', en: 'Input verification.' },
        s3: {
          level: 'EC',
          proof: {
            fr: 'Gestion des exceptions et Try/Catch',
            en: 'Exception handling and Try/Catch',
          },
        },
        s4: {
          level: 'A',
          proof: {
            fr: 'Validation stricte des payloads et audit de sécurité',
            en: 'Strict payload validation and security audit',
          },
        },
      },
      {
        code: 'AC4',
        title: { fr: 'Éco-conception', en: 'Eco-design' },
        detail: { fr: 'Impact environnemental.', en: 'Environmental impact.' },
        s3: {
          level: 'EC',
          proof: { fr: 'Optimisation des boucles (Green IT)', en: 'Loop optimization (Green IT)' },
        },
        s4: {
          level: 'A',
          proof: {
            fr: 'Refactoring de code pour réduction de la dette technique/énergétique',
            en: 'Code refactoring to reduce technical/energy debt',
          },
        },
      },
    ],
  },
  {
    name: { fr: 'Administrer', en: 'Administer' },
    domain: { fr: 'Systèmes & Réseaux', en: 'Systems & Networks' },
    intro: {
      fr: 'Déployer des services dans une architecture réseau.',
      en: 'Deploy services within a network architecture.',
    },
    acs: [
      {
        code: 'AC1',
        title: { fr: 'Apps Communicantes', en: 'Communicating Apps' },
        detail: { fr: 'Sockets, API, Client-Serveur.', en: 'Sockets, API, Client-Server.' },
        s3: {
          level: 'EC',
          proof: { fr: 'Utilisation simple de Postman', en: 'Simple use of Postman' },
        },
        s4: {
          level: 'A',
          proof: {
            fr: "Développement et consommation d'une API RESTful",
            en: 'Development and consumption of a RESTful API',
          },
        },
      },
      {
        code: 'AC2',
        title: { fr: 'Déploiement', en: 'Deployment' },
        detail: { fr: 'Serveur, VM, Docker.', en: 'Server, VM, Docker.' },
        s3: {
          level: 'EC',
          proof: { fr: 'Déploiement local (WAMP/XAMPP)', en: 'Local deployment (WAMP/XAMPP)' },
        },
        s4: {
          level: 'A',
          proof: {
            fr: 'Déploiement conteneurisé via Docker sur VPS Linux',
            en: 'Containerized deployment via Docker on Linux VPS',
          },
        },
      },
      {
        code: 'AC3',
        title: { fr: 'Sécurité Réseau', en: 'Network Security' },
        detail: { fr: 'Pare-feu, TLS, Permissions.', en: 'Firewall, TLS, Permissions.' },
        s3: {
          level: 'EC',
          proof: {
            fr: 'Configuration basique de droits Linux',
            en: 'Basic Linux rights configuration',
          },
        },
        s4: {
          level: 'A',
          proof: {
            fr: 'Mise en place de certificats SSL/TLS et pare-feu (UFW)',
            en: 'Implementation of SSL/TLS certificates and firewall (UFW)',
          },
        },
      },
    ],
  },
  {
    name: { fr: 'Gérer', en: 'Manage' },
    domain: { fr: 'Bases de Données', en: 'Databases' },
    intro: {
      fr: 'Optimiser une BDD, interagir avec une app et sécuriser.',
      en: 'Optimize a DB, interact with an app and secure it.',
    },
    acs: [
      {
        code: 'AC1',
        title: { fr: 'Conception BDD', en: 'DB Design' },
        detail: { fr: 'MCD/MLD, Normalisation.', en: 'CDM/LDM, Normalization.' },
        s3: {
          level: 'A',
          proof: { fr: 'MCD Projet Robot Trading', en: 'CDM Robot Trading Project' },
        },
        s4: {
          level: 'A',
          proof: {
            fr: "Modélisation complexe avec contraintes d'intégrité fortes",
            en: 'Complex modeling with strong integrity constraints',
          },
        },
      },
      {
        code: 'AC2',
        title: { fr: 'SQL Avancé', en: 'Advanced SQL' },
        detail: { fr: 'Requêtes complexes, Jointures.', en: 'Complex queries, Joins.' },
        s3: {
          level: 'A',
          proof: {
            fr: 'Scripts SQL de création et analyse',
            en: 'Creation and analysis SQL scripts',
          },
        },
        s4: {
          level: 'A',
          proof: {
            fr: 'Procédures stockées, triggers et vues optimisées',
            en: 'Stored procedures, triggers and optimized views',
          },
        },
      },
      {
        code: 'AC3',
        title: { fr: 'Connexion App', en: 'App Connection' },
        detail: { fr: 'DAO, ORM, JDBC.', en: 'DAO, ORM, JDBC.' },
        s3: { level: 'A', proof: { fr: 'Pattern DAO en Java', en: 'DAO Pattern in Java' } },
        s4: {
          level: 'A',
          proof: {
            fr: "Intégration d'un ORM robuste (JPA/Hibernate, Prisma...)",
            en: 'Integration of a robust ORM (JPA/Hibernate, Prisma...)',
          },
        },
      },
      {
        code: 'AC4',
        title: { fr: 'Sécurité Données', en: 'Data Security' },
        detail: { fr: 'Injections SQL, Droits.', en: 'SQL Injections, Rights.' },
        s3: {
          level: 'EC',
          proof: { fr: 'Utilisation de PreparedStatements', en: 'Use of PreparedStatements' },
        },
        s4: {
          level: 'A',
          proof: {
            fr: "Système d'authentification (JWT), hashage fort des mots de passe",
            en: 'Authentication system (JWT), strong password hashing',
          },
        },
      },
    ],
  },
  {
    name: { fr: 'Conduire', en: 'Lead' },
    domain: { fr: 'Gestion de Projet', en: 'Project Management' },
    intro: {
      fr: 'Suivi de projet, besoins métiers et qualité.',
      en: 'Project tracking, business needs and quality.',
    },
    acs: [
      {
        code: 'AC1',
        title: { fr: 'Besoins Client', en: 'Client Needs' },
        detail: { fr: 'Reformulation, User Stories.', en: 'Reformulation, User Stories.' },
        s3: {
          level: 'A',
          proof: { fr: "Dossier d'analyse des besoins", en: 'Needs analysis file' },
        },
        s4: {
          level: 'A',
          proof: {
            fr: 'Gestion complète du Backlog Produit en équipe',
            en: 'Complete Product Backlog management in a team',
          },
        },
      },
      {
        code: 'AC2',
        title: { fr: 'Planification', en: 'Planning' },
        detail: { fr: 'Agile, Gantt, Suivi.', en: 'Agile, Gantt, Tracking.' },
        s3: {
          level: 'A',
          proof: { fr: 'Utilisation de Trello / Jira', en: 'Use of Trello / Jira' },
        },
        s4: {
          level: 'A',
          proof: {
            fr: 'Animation de cérémonies Scrum (Daily, Sprint Planning)',
            en: 'Facilitating Scrum ceremonies (Daily, Sprint Planning)',
          },
        },
      },
      {
        code: 'AC3',
        title: { fr: 'Communication', en: 'Communication' },
        detail: { fr: 'Comptes-rendus, Oral.', en: 'Reports, Oral.' },
        s3: {
          level: 'A',
          proof: { fr: 'Présentations orales de projets', en: 'Oral project presentations' },
        },
        s4: {
          level: 'A',
          proof: {
            fr: 'Pitch professionnel et documentation utilisateur finale',
            en: 'Professional pitch and final user documentation',
          },
        },
      },
      {
        code: 'AC4',
        title: { fr: 'Qualité', en: 'Quality' },
        detail: { fr: 'Indicateurs, Améliorations.', en: 'Indicators, Improvements.' },
        s3: {
          level: 'A',
          proof: { fr: 'Rétrospectives de fin de sprint', en: 'Sprint retrospectives' },
        },
        s4: {
          level: 'A',
          proof: {
            fr: 'Mise en place de métriques (SonarQube) et respect des conventions',
            en: 'Setup of metrics (SonarQube) and adherence to conventions',
          },
        },
      },
    ],
  },
  {
    name: { fr: 'Collaborer', en: 'Collaborate' },
    domain: { fr: "Travail d'équipe", en: 'Teamwork' },
    intro: {
      fr: 'Situer son rôle et ses missions au sein d’une équipe.',
      en: "Identify one's role and missions within a team.",
    },
    acs: [
      {
        code: 'AC1',
        title: { fr: "Rôle dans l'équipe", en: 'Role in team' },
        detail: {
          fr: 'Positionnement, Respect du cadre.',
          en: 'Positioning, Respect for framework.',
        },
        s3: {
          level: 'A',
          proof: {
            fr: 'Répartition claire des tâches (Scrum)',
            en: 'Clear task distribution (Scrum)',
          },
        },
        s4: {
          level: 'A',
          proof: {
            fr: 'Rôle de Scrum Master / Tech Lead sur un projet majeur',
            en: 'Role of Scrum Master / Tech Lead on a major project',
          },
        },
      },
      {
        code: 'AC2',
        title: { fr: 'Com. Groupe', en: 'Group Com.' },
        detail: {
          fr: "Partage d'infos, Signalement problèmes.",
          en: 'Info sharing, Problem reporting.',
        },
        s3: {
          level: 'A',
          proof: {
            fr: 'Participation active (Discord/Slack)',
            en: 'Active participation (Discord/Slack)',
          },
        },
        s4: {
          level: 'A',
          proof: {
            fr: 'Pair programming régulier et résolution de conflits Git complexes',
            en: 'Regular pair programming and resolving complex Git conflicts',
          },
        },
      },
      {
        code: 'AC3',
        title: { fr: 'Organisation perso', en: 'Personal Org' },
        detail: { fr: 'Délais, Priorités.', en: 'Deadlines, Priorities.' },
        s3: {
          level: 'A',
          proof: { fr: 'Respect des délais de rendu', en: 'Respect of submission deadlines' },
        },
        s4: {
          level: 'A',
          proof: {
            fr: "Capacité d'adaptation face aux changements de specs en cours de sprint",
            en: 'Adaptability to spec changes during a sprint',
          },
        },
      },
      {
        code: 'AC4',
        title: { fr: 'Attitude Pro', en: 'Pro Attitude' },
        detail: { fr: 'Constructif, Engagé.', en: 'Constructive, Committed.' },
        s3: {
          level: 'A',
          proof: {
            fr: 'Expérience professionnelle (Vente)',
            en: 'Professional experience (Sales)',
          },
        },
        s4: {
          level: 'A',
          proof: {
            fr: "Accompagnement et mentorat des autres membres de l'équipe",
            en: 'Coaching and mentoring other team members',
          },
        },
      },
    ],
  },
];

const REPORT: ButTrace = {
  title: { fr: 'Rapport de stage ALL4TEC', en: 'ALL4TEC internship report' },
  kind: { fr: 'PDF, 30 pages', en: 'PDF, 30 pages' },
  href: '/docs/rapport-stage-ebios-rm.pdf',
};
const LETTER: ButTrace = {
  title: { fr: 'Recommandation du tuteur', en: "Supervisor's recommendation" },
  kind: { fr: 'PDF, 1 page', en: 'PDF, 1 page' },
  href: '/docs/lettre-recommandation-all4tec.pdf',
};
const DEMO: ButTrace = {
  title: { fr: 'EBIOS RM, le jeu en ligne', en: 'EBIOS RM, the online game' },
  kind: { fr: 'Voir la démo en ligne', en: 'See the live demo' },
  href: 'https://ebios-lejeu.all4tec.net/',
};
const DOSSIER: ButTrace = {
  title: { fr: 'Dossier académique S3', en: 'S3 academic file' },
  kind: { fr: 'Auto-évaluation détaillée', en: 'Detailed self-assessment' },
  href: '/dossier/',
};

/**
 * Justifications rédigées à partir des preuves ci-dessus, du stage ALL4TEC et des projets
 * du portfolio. Les traces ne pointent que vers des documents publiés sur le site.
 */
const writeups: Pick<ButCompetence, 'mainTrace' | 'justification' | 'traces'>[] = [
  {
    mainTrace: {
      fr: 'Stage ALL4TEC (EBIOS RM en ligne), projet Timeline',
      en: 'ALL4TEC internship (online EBIOS RM), Timeline project',
    },
    justification: [
      {
        fr: 'En S3, j’ai appris à partir d’un besoin écrit : cahier des charges et user stories pour le Morpion, maquettes Figma pour Timeline, puis une architecture MVC et un historique Git lisible. Les tests restaient le point faible : quelques tests JUnit, encore lancés à la main.',
        en: 'In S3, I learned to start from a written need: specifications and user stories for Tic-tac-toe, Figma mock-ups for Timeline, then an MVC architecture and a readable Git history. Testing was the weak spot: a few JUnit tests, still run by hand.',
      },
      {
        fr: 'Le stage chez ALL4TEC a tout mis à l’échelle. J’ai développé en binôme l’adaptation en ligne du serious game EBIOS RM avec React, TypeScript et Colyseus, jusqu’à un MVP validé par l’entreprise. J’y ai travaillé en Gitflow avec pull requests et revue de code, et corrigé plus de 330 alertes ESLint pour remettre le projet aux standards.',
        en: 'The ALL4TEC internship scaled all of this up. Working in a pair, I built the online version of the EBIOS RM serious game with React, TypeScript and Colyseus, up to an MVP validated by the company. I worked with Gitflow, pull requests and code review, and fixed over 330 ESLint warnings to bring the project up to standard.',
      },
      {
        fr: 'C’est aussi en S4 que les tests sont devenus automatiques, lancés par une pipeline CI/CD à chaque push. Je considère aujourd’hui les quatre AC comme acquis : je sais mener une application de l’expression du besoin jusqu’à une version testée et livrée.',
        en: 'S4 is also when testing became automatic, run by a CI/CD pipeline on every push. I now consider all four ACs acquired: I can take an application from the initial need to a tested, delivered version.',
      },
    ],
    traces: [REPORT, DEMO],
  },
  {
    mainTrace: {
      fr: 'IA Minimax du Morpion, stage ALL4TEC',
      en: 'Tic-tac-toe Minimax AI, ALL4TEC internship',
    },
    justification: [
      {
        fr: 'Mon premier vrai travail d’algorithmique a été l’IA du Morpion : un Minimax qui explore l’arbre des coups. En parallèle, j’ai comparé ArrayList et LinkedList en Java pour comprendre l’effet du choix de structure sur les performances.',
        en: 'My first real algorithmic work was the Tic-tac-toe AI: a Minimax exploring the game tree. Alongside it, I compared ArrayList and LinkedList in Java to understand how the choice of structure affects performance.',
      },
      {
        fr: 'En S4, je suis passé aux arbres et aux graphes et à l’analyse de complexité pour ramener des traitements en temps linéaire. Côté sécurité, je ne me contente plus des try/catch : toutes les données reçues sont validées strictement avant d’être utilisées.',
        en: 'In S4, I moved on to trees, graphs and complexity analysis to bring processing down to linear time. On security, I no longer stop at try/catch: all incoming data is strictly validated before use.',
      },
      {
        fr: 'L’éco-conception est l’AC sur lequel j’ai le plus progressé. Au départ, je me limitais à optimiser des boucles ; aujourd’hui, je refactorise pour réduire la dette technique, ce qui allège aussi le code à exécuter. Le nettoyage du projet EBIOS RM pendant le stage en est l’exemple le plus concret.',
        en: 'Eco-design is the AC where I progressed the most. At first I only optimised loops; now I refactor to reduce technical debt, which also lightens the code that runs. Cleaning up the EBIOS RM project during the internship is the most concrete example.',
      },
    ],
    traces: [REPORT],
  },
  {
    mainTrace: {
      fr: 'API REST et déploiement Docker sur VPS, stage ALL4TEC',
      en: 'REST API and Docker deployment on a VPS, ALL4TEC internship',
    },
    justification: [
      {
        fr: 'C’est la compétence où je partais de plus loin : en S3, j’utilisais Postman pour tester des API sans en concevoir, je déployais seulement en local avec WAMP ou XAMPP et je ne connaissais que les droits Linux de base. Je l’avais noté comme ma principale faiblesse, avec un plan de remédiation sur les réseaux.',
        en: 'This is the skill where I started furthest behind: in S3, I used Postman to test APIs without designing any, only deployed locally with WAMP or XAMPP, and only knew basic Linux permissions. I had flagged it as my main weakness, with a networking remediation plan.',
      },
      {
        fr: 'En S4, j’ai développé et consommé une API RESTful, puis déployé une application conteneurisée avec Docker sur un VPS Linux, protégé par un certificat TLS et un pare-feu UFW. Le stage m’a fait travailler sur une application communicante en temps réel : synchronisation par WebSockets avec Colyseus et reconnexion des joueurs après un rafraîchissement de page.',
        en: 'In S4, I built and consumed a RESTful API, then deployed a containerised application with Docker on a Linux VPS, secured with a TLS certificate and a UFW firewall. The internship had me work on a real-time networked application: WebSocket synchronisation with Colyseus and player reconnection after a page refresh.',
      },
    ],
    traces: [DEMO, REPORT],
  },
  {
    mainTrace: {
      fr: 'Projet Robot Trading, pattern DAO en Java',
      en: 'Trading Robot project, DAO pattern in Java',
    },
    justification: [
      {
        fr: 'En S3, j’ai conçu le MCD du projet Robot Trading, écrit les scripts SQL de création et d’analyse, puis relié la base à l’application Java avec le pattern DAO. Les PreparedStatements protégeaient déjà des injections, mais je n’avais pas encore pensé la sécurité des données dans son ensemble.',
        en: 'In S3, I designed the data model of the Trading Robot project, wrote the SQL creation and analysis scripts, then connected the database to the Java application with the DAO pattern. Prepared statements already protected against injections, but I had not yet thought about data security as a whole.',
      },
      {
        fr: 'En S4, j’ai modélisé des bases plus complexes avec des contraintes d’intégrité fortes, déplacé une partie de la logique dans des procédures stockées, des triggers et des vues, et utilisé un ORM plutôt que du SQL écrit à la main. J’ai aussi mis en place une authentification par JWT avec un hachage fort des mots de passe : l’AC sécurité, encore en cours en S3, est maintenant acquis.',
        en: 'In S4, I modelled more complex databases with strong integrity constraints, moved part of the logic into stored procedures, triggers and views, and used an ORM instead of hand-written SQL. I also set up JWT authentication with strong password hashing: the security AC, still in progress in S3, is now acquired.',
      },
    ],
    traces: [DOSSIER],
  },
  {
    mainTrace: {
      fr: 'Stage ALL4TEC (GitLab, Tuleap), projets en Scrum',
      en: 'ALL4TEC internship (GitLab, Tuleap), Scrum projects',
    },
    justification: [
      {
        fr: 'Dès le S3, mes projets de groupe suivaient un cadre agile : dossier d’analyse des besoins, tableau Trello ou Jira, présentations orales et rétrospectives à la fin de chaque sprint.',
        en: 'From S3, my group projects followed an agile framework: a needs analysis file, a Trello or Jira board, oral presentations and retrospectives at the end of each sprint.',
      },
      {
        fr: 'En S4, j’ai pris plus de responsabilités : gestion du backlog en équipe, animation des cérémonies Scrum, et suivi de la qualité avec SonarQube et des conventions de code partagées. Pendant le stage, le suivi passait par GitLab et Tuleap. Mon tuteur souligne dans sa recommandation que j’ai participé à toutes les étapes, de l’analyse des besoins à la mise en production, en partageant mes avancées et en sollicitant les retours de l’équipe.',
        en: 'In S4, I took on more responsibility: team backlog management, running the Scrum ceremonies, and quality tracking with SonarQube and shared code conventions. During the internship, tracking went through GitLab and Tuleap. My supervisor points out in his recommendation that I took part in every stage, from needs analysis to production release, sharing my progress and asking for the team’s feedback.',
      },
    ],
    traces: [LETTER, REPORT],
  },
  {
    mainTrace: {
      fr: 'Stage ALL4TEC en binôme, cinq ans de vente',
      en: 'ALL4TEC internship in a pair, five years in sales',
    },
    justification: [
      {
        fr: 'Avant l’IUT, j’ai passé cinq ans à vendre sur les marchés : être à l’heure, tenir un stand en autonomie et garder son calme face aux clients. C’est ce qui m’a permis de valider dès le S3 l’attitude professionnelle et le respect des délais.',
        en: 'Before university, I spent five years selling at markets: being on time, running a stall on my own and staying calm with customers. That is what let me validate professional attitude and deadlines as early as S3.',
      },
      {
        fr: 'En S4, mon rôle dans l’équipe a changé : Scrum Master et référent technique sur un projet, pair programming régulier, résolution des conflits Git les plus délicats et accompagnement des membres qui débutaient. Au stage, j’ai travaillé en binôme avec un autre stagiaire et avec le reste de l’équipe de développement ; mon tuteur relève mon écoute, ma capacité d’adaptation et les améliorations d’interface que j’ai proposées de moi-même.',
        en: 'In S4, my role in the team changed: Scrum Master and technical lead on a project, regular pair programming, untangling the trickiest Git conflicts and helping teammates who were starting out. At the internship, I worked in a pair with another intern and with the rest of the development team; my supervisor highlights my listening, my adaptability and the interface improvements I proposed on my own initiative.',
      },
    ],
    traces: [LETTER],
  },
];

/** Compétences, AC et justifications affichées sur /veillard/. */
export const butCompetences: ButCompetence[] = competences.map((c, i) => ({
  ...c,
  ...writeups[i],
}));
