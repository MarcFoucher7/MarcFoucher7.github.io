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
export const butCompetences: ButCompetence[] = [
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
