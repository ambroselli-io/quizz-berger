/**
 * Who is in the race, who left it, and when.
 *
 * `candidates-answers.json` carries only `withdrawn` / `withdrawnAt`, because the API and the
 * Expo app need nothing else. The dated history, the quotes and the press links live here: they
 * feed the timeline of /qui-est-candidat-2027 and the /candidature/{slug} pages.
 *
 * Same rule as everywhere else on the site: no ideological label on anybody. An event says what
 * the person did and when ("annonce sa candidature", "renonce et soutient X"), nothing more.
 * Every event carries at least one press source, because a date without a source ages badly.
 *
 * `slug` must exist in `candidateSlugMap` (slugified pseudo). The build-time check in
 * `utils/candidacies.ts` fails loudly when a slug drifts.
 */

export type CandidacyStatus =
  /** Declared, and still running. */
  | 'declared'
  /** Was in the race, or was about to enter it, and gave up. Answers stay in the quiz. */
  | 'withdrawn'
  /** Quoted everywhere as a possible candidate, has not declared. */
  | 'potential';

export interface CandidacySource {
  /** Publication name, e.g. "Le Monde". */
  label: string;
  url: string;
  /** ISO day of publication when known. */
  date?: string;
}

export interface CandidacyEvent {
  /** ISO day ("2026-08-17"), or ISO month ("2025-03") when the press only gives the month. */
  date: string;
  type: 'declaration' | 'withdrawal' | 'step';
  /** One factual sentence, no label on the person. */
  label: string;
  sources: CandidacySource[];
}

export interface Candidacy {
  /** Slug of the candidate in `candidateSlugMap`. */
  slug: string;
  status: CandidacyStatus;
  /** Party or movement carrying the candidacy, as a display string. */
  movement: string;
  /** French needs it: "candidate", "elle a renoncé". Not derivable from a first name. */
  feminine?: boolean;
  /** Two or three factual sentences for the top of /candidature/{slug}. */
  summary: string;
  /** Words the person actually said, kept short. */
  quote?: { text: string; source: CandidacySource };
  events: CandidacyEvent[];
}

const WIKI: CandidacySource = {
  label: 'Wikipédia — Candidatures à la présidentielle 2027',
  url: 'https://fr.wikipedia.org/wiki/Candidatures_%C3%A0_l%27%C3%A9lection_pr%C3%A9sidentielle_fran%C3%A7aise_de_2027',
};

export const candidacies: Candidacy[] = [
  // --- Déclarés, par ordre de déclaration ---
  {
    slug: 'francois-asselineau',
    status: 'declared',
    movement: 'Union populaire républicaine',
    summary:
      "François Asselineau a annoncé dès le 31 août 2023, dans un entretien au Dauphiné libéré, qu'il se présenterait de nouveau. C'est la déclaration la plus ancienne de toute la campagne. Il avait déjà été candidat en 2017.",
    events: [
      {
        date: '2023-08-31',
        type: 'declaration',
        label: "Il annonce dans Le Dauphiné libéré qu'il sera de nouveau candidat.",
        sources: [WIKI],
      },
    ],
  },
  {
    slug: 'xavier-bertrand',
    status: 'declared',
    movement: 'Nous France',
    summary:
      "Xavier Bertrand a annoncé sa candidature le 3 février 2024 dans un entretien à Ouest-France, sans attendre la désignation des Républicains. Il a confirmé sa candidature à la rentrée de MEDEF le 27 août 2026, en refusant toute primaire à droite.",
    quote: {
      text: "J'ai bien l'intention d'être candidat en 2027.",
      source: {
        label: 'Ouest-France',
        url: 'https://www.ouest-france.fr/elections/presidentielle/entretien-xavier-bertrand-a-ouest-france-jai-bien-lintention-detre-candidat-en-2027-d8f5b8a0-c29d-11ee-af40-0572f37cda9b',
        date: '2024-02-03',
      },
    },
    events: [
      {
        date: '2024-02-03',
        type: 'declaration',
        label: "Il annonce sa candidature dans un entretien à Ouest-France.",
        sources: [
          {
            label: 'Ouest-France',
            url: 'https://www.ouest-france.fr/elections/presidentielle/entretien-xavier-bertrand-a-ouest-france-jai-bien-lintention-detre-candidat-en-2027-d8f5b8a0-c29d-11ee-af40-0572f37cda9b',
            date: '2024-02-03',
          },
        ],
      },
      {
        date: '2026-08-27',
        type: 'step',
        label: 'Il confirme sa candidature à la rentrée du MEDEF, en refusant toute primaire à droite.',
        sources: [
          {
            label: 'LCP',
            url: 'https://lcp.fr/actualites/2027-figure-de-la-droite-xavier-bertrand-confirme-qu-il-sera-candidat-a-l-election',
            date: '2026-08-27',
          },
          {
            label: 'La Libre',
            url: 'https://www.lalibre.be/international/europe/2026/08/27/un-pretendant-de-plus-a-la-presidence-de-la-republique-francaise-xavier-bertrand-lr-confirme-quil-sera-bien-candidat-a-lelection-presidentielle-SBDWBEGIIFCP7O3WCK3VVHAAZQ/',
            date: '2026-08-27',
          },
        ],
      },
    ],
  },
  {
    slug: 'edouard-philippe',
    status: 'declared',
    movement: 'Horizons',
    summary:
      "Édouard Philippe a annoncé sa candidature le 3 septembre 2024 dans Le Point, presque trois ans avant le scrutin. Gérald Darmanin et Laurent Wauquiez se sont depuis rangés derrière lui. Début novembre 2026, il a réaffirmé son refus d'une primaire de la droite et du centre, renvoyant à février le choix entre candidats déclarés, face à la relance de l'idée par Bruno Retailleau.",
    quote: {
      text: 'Je serai candidat à la prochaine élection présidentielle.',
      source: {
        label: 'Le Point',
        url: 'https://www.lepoint.fr/politique/exclusif-edouard-philippe-je-serai-candidat-a-la-prochaine-election-presidentielle-03-09-2024-2569359_20.php',
        date: '2024-09-03',
      },
    },
    events: [
      {
        date: '2024-09-03',
        type: 'declaration',
        label: "Il annonce sa candidature dans un entretien au Point.",
        sources: [
          {
            label: 'Le Point',
            url: 'https://www.lepoint.fr/politique/exclusif-edouard-philippe-je-serai-candidat-a-la-prochaine-election-presidentielle-03-09-2024-2569359_20.php',
            date: '2024-09-03',
          },
        ],
      },
      {
        date: '2026-07-01',
        type: 'step',
        label: 'Laurent Wauquiez renonce à se présenter et lui apporte son soutien.',
        sources: [
          {
            label: 'AFP / Orange Actualités',
            url: 'https://actu.orange.fr/politique/presidentielle-2027-laurent-wauquiez-invite-bruno-retailleau-a-se-retirer-et-apporte-son-soutien-a-edouard-philippe-magic-CNT000002qhxbJ.html',
            date: '2026-07-01',
          },
        ],
      },
      {
        date: '2026-08-17',
        type: 'step',
        label: 'Gérald Darmanin renonce à se présenter et lui apporte son soutien.',
        sources: [
          {
            label: 'Le JDD',
            url: 'https://www.lejdd.fr/politique/ne-pas-rajouter-de-la-division-darmanin-renonce-a-se-presenter-en-2027-et-se-range-derriere-philippe-181314',
            date: '2026-08-17',
          },
        ],
      },
      {
        date: '2026-11-01',
        type: 'step',
        label:
          "Il réaffirme sur TF1 que la primaire de la droite et du centre « n'aura pas lieu » et renvoie à février le choix entre candidats déclarés.",
        sources: [
          {
            label: 'France 24',
            url: 'https://www.france24.com/fr/info-en-continu/20261104-primaire-%C3%A0-droite-et-au-centre-retailleau-remet-la-pression-sur-philippe',
            date: '2026-11-04',
          },
        ],
      },
      {
        date: '2026-11-30',
        type: 'step',
        label: "Au dîner organisé par Gérard Larcher avec Gabriel Attal, David Lisnard et Bruno Retailleau, il redit son refus d'une primaire mais accepte le principe de débats entre les quatre.",
        sources: [
          {
            label: 'Sud Radio (AFP)',
            url: 'https://www.sudradio.fr/societe/presidentielle-les-divergences-demeurent-deplore-larcher-hote-des-candidats-de-la-droite-et-du-centre',
            date: '2026-12-01',
          },
        ],
      },
    ],
  },
  {
    slug: 'nicolas-dupont-aignan',
    status: 'declared',
    movement: 'Debout la France',
    summary:
      "Nicolas Dupont-Aignan a annoncé sa candidature le 8 mars 2025, devant les militants de Debout la France réunis à Yerres. C'est sa quatrième campagne présidentielle, après 2012, 2017 et 2022. Il a officialisé sa candidature le 19 septembre 2026 lors de la Fête de la Liberté à Yerres, avec un discours centré sur la sortie de l'Union européenne (Frexit).",
    events: [
      {
        date: '2025-03-08',
        type: 'declaration',
        label: "Il annonce sa candidature lors d'une réunion publique à Yerres.",
        sources: [
          {
            label: 'Le Figaro',
            url: 'https://www.lefigaro.fr/politique/nicolas-dupont-aignan-se-declare-candidat-a-la-prochaine-election-presidentielle-20250308',
            date: '2025-03-08',
          },
          {
            label: 'franceinfo',
            url: 'https://www.francetvinfo.fr/politique/nicolas-dupont-aignan/le-souverainiste-nicolas-dupont-aignan-se-lance-pour-la-4e-fois-dans-la-course-a-l-elysee_7118136.html',
            date: '2025-03-08',
          },
        ],
      },
      {
        date: '2026-09-19',
        type: 'step',
        label:
          "Il officialise sa candidature lors de la Fête de la Liberté à Yerres, avec un discours centré sur la sortie de l'Union européenne (Frexit).",
        sources: [
          {
            label: 'Le JDD',
            url: 'https://www.lejdd.fr/politique/presidentielle-nicolas-dupont-aignan-officialise-sa-candidature-et-fait-le-pari-du-frexit-183876',
            date: '2026-09-19',
          },
          {
            label: 'franceinfo',
            url: 'https://www.franceinfo.fr/politique/nicolas-dupont-aignan/je-serai-le-seul-candidat-qui-propose-de-sortir-de-l-union-europeenne-dit-nicolas-dupont-aignan-qui-se-lance-dans-sa-quatrieme-campagne-presidentielle_8201024.html',
            date: '2026-09-19',
          },
        ],
      },
    ],
  },
  {
    slug: 'marine-tondelier',
    feminine: true,
    status: 'withdrawn',
    movement: 'Les Écologistes',
    summary:
      "Marine Tondelier s'est déclarée le 22 octobre 2025. Après l'abandon de la primaire, les adhérents des Écologistes ont validé à 65 % une candidature autonome, qu'elle porte. Le conseil fédéral du parti a cependant reporté le choix final au 13 décembre 2026 : un vote des adhérents tranchera alors entre sa candidature autonome et un soutien à un candidat extérieur au parti. Elle a critiqué la victoire de Raphaël Glucksmann à la primaire socialiste et démocratique le 11 octobre 2026, lui reprochant d'avoir refusé toute primaire élargie à l'ensemble de la gauche et des écologistes. Le 26 octobre 2026, elle a néanmoins ouvert la porte à un retrait en sa faveur « s'il y a un chemin de victoire » à gauche, à quatre conditions. Le 18 novembre 2026, sur France 2, elle s'est dite « prête » à travailler à une « coalition » autour de la candidature de Jean-Luc Mélenchon, après une semaine de négociations avec La France insoumise ; le 30 novembre, au journal de 20 heures de France 2, elle a annoncé un accord de « coalition gouvernementale, programmatique et législative » avec La France insoumise et appelé à faire campagne pour Jean-Luc Mélenchon. Selon l'AFP, l'accord prévoit 95 circonscriptions pour Les Écologistes aux prochaines législatives. Elle se retire ainsi de la course au profit de Jean-Luc Mélenchon. Le 13 décembre 2026, les adhérents des Écologistes ont approuvé l'accord à 67 % des suffrages exprimés, avec une participation de 75 %, plutôt qu'une candidature autonome du parti.",
    events: [
      {
        date: '2025-10-22',
        type: 'declaration',
        label: 'Elle annonce sa candidature à la présidentielle.',
        sources: [WIKI],
      },
      {
        date: '2026-07-09',
        type: 'step',
        label:
          "Les adhérents des Écologistes valident à 65,13 % le principe d'une candidature autonome.",
        sources: [
          {
            label: 'Public Sénat',
            url: 'https://www.publicsenat.fr/actualites/politique/presidentielle-2027-a-la-bellevilloise-faure-tondelier-ruffindans-les-sables-mouvants-de-la-primaire',
          },
        ],
      },
      {
        date: '2026-09-21',
        type: 'step',
        label:
          "Le conseil fédéral du parti adopte à 69,44 % une motion reportant au 13 décembre le choix entre sa candidature autonome et un soutien à un candidat extérieur ; elle reste investie jusqu'à ce vote.",
        sources: [
          {
            label: 'Public Sénat',
            url: 'https://www.publicsenat.fr/actualites/politique/presidentielle-2027-les-ecologistes-reportent-lheure-du-choix-a-decembre-marine-tondelier-toujours-en-lice',
            date: '2026-09-21',
          },
          {
            label: 'LCP',
            url: 'https://lcp.fr/actualites/candidature-a-la-presidentielle-pas-de-choix-definitif-des-ecologistes-avant-la-mi',
            date: '2026-09-21',
          },
        ],
      },
      {
        date: '2026-10-11',
        type: 'step',
        label:
          "Elle réagit à la victoire de Raphaël Glucksmann à la primaire socialiste et démocratique en lui reprochant d'avoir fait « le choix du repli » en refusant toute primaire élargie à l'ensemble de la gauche et des écologistes.",
        sources: [
          {
            label: 'LCP',
            url: 'https://lcp.fr/actualites/victoire-de-raphael-glucksmann-a-la-primaire-socialiste-premieres-reactions-des',
            date: '2026-10-11',
          },
        ],
      },
      {
        date: '2026-10-26',
        type: 'step',
        label:
          "Elle n'exclut plus de retirer sa candidature au profit d'un autre candidat de gauche « s'il y a un chemin de victoire », posant quatre conditions : un accord de gouvernement, un accord aux législatives, un accord programmatique et un accord sur le dispositif de campagne.",
        sources: [
          {
            label: 'CNEWS',
            url: 'https://www.cnews.fr/france/2026-10-26/presidentielle-2027-marine-tondelier-evoque-son-retrait-sil-y-un-chemin-de',
            date: '2026-10-26',
          },
          {
            label: "L'Express via Orange",
            url: 'https://actu.orange.fr/politique/presidentielle-2027-marine-tondelier-evoque-la-possibilite-de-retirer-sa-candidature-l-express-via-6medias-CNT000002tosYK.html',
            date: '2026-10-26',
          },
        ],
      },
      {
        date: '2026-11-18',
        type: 'step',
        label:
          "Sur France 2, elle se dit « prête » à travailler à une « coalition » autour de la candidature de Jean-Luc Mélenchon, et demande une semaine de négociations avec La France insoumise ; les adhérents de son parti voteront du 10 au 13 décembre entre sa candidature et le soutien à un autre candidat.",
        sources: [
          {
            label: 'LCP',
            url: 'https://lcp.fr/actualites/presidentielle-2027-marine-tondelier-prete-a-une-coalition-autour-de-jean-luc-melenchon',
            date: '2026-11-18',
          },
        ],
      },
      {
        date: '2026-11-30',
        type: 'withdrawal',
        label:
          "Au journal de 20 heures de France 2, elle annonce un accord de coalition avec La France insoumise et appelle à faire campagne pour Jean-Luc Mélenchon. L'accord, qui prévoit 95 circonscriptions pour Les Écologistes aux législatives selon l'AFP, doit être validé par les adhérents du 10 au 13 décembre.",
        sources: [
          {
            label: 'Ouest-France',
            url: 'https://www.ouest-france.fr/politique/marine-tondelier/presidentielle-2027-lecologiste-marine-tondelier-annonce-un-accord-de-coalition-avec-jean-luc-melenchon-c80c6f9e-ece2-11f1-bb2d-c71dc7920c2a',
            date: '2026-11-30',
          },
          {
            label: 'Le Temps (AFP)',
            url: 'https://www.letemps.ch/monde/france/en-france-la-cheffe-des-ecologistes-marine-tondelier-annonce-un-accord-avec-jean-luc-melenchon',
            date: '2026-12-01',
          },
        ],
      },
      {
        date: '2026-12-13',
        type: 'step',
        label:
          "Les adhérents des Écologistes approuvent à 67 % des suffrages exprimés l'accord de coalition avec La France insoumise, avec une participation de 75 %. Le parti fera campagne pour Jean-Luc Mélenchon.",
        sources: [
          {
            label: 'LCP',
            url: 'https://lcp.fr/actualites/presidentielle-2027-les-ecologistes-approuvent-leur-accord-de-coalition-avec-la-france',
            date: '2026-12-13',
          },
        ],
      },
    ],
  },
  {
    slug: 'delphine-batho',
    feminine: true,
    status: 'declared',
    movement: 'Génération écologie',
    summary:
      "Delphine Batho a annoncé sa candidature le 25 novembre 2025, « pour reconstruire une écologie capable de gouverner ». Elle avait déjà participé à la primaire écologiste de 2021.",
    quote: {
      text: "Je suis candidate à l'élection présidentielle pour reconstruire une écologie capable de gouverner.",
      source: {
        label: "L'Obs",
        url: 'https://www.nouvelobs.com/politique/20251125.OBS110076/delphine-batho-je-suis-candidate-a-l-election-presidentielle-pour-reconstruire-une-ecologie-capable-de-gouverner.html',
        date: '2025-11-25',
      },
    },
    events: [
      {
        date: '2025-11-25',
        type: 'declaration',
        label: 'Elle annonce sa candidature à la présidentielle.',
        sources: [
          {
            label: "L'Obs",
            url: 'https://www.nouvelobs.com/politique/20251125.OBS110076/delphine-batho-je-suis-candidate-a-l-election-presidentielle-pour-reconstruire-une-ecologie-capable-de-gouverner.html',
            date: '2025-11-25',
          },
          {
            label: 'Ouest-France',
            url: 'https://www.ouest-france.fr/elections/presidentielle/delphine-batho-ancienne-ministre-de-lecologie-annonce-sa-candidature-a-la-presidentielle-2027-df964490-ca3e-11f0-a0e6-83b9718ad3c0',
            date: '2025-11-25',
          },
        ],
      },
    ],
  },
  {
    slug: 'nathalie-arthaud',
    feminine: true,
    status: 'declared',
    movement: 'Lutte ouvrière',
    summary:
      "Nathalie Arthaud a été désignée candidate de Lutte ouvrière le 8 décembre 2025. C'est sa quatrième campagne présidentielle, après 2012, 2017 et 2022.",
    events: [
      {
        date: '2025-12-08',
        type: 'declaration',
        label: 'Elle annonce sa candidature pour Lutte ouvrière.',
        sources: [
          {
            label: 'Le Monde',
            url: 'https://www.lemonde.fr/politique/article/2025/12/08/presidentielle-la-porte-parole-de-lutte-ouvriere-nathalie-arthaud-annonce-sa-candidature_6656468_823448.html',
            date: '2025-12-08',
          },
          {
            label: 'RFI',
            url: 'https://www.rfi.fr/fr/en-bref/20251208-pr%C3%A9sidentielle-2027-en-france-nathalie-arthaud-lutte-ouvri%C3%A8re-annonce-sa-candidature',
            date: '2025-12-08',
          },
        ],
      },
    ],
  },
  {
    slug: 'juan-branco',
    status: 'declared',
    movement: 'Les Ruches',
    summary:
      "Juan Branco a confirmé sa candidature en décembre 2025, sur Sud Radio puis dans un entretien à Thinkerview. Elle est portée par Les Ruches, un mouvement créé en 2024 et organisé en cellules locales.",
    events: [
      {
        date: '2025-12-19',
        type: 'declaration',
        label: 'Il confirme sa candidature sur Sud Radio, portée par Les Ruches.',
        sources: [
          {
            label: 'Sud Radio',
            url: 'https://www.sudradio.fr/sud-radio/lavocat-juan-branco-candidat-a-la-presidentielle',
          },
        ],
      },
    ],
  },
  {
    slug: 'jerome-guedj',
    status: 'withdrawn',
    movement: 'Parti socialiste',
    summary:
      "Jérôme Guedj a annoncé sa candidature le 5 février 2026 sur France Inter, d'abord hors primaire. Il a rejoint la primaire socialiste et démocratique d'octobre 2026, et fait partie des cinq candidats retenus pour cette primaire « Choisir 2027 » le 16 septembre 2026. Il y arrive cinquième et dernier le 11 octobre, avec 5,83 % des voix, la primaire étant remportée dès le premier tour par Raphaël Glucksmann.",
    events: [
      {
        date: '2026-02-05',
        type: 'declaration',
        label:
          "Il annonce sa candidature sur France Inter, hors primaire de la gauche unitaire.",
        sources: [WIKI],
      },
      {
        date: '2026-08-23',
        type: 'step',
        label: "Il rejoint la primaire socialiste et démocratique d'octobre.",
        sources: [WIKI],
      },
      {
        date: '2026-09-16',
        type: 'step',
        label:
          "La primaire « Choisir 2027 » valide la liste définitive des cinq candidats en lice, après l'exclusion de Philippe Brun et l'échec de Fabien Verdier à réunir assez de soutiens.",
        sources: [
          {
            label: 'France 24',
            url: 'https://www.france24.com/fr/france/20260916-france-primaire-socialiste-2027-dates-debats-television-candidats-raphael-glucksmann-olivier-faure-segolene-royal',
            date: '2026-09-16',
          },
          {
            label: 'LCP',
            url: 'https://lcp.fr/actualites/suspendu-du-ps-pour-des-accusations-de-violence-le-depute-philippe-brun-ne-participera',
            date: '2026-09-16',
          },
        ],
      },
      {
        date: '2026-10-09',
        type: 'step',
        label:
          "Le vote de la primaire est prolongé jusqu'au dimanche 11 octobre 18 heures après une cyberattaque visant la plateforme de vote.",
        sources: [
          {
            label: 'franceinfo',
            url: 'https://www.franceinfo.fr/elections/presidentielle/la-plateforme-de-vote-pour-la-primaire-socialiste-victime-d-une-cyberattaque-depuis-son-ouverture-annonce-la-commission-d-organisation_8229811.html',
            date: '2026-10-09',
          },
          {
            label: 'Clubic',
            url: 'https://www.clubic.com/actualite-633586-primaire-a-gauche-cyberattaque-oblige-a-prolonger-le-vote-jusqu-a-dimanche.html',
            date: '2026-10-09',
          },
        ],
      },
      {
        date: '2026-10-11',
        type: 'step',
        label:
          "Il arrive cinquième et dernier de la primaire socialiste et démocratique, avec 5,83 % des voix, remportée dès le premier tour par Raphaël Glucksmann.",
        sources: [
          {
            label: 'franceinfo',
            url: 'https://www.franceinfo.fr/politique/raphael-glucksmann/raphael-glucksmann-remporte-des-le-premier-tour-la-primaire-a-gauche_8232967.html',
            date: '2026-10-11',
          },
          {
            label: 'CNEWS',
            url: 'https://www.cnews.fr/france/2026-10-11/presidentielle-2027-resultats-du-premier-tour-de-la-primaire-socialiste-meeting',
            date: '2026-10-11',
          },
        ],
      },
      {
        date: '2026-10-11',
        type: 'withdrawal',
        label:
          "Il arrive cinquième de la primaire, remportée dès le premier tour par Raphaël Glucksmann, et dit qu'il continuera sa campagne « à la place » que le vainqueur « jugera utile ».",
        sources: [
          {
            label: 'Public Sénat',
            url: 'https://www.publicsenat.fr/actualites/politique/primaire-de-la-gauche-raphael-glucksmann-plie-le-match-et-remporte-le-scrutin-des-le-premier-tour-avec-66',
            date: '2026-10-11',
          },
          {
            label: 'LCP',
            url: 'https://lcp.fr/actualites/victoire-de-raphael-glucksmann-a-la-primaire-socialiste-premieres-reactions-des',
            date: '2026-10-11',
          },
        ],
      },
    ],
  },
  {
    slug: 'benoit-mathieu',
    status: 'declared',
    movement: 'Sans étiquette',
    summary:
      "Benoît Mathieu, ingénieur agronome de 27 ans devenu professeur de mathématiques contractuel, a quitté Chauffailles (Saône-et-Loire) à vélo le 30 mars 2026 pour sillonner la France à la rencontre des maires ruraux et réunir les 500 parrainages nécessaires à sa candidature. Sans étiquette, il finance seul sa campagne et refuse tout soutien de parti ou de lobby. Son programme porte sur la démocratie directe : référendum d'initiative citoyenne, conventions citoyennes tirées au sort et assemblée constituante citoyenne pour réécrire la Constitution.",
    quote: {
      text: 'Soit je deviens aigri, soit je fais quelque chose.',
      source: {
        label: 'France 3 Bourgogne-Franche-Comté',
        url: 'https://france3-regions.franceinfo.fr/bourgogne-franche-comte/saone-et-loire/je-vais-continuer-jusqu-au-bout-candidat-a-la-presidentielle-2027-il-parcourt-10-000-kilometres-a-velo-pour-recolter-les-parrainages-3338204.html',
      },
    },
    events: [
      {
        date: '2026-03-30',
        type: 'declaration',
        label:
          "Il quitte Chauffailles à vélo pour sillonner la France et réunir les 500 parrainages nécessaires à sa candidature.",
        sources: [
          {
            label: 'France 3 Bourgogne-Franche-Comté',
            url: 'https://france3-regions.franceinfo.fr/bourgogne-franche-comte/saone-et-loire/je-vais-continuer-jusqu-au-bout-candidat-a-la-presidentielle-2027-il-parcourt-10-000-kilometres-a-velo-pour-recolter-les-parrainages-3338204.html',
            date: '2026-03-30',
          },
        ],
      },
      {
        date: '2026-08',
        type: 'step',
        label: "Après avoir rencontré environ 150 maires, il a réuni une trentaine de parrainages.",
        sources: [
          {
            label: 'France 3 / franceinfo régions',
            url: 'https://france3-regions.franceinfo.fr/bourgogne-franche-comte/saone-et-loire/je-vais-continuer-jusqu-au-bout-candidat-a-la-presidentielle-2027-il-parcourt-10-000-kilometres-a-velo-pour-recolter-les-parrainages-3338204.html',
          },
        ],
      },
    ],
  },
  {
    slug: 'david-lisnard',
    status: 'declared',
    movement: 'Nouvelle Énergie',
    summary:
      "David Lisnard a dit vouloir « être de la compétition » dès ses vœux à la presse du 17 janvier 2025, dans le cadre d'une primaire de la droite. Faute de primaire, il a officialisé sa candidature le 31 mars 2026. Il tient son premier grand meeting de campagne à Lyon le 13 décembre 2026.",
    events: [
      {
        date: '2025-01-17',
        type: 'step',
        label: "Il annonce vouloir être candidat, dans le cadre d'une primaire de la droite.",
        sources: [
          {
            label: 'Le Parisien',
            url: 'https://www.leparisien.fr/politique/david-lisnard-sort-du-bois-pour-la-presidentielle-de-2027-je-serai-de-la-competition-17-01-2025-37ZNNHHB35HMRIH45QPRIA76AQ.php',
            date: '2025-01-17',
          },
        ],
      },
      {
        date: '2026-03-31',
        type: 'declaration',
        label: 'Il officialise sa candidature à la présidentielle.',
        sources: [WIKI],
      },
      {
        date: '2026-11-17',
        type: 'step',
        label:
          "Ses représentants et ceux de Gabriel Attal et de Bruno Retailleau s'accordent sur le principe d'une primaire à deux tours de la droite et du centre, en janvier, à laquelle Édouard Philippe reste convié.",
        sources: [
          {
            label: 'France 24',
            url: 'https://www.france24.com/fr/france/20261117-equipes-attal-retailleau-lisnard-avancent-sur-une-primaire-droite-centre-sans-edouard-philippe-presidentielle-2027-election-candidats-lr-nouvelle-energie-renaissance',
            date: '2026-11-18',
          },
        ],
      },
      {
        date: '2026-11-30',
        type: 'step',
        label: "Au dîner organisé par Gérard Larcher avec Gabriel Attal, Édouard Philippe et Bruno Retailleau, il refuse des débats qui ne seraient pas suivis d'une primaire.",
        sources: [
          {
            label: 'Sud Radio (AFP)',
            url: 'https://www.sudradio.fr/societe/presidentielle-les-divergences-demeurent-deplore-larcher-hote-des-candidats-de-la-droite-et-du-centre',
            date: '2026-12-01',
          },
        ],
      },
      {
        date: '2026-12-13',
        type: 'step',
        label: "Il tient son premier grand meeting de campagne à Lyon, où son équipe revendique 15 000 personnes.",
        sources: [
          {
            label: 'LCP',
            url: 'https://lcp.fr/actualites/a-lyon-david-lisnard-fait-le-plein-et-veut-faire-voler-en-eclats-le-scenario-d-un-duel',
            date: '2026-12-13',
          },
        ],
      },
    ],
  },
  {
    slug: 'bruno-retailleau',
    status: 'declared',
    movement: 'Les Républicains',
    summary:
      "Bruno Retailleau a été désigné candidat des Républicains le 19 avril 2026 par une consultation des adhérents. Laurent Wauquiez, qui le disait « candidat légitime », lui a demandé de se retirer deux mois et demi plus tard. Début novembre 2026, il a relancé l'idée d'une primaire pour désigner un candidat unique à droite et au centre, face au refus d'Édouard Philippe.",
    events: [
      {
        date: '2026-04-19',
        type: 'declaration',
        label: 'Il est désigné candidat par les adhérents des Républicains.',
        sources: [
          {
            label: 'Le Monde',
            url: 'https://www.lemonde.fr/politique/article/2026/04/19/presidentielle-2027-bruno-retailleau-designe-candidat-des-republicains-par-les-adherents-du-parti-au-cours-d-une-consultation_6681477_823448.html',
            date: '2026-04-19',
          },
          {
            label: 'Le Parisien',
            url: 'https://www.leparisien.fr/elections/presidentielle/la-radicalite-raisonnable-officiellement-candidat-de-lr-bruno-retailleau-au-pied-de-la-colline-presidentielle-19-04-2026-6V7M4VIWHRBVFNOVW2TDSC3DG4.php',
            date: '2026-04-19',
          },
        ],
      },
      {
        date: '2026-07-01',
        type: 'step',
        label:
          "Laurent Wauquiez lui demande de « savoir se retirer » et soutient Édouard Philippe.",
        sources: [
          {
            label: 'AFP / Orange Actualités',
            url: 'https://actu.orange.fr/politique/presidentielle-2027-laurent-wauquiez-invite-bruno-retailleau-a-se-retirer-et-apporte-son-soutien-a-edouard-philippe-magic-CNT000002qhxbJ.html',
            date: '2026-07-01',
          },
        ],
      },
      {
        date: '2026-11-04',
        type: 'step',
        label:
          "Il relance l'idée d'une primaire pour désigner un candidat unique à droite et au centre, face à Édouard Philippe, Gabriel Attal et David Lisnard, et propose trois « grands débats » en attendant.",
        sources: [
          {
            label: 'France 24',
            url: 'https://www.france24.com/fr/info-en-continu/20261104-primaire-%C3%A0-droite-et-au-centre-retailleau-remet-la-pression-sur-philippe',
            date: '2026-11-04',
          },
          {
            label: 'Ouest-France',
            url: 'https://www.ouest-france.fr/elections/presidentielle/presidentielle-2027-bruno-retailleau-relance-lidee-dune-primaire-a-droite-et-au-centre-3a72fa0a-d7ec-11f1-b736-5b9907ef0b5a',
            date: '2026-11-04',
          },
        ],
      },
      {
        date: '2026-11-05',
        type: 'step',
        label:
          "Il affirme que « les héritiers du macronisme » ne pourraient pas gagner une éventuelle primaire de la droite et du centre.",
        sources: [
          {
            label: 'France 24',
            url: 'https://www.france24.com/fr/info-en-continu/20261105-primaire-de-la-droite-et-du-centre-les-h%C3%A9ritiers-du-macronisme-ne-pourront-pas-la-gagner-affirme-retailleau',
            date: '2026-11-05',
          },
        ],
      },
      {
        date: '2026-11-17',
        type: 'step',
        label:
          "Ses représentants et ceux de Gabriel Attal et de David Lisnard s'accordent sur le principe d'une primaire à deux tours de la droite et du centre, en janvier, à laquelle Édouard Philippe reste convié.",
        sources: [
          {
            label: 'France 24',
            url: 'https://www.france24.com/fr/france/20261117-equipes-attal-retailleau-lisnard-avancent-sur-une-primaire-droite-centre-sans-edouard-philippe-presidentielle-2027-election-candidats-lr-nouvelle-energie-renaissance',
            date: '2026-11-18',
          },
        ],
      },
      {
        date: '2026-11-30',
        type: 'step',
        label: "Au dîner organisé par Gérard Larcher avec Gabriel Attal, David Lisnard et Édouard Philippe, aucun accord n'est trouvé sur le mode de départage.",
        sources: [
          {
            label: 'Sud Radio (AFP)',
            url: 'https://www.sudradio.fr/societe/presidentielle-les-divergences-demeurent-deplore-larcher-hote-des-candidats-de-la-droite-et-du-centre',
            date: '2026-12-01',
          },
        ],
      },
    ],
  },
  {
    slug: 'clara-egger',
    feminine: true,
    status: 'declared',
    movement: 'Solution démocratique',
    summary:
      "Clara Egger, enseignante-chercheuse en science politique, s'est déclarée le 20 avril 2026. Son programme tient en deux textes institutionnels — un RIC constituant et la démocratie directe communale — qu'elle s'engage à soumettre à référendum en octobre 2027. Elle avait déjà tenté de se présenter en 2022, sans réunir les 500 parrainages.",
    events: [
      {
        date: '2026-04-20',
        type: 'declaration',
        label: 'Elle annonce sa candidature pour Solution démocratique.',
        sources: [
          {
            label: 'Solution démocratique',
            url: 'https://solutiondemocratique.fr/presidentielle2027-annonce-candidature-clara-egger/',
            date: '2026-04-20',
          },
        ],
      },
    ],
  },
  {
    slug: 'jean-luc-melenchon',
    status: 'declared',
    movement: 'La France insoumise',
    summary:
      "Jean-Luc Mélenchon a annoncé sa candidature le 3 mai 2026 au journal de 20 heures de TF1. C'est sa quatrième campagne présidentielle. Le NPA-Anticapitaliste a renoncé à présenter un candidat pour le soutenir, Génération.s a rejoint sa campagne le 23 novembre 2026, et Marine Tondelier a annoncé le 30 novembre un accord de coalition entre Les Écologistes et La France insoumise pour le soutenir, soumis au vote des adhérents écologistes du 10 au 13 décembre. Le 7 novembre 2026, il a tenu au Bourget une convention revendiquant 20 000 participants pour présenter la nouvelle édition de son programme, « L'Avenir en commun ».",
    events: [
      {
        date: '2026-05-03',
        type: 'declaration',
        label: 'Il annonce sa candidature au journal de 20 heures de TF1.',
        sources: [
          {
            label: 'Le Monde',
            url: 'https://www.lemonde.fr/politique/article/2026/05/03/jean-luc-melenchon-annonce-etre-candidat-a-l-election-presidentielle-pour-la-quatrieme-fois-sur-une-ligne-toujours-plus-antisysteme_6685247_823448.html',
            date: '2026-05-03',
          },
        ],
      },
      {
        date: '2026-06-29',
        type: 'step',
        label:
          "Le NPA-Anticapitaliste renonce à présenter un candidat et annonce le soutenir.",
        sources: [
          {
            label: 'franceinfo',
            url: 'https://www.franceinfo.fr/elections/presidentielle/le-npa-anticapitaliste-renonce-a-presenter-un-candidat-a-l-election-presidentielle-2027-et-annonce-soutenir-jean-luc-melenchon_8084936.html',
            date: '2026-06-29',
          },
        ],
      },
      {
        date: '2026-11-07',
        type: 'step',
        label:
          "Il tient au Bourget une convention de 20 000 personnes revendiquées pour présenter la nouvelle édition de son programme, « L'Avenir en commun ».",
        sources: [
          {
            label: 'Euronews',
            url: 'https://fr.euronews.com/2026/11/07/jean-luc-melenchon-mise-sur-le-meeting-du-bourget-pour-imposer-son-programme-presidentiel',
            date: '2026-11-07',
          },
          {
            label: 'Public Sénat',
            url: 'https://www.publicsenat.fr/actualites/politique/il-est-lheure-de-tout-changer-au-bourget-lfi-met-en-scene-sa-nouvelle-france',
            date: '2026-11-07',
          },
        ],
      },
      {
        date: '2026-11-23',
        type: 'step',
        label:
          'Génération.s annonce rejoindre sa campagne, après un vote de ses adhérents à 85 %.',
        sources: [
          {
            label: 'Le Monde',
            url: 'https://www.lemonde.fr/election-presidentielle-2027/article/2026/11/23/presidentielle-2027-le-mouvement-generation-s-s-engage-dans-la-campagne-de-jean-luc-melenchon_6814385_6205049.html',
            date: '2026-11-23',
          },
        ],
      },
      {
        date: '2026-11-30',
        type: 'step',
        label:
          "Marine Tondelier annonce un accord de « coalition gouvernementale, programmatique et législative » entre Les Écologistes et La France insoumise pour soutenir sa candidature, qui doit encore être validé par les adhérents écologistes du 10 au 13 décembre.",
        sources: [
          {
            label: 'Ouest-France',
            url: 'https://www.ouest-france.fr/politique/marine-tondelier/presidentielle-2027-lecologiste-marine-tondelier-annonce-un-accord-de-coalition-avec-jean-luc-melenchon-c80c6f9e-ece2-11f1-bb2d-c71dc7920c2a',
            date: '2026-11-30',
          },
          {
            label: 'Le Temps (AFP)',
            url: 'https://www.letemps.ch/monde/france/en-france-la-cheffe-des-ecologistes-marine-tondelier-annonce-un-accord-avec-jean-luc-melenchon',
            date: '2026-12-01',
          },
        ],
      },
    ],
  },
  {
    slug: 'florian-philippot',
    status: 'declared',
    movement: 'Les Patriotes',
    summary:
      "Florian Philippot a annoncé sa candidature le 9 mai 2026 sur France 2. Il a dit être prêt à se retirer si une autre candidature « plus rassembleuse » sur sa ligne venait à émerger.",
    events: [
      {
        date: '2026-05-09',
        type: 'declaration',
        label: 'Il annonce sa candidature sur France 2.',
        sources: [
          {
            label: 'franceinfo',
            url: 'https://www.franceinfo.fr/elections/presidentielle/presidentielle-2027-le-souverainiste-florian-philippot-annonce-sa-candidature-a-l-elysee_7993346.html',
            date: '2026-05-09',
          },
          {
            label: 'BFMTV',
            url: 'https://www.bfmtv.com/politique/elections/presidentielle/presidentielle-2027-le-president-des-patriotes-florian-philippot-annonce-etre-candidat-a-l-elysee_AN-202605090155.html',
            date: '2026-05-09',
          },
        ],
      },
    ],
  },
  {
    slug: 'gabriel-attal',
    status: 'declared',
    movement: 'Renaissance',
    summary:
      "Gabriel Attal a officialisé sa candidature le 22 mai 2026 à Mur-de-Barrez, dans l'Aveyron, sous le slogan « La force d'agir ». Le 28 octobre 2026, il appelle à une « grande primaire des démocrates » pour désigner un candidat commun du centre et de la droite, ce qu'Édouard Philippe refuse. Le 14 décembre, il prend acte que cette primaire n'aura pas lieu et maintient sa candidature jusqu'au premier tour.",
    quote: {
      text: "J'ai décidé d'être candidat.",
      source: {
        label: 'Le Figaro',
        url: 'https://www.lefigaro.fr/politique/presidentielle-2027-j-ai-decide-d-etre-candidat-annonce-gabriel-attal-20260522',
        date: '2026-05-22',
      },
    },
    events: [
      {
        date: '2026-05-22',
        type: 'declaration',
        label: "Il officialise sa candidature lors d'un déplacement dans l'Aveyron.",
        sources: [
          {
            label: 'Le Monde',
            url: 'https://www.lemonde.fr/politique/article/2026/05/22/presidentielle-2027-gabriel-attal-officialise-sa-candidature-en-aveyron-en-esperant-s-eloigner-de-l-heritage-d-emmanuel-macron_6692277_823448.html',
            date: '2026-05-22',
          },
          {
            label: 'RTL',
            url: 'https://www.rtl.fr/actu/politique/presidentielle-2027-gabriel-attal-officialise-sa-candidature-a-l-election-presidentielle-7900637844',
            date: '2026-05-22',
          },
        ],
      },
      {
        date: '2026-10-28',
        type: 'step',
        label:
          "Au 20 heures de TF1, il appelle à une « grande primaire des démocrates » pour éviter un second tour entre LFI et le RN ; son camp cite Édouard Philippe, Bruno Retailleau et David Lisnard comme participants possibles.",
        sources: [
          {
            label: 'LCP',
            url: 'https://lcp.fr/actualites/presidentielle-2027-gabriel-attal-veut-une-grande-primaire-des-democrates-pour-eviter-un',
            date: '2026-10-28',
          },
        ],
      },
      {
        date: '2026-11-17',
        type: 'step',
        label:
          "Ses représentants et ceux de Bruno Retailleau et de David Lisnard s'accordent sur le principe d'une primaire à deux tours de la droite et du centre, en janvier, à laquelle Édouard Philippe reste convié.",
        sources: [
          {
            label: 'France 24',
            url: 'https://www.france24.com/fr/france/20261117-equipes-attal-retailleau-lisnard-avancent-sur-une-primaire-droite-centre-sans-edouard-philippe-presidentielle-2027-election-candidats-lr-nouvelle-energie-renaissance',
            date: '2026-11-18',
          },
        ],
      },
      {
        date: '2026-11-30',
        type: 'step',
        label: "Au dîner organisé par Gérard Larcher avec Édouard Philippe, David Lisnard et Bruno Retailleau, aucun accord n'est trouvé sur le mode de départage.",
        sources: [
          {
            label: 'Sud Radio (AFP)',
            url: 'https://www.sudradio.fr/societe/presidentielle-les-divergences-demeurent-deplore-larcher-hote-des-candidats-de-la-droite-et-du-centre',
            date: '2026-12-01',
          },
        ],
      },
      {
        date: '2026-12-14',
        type: 'step',
        label:
          "Dans un entretien au Figaro, il prend acte que la primaire de la droite et du centre n'aura pas lieu, en impute la responsabilité à Édouard Philippe et maintient sa candidature, sans ralliement en février.",
        sources: [
          {
            label: 'LCP',
            url: 'https://lcp.fr/actualites/presidentielle-gabriel-attal-prend-acte-que-la-primaire-n-aura-pas-lieu-et-maintient-sa',
            date: '2026-12-14',
          },
        ],
      },
    ],
  },
  {
    slug: 'anasse-kazib',
    status: 'declared',
    movement: 'Révolution permanente',
    summary:
      "Anasse Kazib, cheminot et syndicaliste, a annoncé sa candidature le 1er juin 2026 pour Révolution permanente. En 2022, il n'avait réuni que 160 parrainages sur les 500 nécessaires.",
    events: [
      {
        date: '2026-06-01',
        type: 'declaration',
        label: 'Il annonce sa candidature pour Révolution permanente.',
        sources: [
          {
            label: 'franceinfo',
            url: 'https://www.franceinfo.fr/elections/presidentielle/presidentielle-2027-le-cheminot-anasse-kazib-annonce-sa-candidature_8040020.html',
            date: '2026-06-01',
          },
        ],
      },
    ],
  },
  {
    slug: 'selma-labib',
    feminine: true,
    status: 'declared',
    movement: 'NPA – Révolutionnaires',
    summary:
      "Selma Labib, conductrice de bus de 30 ans, a été présentée le 17 juin 2026 comme candidate du NPA – Révolutionnaires.",
    events: [
      {
        date: '2026-06-17',
        type: 'declaration',
        label: 'Le NPA – Révolutionnaires annonce sa candidature.',
        sources: [
          {
            label: 'BFMTV',
            url: 'https://www.bfmtv.com/politique/elections/presidentielle/presidentielle-2027-le-npa-revolutionnaires-annonce-presenter-la-candidature-de-sa-porte-parole-selma-labib_AD-202606170500.html',
            date: '2026-06-17',
          },
          {
            label: 'RTL',
            url: 'https://www.rtl.fr/actu/politique/presidentielle-2027-selma-labib-officiellement-candidate-pour-le-npa-revolutionnaires-7900647117',
            date: '2026-06-17',
          },
        ],
      },
    ],
  },
  {
    slug: 'antoine-mikolajczak',
    status: 'declared',
    movement: 'Équinoxe',
    summary:
      "Antoine Mikolajczak, ingénieur de 28 ans, a été désigné candidat d'Équinoxe le 27 juin 2026 par un vote au jugement majoritaire des adhérents. Il a passé cinq ans à monter des projets d'énergie renouvelable avec des élus, des agriculteurs et des riverains.",
    events: [
      {
        date: '2026-06-27',
        type: 'declaration',
        label: "Il est désigné candidat d'Équinoxe et annonce sa candidature.",
        sources: [
          {
            label: 'Parti Équinoxe',
            url: 'https://parti-equinoxe.fr/qui-est-antoine-mikolajczak/',
          },
        ],
      },
    ],
  },
  {
    slug: 'marine-le-pen',
    feminine: true,
    status: 'declared',
    movement: 'Rassemblement national',
    summary:
      "La cour d'appel de Paris a ramené le 7 juillet 2026 sa peine d'inéligibilité ferme à 15 mois, échue au 30 juin 2026, ce qui la rend éligible au scrutin. Elle a annoncé sa candidature le soir même sur TF1. Jordan Bardella s'est rangé derrière elle le lendemain. Son pourvoi en cassation pourrait être tranché début avril 2027, avant le premier tour du 18 avril.",
    quote: {
      text: "Je suis candidate à l'élection présidentielle.",
      source: {
        label: 'Euronews',
        url: 'https://fr.euronews.com/my-europe/2026/07/07/je-suis-candidate-a-lelection-presidentielle-annonce-marine-le-pen-sur-tf1',
        date: '2026-07-07',
      },
    },
    events: [
      {
        date: '2026-07-07',
        type: 'step',
        label:
          "La cour d'appel de Paris réduit sa peine d'inéligibilité ferme à 15 mois, déjà purgée : elle est éligible en 2027.",
        sources: [
          {
            label: 'Toute l’Europe',
            url: 'https://www.touteleurope.eu/vie-politique-des-etats-membres/proces-des-assistants-du-rn-marine-le-pen-condamnee-en-appel-mais-eligible-a-l-election-presidentielle-2027/',
            date: '2026-07-07',
          },
        ],
      },
      {
        date: '2026-07-07',
        type: 'declaration',
        label: 'Elle annonce sa candidature sur TF1.',
        sources: [
          {
            label: 'Euronews',
            url: 'https://fr.euronews.com/my-europe/2026/07/07/je-suis-candidate-a-lelection-presidentielle-annonce-marine-le-pen-sur-tf1',
            date: '2026-07-07',
          },
        ],
      },
      {
        date: '2026-12-10',
        type: 'step',
        label:
          "La Cour de cassation annonce que son pourvoi pourrait être examiné le 4 mars 2027, pour une décision début avril, avant le premier tour. Si une QPC est transmise au Conseil constitutionnel le 16 décembre, l'audience glisserait à juin 2027.",
        sources: [
          {
            label: 'LCP',
            url: 'https://lcp.fr/actualites/proces-du-rn-marine-le-pen-pourrait-etre-fixee-sur-son-pourvoi-debut-avril-selon-la-cour',
            date: '2026-12-11',
          },
        ],
      },
      {
        date: '2026-12-16',
        type: 'step',
        label:
          'La Cour de cassation refuse de transmettre sa QPC au Conseil constitutionnel : rien ne retarde plus l’examen de son pourvoi, prévu le 4 mars 2027.',
        sources: [
          {
            label: 'Public Sénat',
            url: 'https://www.publicsenat.fr/actualites/politique/affaire-des-assistants-parlementaires-du-fn-la-cour-de-cassation-rejette-la-question-prioritaire-de-constitutionnalite',
            date: '2026-12-16',
          },
        ],
      },
    ],
  },
  {
    slug: 'segolene-royal',
    feminine: true,
    status: 'withdrawn',
    movement: 'Parti socialiste',
    summary:
      "Ségolène Royal est entrée dans la course le 10 juillet 2026, pour la primaire socialiste, sous le slogan « La France tranquille et l'ordre juste ». Elle avait été la candidate du Parti socialiste en 2007. Elle fait partie des cinq candidats retenus pour la primaire « Choisir 2027 » le 16 septembre 2026. Elle y arrive troisième le 11 octobre, avec 7,62 % des voix, la primaire étant remportée dès le premier tour par Raphaël Glucksmann.",
    events: [
      {
        date: '2026-07-10',
        type: 'declaration',
        label: 'Elle annonce sa candidature à la primaire socialiste.',
        sources: [
          {
            label: 'CNEWS',
            url: 'https://www.cnews.fr/france/2026-07-10/presidentielle-2027-segolene-royal-annonce-sa-candidature-la-primaire-socialiste',
            date: '2026-07-10',
          },
          {
            label: 'LCP',
            url: 'https://lcp.fr/actualites/presidentielle-2027-segolene-royal-annonce-sa-candidature-a-la-primaire-socialiste',
            date: '2026-07-10',
          },
        ],
      },
      {
        date: '2026-09-16',
        type: 'step',
        label:
          "La primaire « Choisir 2027 » valide la liste définitive des cinq candidats en lice, après l'exclusion de Philippe Brun et l'échec de Fabien Verdier à réunir assez de soutiens.",
        sources: [
          {
            label: 'France 24',
            url: 'https://www.france24.com/fr/france/20260916-france-primaire-socialiste-2027-dates-debats-television-candidats-raphael-glucksmann-olivier-faure-segolene-royal',
            date: '2026-09-16',
          },
          {
            label: 'LCP',
            url: 'https://lcp.fr/actualites/suspendu-du-ps-pour-des-accusations-de-violence-le-depute-philippe-brun-ne-participera',
            date: '2026-09-16',
          },
        ],
      },
      {
        date: '2026-10-09',
        type: 'step',
        label:
          "Le vote de la primaire est prolongé jusqu'au dimanche 11 octobre 18 heures après une cyberattaque visant la plateforme de vote.",
        sources: [
          {
            label: 'franceinfo',
            url: 'https://www.franceinfo.fr/elections/presidentielle/la-plateforme-de-vote-pour-la-primaire-socialiste-victime-d-une-cyberattaque-depuis-son-ouverture-annonce-la-commission-d-organisation_8229811.html',
            date: '2026-10-09',
          },
          {
            label: 'Clubic',
            url: 'https://www.clubic.com/actualite-633586-primaire-a-gauche-cyberattaque-oblige-a-prolonger-le-vote-jusqu-a-dimanche.html',
            date: '2026-10-09',
          },
        ],
      },
      {
        date: '2026-10-11',
        type: 'step',
        label:
          "Elle arrive troisième de la primaire socialiste et démocratique, avec 7,62 % des voix, remportée dès le premier tour par Raphaël Glucksmann.",
        sources: [
          {
            label: 'franceinfo',
            url: 'https://www.franceinfo.fr/politique/raphael-glucksmann/raphael-glucksmann-remporte-des-le-premier-tour-la-primaire-a-gauche_8232967.html',
            date: '2026-10-11',
          },
          {
            label: 'CNEWS',
            url: 'https://www.cnews.fr/france/2026-10-11/presidentielle-2027-resultats-du-premier-tour-de-la-primaire-socialiste-meeting',
            date: '2026-10-11',
          },
        ],
      },
      {
        date: '2026-10-11',
        type: 'withdrawal',
        label:
          "Elle arrive troisième de la primaire, remportée dès le premier tour par Raphaël Glucksmann, et dit qu'elle soutiendra le vainqueur, comme le prévoit la charte des candidats.",
        sources: [
          {
            label: 'Public Sénat',
            url: 'https://www.publicsenat.fr/actualites/politique/primaire-de-la-gauche-raphael-glucksmann-plie-le-match-et-remporte-le-scrutin-des-le-premier-tour-avec-66',
            date: '2026-10-11',
          },
          {
            label: 'LCP',
            url: 'https://lcp.fr/actualites/victoire-de-raphael-glucksmann-a-la-primaire-socialiste-premieres-reactions-des',
            date: '2026-10-11',
          },
        ],
      },
    ],
  },
  {
    slug: 'francis-lalanne',
    status: 'declared',
    movement: 'France Libre',
    summary:
      "Francis Lalanne a officialisé sa candidature par communiqué le 19 août 2026, avec un premier meeting annoncé à Paris. Son mouvement s'appelle France Libre et l'humoriste Dieudonné, condamné à plusieurs reprises pour provocation à la haine raciale, figure parmi ses soutiens.",
    events: [
      {
        date: '2026-08-19',
        type: 'declaration',
        label: 'Il officialise sa candidature par communiqué, pour France Libre.',
        sources: [
          {
            label: 'franceinfo',
            url: 'https://www.franceinfo.fr/elections/presidentielle/presidentielle-2027-le-chanteur-francis-lalanne-officiellement-candidat-premier-meeting-vendredi-a-paris_8153588.html',
            date: '2026-08-19',
          },
          {
            label: 'CNEWS',
            url: 'https://www.cnews.fr/france/2026-08-19/presidentielle-2027-francis-lalanne-se-porte-officiellement-candidat-1906812',
            date: '2026-08-19',
          },
        ],
      },
    ],
  },
  {
    slug: 'sylvain-durif',
    status: 'declared',
    movement: 'Sans étiquette',
    summary:
      "Sylvain Durif, informaticien et entrepreneur, a annoncé sa candidature le 23 août 2026 par une vidéo publiée sur Instagram, dans laquelle il se présente comme « le grand monarque, le Christ cosmique, le Messie, le roi et le pape Pierre, le président de la gouvernance pacifique planétaire et cosmique Elvita ». Il avait déjà tenté de se présenter en 2017, sans réunir les 500 parrainages nécessaires.",
    quote: {
      text: 'Je suis contre les frontières.',
      source: {
        label: 'Le Tribunal du Net',
        url: 'https://www.letribunaldunet.fr/politique/sylvain-durif-grand-monarque-candidat-presidentielle-2027.html',
      },
    },
    events: [
      {
        date: '2026-08-23',
        type: 'declaration',
        label:
          "Il annonce sa candidature par une vidéo sur Instagram, en se présentant comme « le grand monarque, le Christ cosmique » et président de son projet de gouvernance planétaire Elvita.",
        sources: [
          {
            label: 'MSN / AFP',
            url: 'https://www.msn.com/fr-fr/actualite/other/grand-monarque-et-doux-cingl%C3%A9-complotiste-sylvain-durif-annonce-sa-candidature-%C3%A0-la-pr%C3%A9sidentielle-2027/ar-AA2aTt6S',
            date: '2026-08-23',
          },
          {
            label: 'Le Tribunal du Net',
            url: 'https://www.letribunaldunet.fr/politique/sylvain-durif-grand-monarque-candidat-presidentielle-2027.html',
          },
        ],
      },
    ],
  },
  {
    slug: 'raphael-glucksmann',
    status: 'declared',
    movement: 'Place publique',
    summary:
      "Raphaël Glucksmann a annoncé sa candidature le 23 août 2026 au journal de 20 heures de TF1. Il accepte de passer par la primaire socialiste et démocratique d'octobre. Le sénateur Yannick Jadot l'a rallié dès le lendemain. Il fait partie des cinq candidats retenus pour la primaire « Choisir 2027 » le 16 septembre 2026, qu'il remporte dès le premier tour le 11 octobre avec 66,13 % des voix, devenant le candidat de la gauche socialiste et démocratique. Il tient son premier grand meeting à Paris le 6 décembre 2026.",
    events: [
      {
        date: '2026-08-23',
        type: 'declaration',
        label: 'Il annonce sa candidature au journal de 20 heures de TF1.',
        sources: [
          {
            label: 'France 24',
            url: 'https://www.france24.com/fr/france/20260823-rapha%C3%ABl-glucksmann-annonce-sa-candidature-%C3%A0-la-pr%C3%A9sidentielle-de-2027',
            date: '2026-08-23',
          },
          {
            label: 'franceinfo',
            url: 'https://www.franceinfo.fr/politique/raphael-glucksmann/soutiens-sondages-programme-sur-quoi-s-appuie-la-candidature-de-raphael-glucksmann-qui-lance-sa-campagne-pour-la-presidentielle-2027_8153303.html',
            date: '2026-08-23',
          },
        ],
      },
      {
        date: '2026-08-24',
        type: 'step',
        label: 'Yannick Jadot annonce le soutenir « sans hésitation ».',
        sources: [
          {
            label: 'Le JDD',
            url: 'https://www.lejdd.fr/politique/sans-hesitation-yannick-jadot-annonce-soutenir-raphael-glucksmann-a-la-presidentielle-181650',
          },
          {
            label: 'franceinfo',
            url: 'https://www.franceinfo.fr/elections/presidentielle/presidentielle-2027-le-senateur-ecologiste-yannick-jadot-soutient-raphael-glucksmann-sans-hesitation-estimant-qu-il-peut-gagner-cette-election_8159192.html',
          },
        ],
      },
      {
        date: '2026-09-16',
        type: 'step',
        label:
          "La primaire « Choisir 2027 » valide la liste définitive des cinq candidats en lice, après l'exclusion de Philippe Brun et l'échec de Fabien Verdier à réunir assez de soutiens.",
        sources: [
          {
            label: 'France 24',
            url: 'https://www.france24.com/fr/france/20260916-france-primaire-socialiste-2027-dates-debats-television-candidats-raphael-glucksmann-olivier-faure-segolene-royal',
            date: '2026-09-16',
          },
          {
            label: 'LCP',
            url: 'https://lcp.fr/actualites/suspendu-du-ps-pour-des-accusations-de-violence-le-depute-philippe-brun-ne-participera',
            date: '2026-09-16',
          },
        ],
      },
      {
        date: '2026-10-09',
        type: 'step',
        label:
          "Le vote de la primaire est prolongé jusqu'au dimanche 11 octobre 18 heures après une cyberattaque visant la plateforme de vote.",
        sources: [
          {
            label: 'franceinfo',
            url: 'https://www.franceinfo.fr/elections/presidentielle/la-plateforme-de-vote-pour-la-primaire-socialiste-victime-d-une-cyberattaque-depuis-son-ouverture-annonce-la-commission-d-organisation_8229811.html',
            date: '2026-10-09',
          },
          {
            label: 'Clubic',
            url: 'https://www.clubic.com/actualite-633586-primaire-a-gauche-cyberattaque-oblige-a-prolonger-le-vote-jusqu-a-dimanche.html',
            date: '2026-10-09',
          },
        ],
      },
      {
        date: '2026-10-11',
        type: 'step',
        label:
          "Il remporte la primaire socialiste et démocratique dès le premier tour, avec 66,13 % des voix, devançant Olivier Faure (14,48 %), Ségolène Royal (7,62 %), Emmanuel Maurel (5,92 %) et Jérôme Guedj (5,83 %), et devient le candidat de la gauche socialiste et démocratique.",
        sources: [
          {
            label: 'franceinfo',
            url: 'https://www.franceinfo.fr/politique/raphael-glucksmann/raphael-glucksmann-remporte-des-le-premier-tour-la-primaire-a-gauche_8232967.html',
            date: '2026-10-11',
          },
          {
            label: 'CNEWS',
            url: 'https://www.cnews.fr/france/2026-10-11/presidentielle-2027-resultats-du-premier-tour-de-la-primaire-socialiste-meeting',
            date: '2026-10-11',
          },
        ],
      },
      {
        date: '2026-12-06',
        type: 'step',
        label:
          "Il tient son premier grand meeting de campagne à La Villette, à Paris (12 000 personnes selon son équipe), et promet de faire voter la proportionnelle avant de dissoudre l'Assemblée nationale.",
        sources: [
          {
            label: 'franceinfo',
            url: 'https://www.franceinfo.fr/elections/presidentielle-2027-suivez-la-journee-du-dimanche-6-decembre-marquee-par-les-meetings-de-raphael-glucksmann-a-paris-et-de-fabien-roussel-a-avion_8316843.html',
            date: '2026-12-06',
          },
        ],
      },
    ],
  },
  {
    slug: 'fabien-roussel',
    status: 'declared',
    movement: 'Parti communiste français',
    summary:
      "Fabien Roussel a officialisé sa candidature le 6 septembre 2026 au journal de 20 heures de TF1, après un vote des adhérents du PCF qui l'a validée à 72 %. C'est sa deuxième campagne présidentielle, après 2022. Il lance sa campagne à Avion (Pas-de-Calais) le 6 décembre 2026, alors que la majorité des députés communistes soutiennent Jean-Luc Mélenchon.",
    events: [
      {
        date: '2026-09-06',
        type: 'declaration',
        label: 'Il officialise sa candidature après un vote des adhérents du PCF à 72 %.',
        sources: [
          {
            label: 'France 24',
            url: 'https://www.france24.com/fr/france/20260906-pr%C3%A9sidentielle-2027-fabien-roussel-officialise-sa-candidature-avec-le-pcf',
            date: '2026-09-06',
          },
          {
            label: 'La Libre',
            url: 'https://www.lalibre.be/international/europe/2026/09/06/election-presidentielle-en-france-fabien-roussel-secretaire-national-du-parti-communiste-officialise-sa-candidature-UEXXRNCWEZCF5OBDGAPWYZWRDE/',
            date: '2026-09-06',
          },
        ],
      },
      {
        date: '2026-12-06',
        type: 'step',
        label:
          "Il lance sa campagne à Avion (Pas-de-Calais), dans son fief, alors que la majorité des députés communistes ont choisi de soutenir Jean-Luc Mélenchon.",
        sources: [
          {
            label: 'franceinfo',
            url: 'https://www.franceinfo.fr/elections/presidentielle-2027-suivez-la-journee-du-dimanche-6-decembre-marquee-par-les-meetings-de-raphael-glucksmann-a-paris-et-de-fabien-roussel-a-avion_8316843.html',
            date: '2026-12-06',
          },
        ],
      },
    ],
  },

  {
    slug: 'olivier-faure',
    status: 'withdrawn',
    movement: 'Parti socialiste',
    summary:
      "Olivier Faure, premier secrétaire du Parti socialiste depuis 2018, a annoncé sa candidature le 30 août 2026 au journal de 20 heures de TF1, pour la primaire socialiste et démocratique d'octobre. C'est la première fois qu'il brigue l'Élysée. Il fait partie des cinq candidats retenus pour la primaire « Choisir 2027 » le 16 septembre 2026. Il y arrive deuxième le 11 octobre, avec 14,48 % des voix, loin derrière Raphaël Glucksmann, qui l'emporte dès le premier tour.",
    events: [
      {
        date: '2026-08-30',
        type: 'declaration',
        label: "Il annonce sa candidature à la primaire socialiste au journal de 20 heures de TF1.",
        sources: [
          {
            label: 'France 24',
            url: 'https://www.france24.com/fr/france/20260830-pr%C3%A9sidentielle-2027-olivier-faure-annonce-sa-candidature-%C3%A0-la-primaire-de-la-gauche',
            date: '2026-08-30',
          },
          {
            label: 'franceinfo',
            url: 'https://www.franceinfo.fr/elections/presidentielle/le-chef-du-parti-socialiste-olivier-faure-confirme-sa-candidature-a-la-primaire-de-son-camp-en-vue-de-l-election-presidentielle_8169896.html',
            date: '2026-08-30',
          },
        ],
      },
      {
        date: '2026-09-16',
        type: 'step',
        label:
          "La primaire « Choisir 2027 » valide la liste définitive des cinq candidats en lice, après l'exclusion de Philippe Brun et l'échec de Fabien Verdier à réunir assez de soutiens.",
        sources: [
          {
            label: 'France 24',
            url: 'https://www.france24.com/fr/france/20260916-france-primaire-socialiste-2027-dates-debats-television-candidats-raphael-glucksmann-olivier-faure-segolene-royal',
            date: '2026-09-16',
          },
          {
            label: 'LCP',
            url: 'https://lcp.fr/actualites/suspendu-du-ps-pour-des-accusations-de-violence-le-depute-philippe-brun-ne-participera',
            date: '2026-09-16',
          },
        ],
      },
      {
        date: '2026-10-09',
        type: 'step',
        label:
          "Le vote de la primaire est prolongé jusqu'au dimanche 11 octobre 18 heures après une cyberattaque visant la plateforme de vote.",
        sources: [
          {
            label: 'franceinfo',
            url: 'https://www.franceinfo.fr/elections/presidentielle/la-plateforme-de-vote-pour-la-primaire-socialiste-victime-d-une-cyberattaque-depuis-son-ouverture-annonce-la-commission-d-organisation_8229811.html',
            date: '2026-10-09',
          },
          {
            label: 'Clubic',
            url: 'https://www.clubic.com/actualite-633586-primaire-a-gauche-cyberattaque-oblige-a-prolonger-le-vote-jusqu-a-dimanche.html',
            date: '2026-10-09',
          },
        ],
      },
      {
        date: '2026-10-11',
        type: 'step',
        label:
          "Il arrive deuxième de la primaire socialiste et démocratique, avec 14,48 % des voix, remportée dès le premier tour par Raphaël Glucksmann.",
        sources: [
          {
            label: 'franceinfo',
            url: 'https://www.franceinfo.fr/politique/raphael-glucksmann/raphael-glucksmann-remporte-des-le-premier-tour-la-primaire-a-gauche_8232967.html',
            date: '2026-10-11',
          },
          {
            label: 'CNEWS',
            url: 'https://www.cnews.fr/france/2026-10-11/presidentielle-2027-resultats-du-premier-tour-de-la-primaire-socialiste-meeting',
            date: '2026-10-11',
          },
        ],
      },
      {
        date: '2026-10-11',
        type: 'withdrawal',
        label:
          "Il arrive deuxième de la primaire, remportée dès le premier tour par Raphaël Glucksmann : « Nous avons désormais un candidat ».",
        sources: [
          {
            label: 'Public Sénat',
            url: 'https://www.publicsenat.fr/actualites/politique/primaire-de-la-gauche-raphael-glucksmann-plie-le-match-et-remporte-le-scrutin-des-le-premier-tour-avec-66',
            date: '2026-10-11',
          },
          {
            label: 'LCP',
            url: 'https://lcp.fr/actualites/victoire-de-raphael-glucksmann-a-la-primaire-socialiste-premieres-reactions-des',
            date: '2026-10-11',
          },
        ],
      },
    ],
  },
  {
    slug: 'emmanuel-maurel',
    status: 'withdrawn',
    movement: 'Gauche républicaine et socialiste',
    summary:
      "Emmanuel Maurel, député et dirigeant de la Gauche républicaine et socialiste (GRS), a annoncé sa candidature le 4 septembre 2026 pour la primaire socialiste et démocratique. Il porte une ligne souverainiste de gauche, critique de la construction européenne. Il fait partie des cinq candidats retenus pour la primaire « Choisir 2027 » le 16 septembre 2026. Il y arrive quatrième le 11 octobre, avec 5,92 % des voix, la primaire étant remportée dès le premier tour par Raphaël Glucksmann.",
    events: [
      {
        date: '2026-09-04',
        type: 'declaration',
        label: 'Il annonce sa candidature à la primaire socialiste pour la GRS.',
        sources: [
          {
            label: 'franceinfo',
            url: 'https://www.franceinfo.fr/politique/ps/primaire-socialiste/le-depute-emmanuel-maurel-annonce-sa-candidature-a-la-primaire-socialiste-pour-l-election-presidentielle_8176532.html',
            date: '2026-09-04',
          },
          {
            label: 'La Libre',
            url: 'https://www.lalibre.be/international/europe/2026/09/04/le-depute-emmanuel-maurel-annonce-quil-participera-a-la-primaire-de-la-gauche-OAREJDBN2VHTPDUPKU243GL7HM/',
            date: '2026-09-04',
          },
        ],
      },
      {
        date: '2026-09-16',
        type: 'step',
        label:
          "La primaire « Choisir 2027 » valide la liste définitive des cinq candidats en lice, après l'exclusion de Philippe Brun et l'échec de Fabien Verdier à réunir assez de soutiens.",
        sources: [
          {
            label: 'France 24',
            url: 'https://www.france24.com/fr/france/20260916-france-primaire-socialiste-2027-dates-debats-television-candidats-raphael-glucksmann-olivier-faure-segolene-royal',
            date: '2026-09-16',
          },
          {
            label: 'LCP',
            url: 'https://lcp.fr/actualites/suspendu-du-ps-pour-des-accusations-de-violence-le-depute-philippe-brun-ne-participera',
            date: '2026-09-16',
          },
        ],
      },
      {
        date: '2026-10-09',
        type: 'step',
        label:
          "Le vote de la primaire est prolongé jusqu'au dimanche 11 octobre 18 heures après une cyberattaque visant la plateforme de vote.",
        sources: [
          {
            label: 'franceinfo',
            url: 'https://www.franceinfo.fr/elections/presidentielle/la-plateforme-de-vote-pour-la-primaire-socialiste-victime-d-une-cyberattaque-depuis-son-ouverture-annonce-la-commission-d-organisation_8229811.html',
            date: '2026-10-09',
          },
          {
            label: 'Clubic',
            url: 'https://www.clubic.com/actualite-633586-primaire-a-gauche-cyberattaque-oblige-a-prolonger-le-vote-jusqu-a-dimanche.html',
            date: '2026-10-09',
          },
        ],
      },
      {
        date: '2026-10-11',
        type: 'step',
        label:
          "Il arrive quatrième de la primaire socialiste et démocratique, avec 5,92 % des voix, remportée dès le premier tour par Raphaël Glucksmann.",
        sources: [
          {
            label: 'franceinfo',
            url: 'https://www.franceinfo.fr/politique/raphael-glucksmann/raphael-glucksmann-remporte-des-le-premier-tour-la-primaire-a-gauche_8232967.html',
            date: '2026-10-11',
          },
          {
            label: 'CNEWS',
            url: 'https://www.cnews.fr/france/2026-10-11/presidentielle-2027-resultats-du-premier-tour-de-la-primaire-socialiste-meeting',
            date: '2026-10-11',
          },
        ],
      },
      {
        date: '2026-10-11',
        type: 'withdrawal',
        label:
          "Il arrive quatrième de la primaire, remportée dès le premier tour par Raphaël Glucksmann, et lui promet un soutien « loyal et exigeant ».",
        sources: [
          {
            label: 'Public Sénat',
            url: 'https://www.publicsenat.fr/actualites/politique/primaire-de-la-gauche-raphael-glucksmann-plie-le-match-et-remporte-le-scrutin-des-le-premier-tour-avec-66',
            date: '2026-10-11',
          },
          {
            label: 'LCP',
            url: 'https://lcp.fr/actualites/victoire-de-raphael-glucksmann-a-la-primaire-socialiste-premieres-reactions-des',
            date: '2026-10-11',
          },
        ],
      },
    ],
  },

  {
    slug: 'eric-zemmour',
    status: 'declared',
    movement: 'Reconquête',
    summary:
      "Éric Zemmour, candidat en 2022, a indiqué le 3 septembre 2026 qu'il annoncerait sa candidature « avant décembre ». Il a annoncé sa candidature le 17 septembre 2026 sur BFMTV, en durcissant à cette occasion son discours sur l'immigration, puis l'a officialisée le 10 novembre 2026 au journal de 20 heures de TF1.",
    quote: {
      text: 'Je suis candidat à la présidence de la République, je serai candidat à l’élection présidentielle.',
      source: {
        label: 'franceinfo',
        url: 'https://www.franceinfo.fr/politique/eric-zemmour/eric-zemmour-president-du-parti-d-extreme-droite-reconquete-annonce-sa-candidature-a-l-election-presidentielle_8198141.html',
        date: '2026-09-17',
      },
    },
    events: [
      {
        date: '2026-09-03',
        type: 'step',
        label: "Il indique qu'il annoncera sa candidature « avant décembre ».",
        sources: [
          {
            label: 'Orange Actualités / AFP',
            url: 'https://actu.orange.fr/politique/presidentielle-zemmour-prevoit-d-annoncer-sa-candidature-quot-avant-decembre-quot-CNT000002rHPUN.html',
            date: '2026-09-03',
          },
        ],
      },
      {
        date: '2026-09-17',
        type: 'declaration',
        label:
          "Il annonce sa candidature sur BFMTV (« Je suis candidat à la présidence de la République ») et durcit son discours sur l'immigration, en prônant l'expulsion des étrangers en situation régulière après un an de chômage et de tous les détenus étrangers.",
        sources: [
          {
            label: 'franceinfo',
            url: 'https://www.franceinfo.fr/politique/eric-zemmour/eric-zemmour-president-du-parti-d-extreme-droite-reconquete-annonce-sa-candidature-a-l-election-presidentielle_8198141.html',
            date: '2026-09-17',
          },
          {
            label: 'Paris Match Belgique',
            url: 'https://www.parismatch.be/actualites/monde/2026/09/18/eric-zemmour-confirme-sa-candidature-a-lelection-presidentielle-francaise-5CKEL6PZ4BDONOUKVHMMCG65NU/',
            date: '2026-09-18',
          },
          {
            label: 'Le Figaro',
            url: 'https://www.lefigaro.fr/elections/presidentielles/presidentielle-2027-eric-zemmour-confirme-qu-il-sera-candidat-durcit-encore-son-discours-sur-l-immigration-20260918',
            date: '2026-09-18',
          },
        ],
      },
      {
        date: '2026-11-10',
        type: 'step',
        label:
          "Il officialise sa candidature sur TF1 (« Je me présente pour conserver une France française ») et dit vouloir réduire de deux millions le nombre d'immigrés d'ici à la fin du quinquennat.",
        sources: [
          {
            label: 'Euronews',
            url: 'https://fr.euronews.com/2026/11/10/eric-zemmour-annonce-sa-candidature-a-la-presidentielle',
            date: '2026-11-10',
          },
          {
            label: 'CNEWS',
            url: 'https://www.cnews.fr/france/2026-11-10/presidentielle-2027-qui-sont-les-candidats-en-lice-1621746',
            date: '2026-11-10',
          },
        ],
      },
    ],
  },

  {
    slug: 'olivier-becht',
    status: 'declared',
    movement: 'Le Projet France',
    summary:
      "Olivier Becht, député du Haut-Rhin et ancien ministre délégué au Commerce extérieur du gouvernement Borne, a annoncé sa candidature le 24 septembre 2026 à Rixheim, la commune dont il a été maire de 2008 à 2017. Il se présente comme un candidat indépendant, sans étiquette de parti.",
    quote: {
      text: "Quand on n'a aucune chance, il faut la saisir.",
      source: {
        label: 'Le JDD',
        url: 'https://www.lejdd.fr/politique/quand-on-na-aucune-chance-il-faut-la-saisir-lancien-ministre-olivier-becht-annonce-sa-candidature-a-la-presidentielle-184281',
        date: '2026-09-24',
      },
    },
    events: [
      {
        date: '2026-09-24',
        type: 'declaration',
        label: "Il annonce sa candidature lors d'un déplacement à Rixheim, la commune dont il a été maire.",
        sources: [
          {
            label: 'Le JDD',
            url: 'https://www.lejdd.fr/politique/quand-on-na-aucune-chance-il-faut-la-saisir-lancien-ministre-olivier-becht-annonce-sa-candidature-a-la-presidentielle-184281',
            date: '2026-09-24',
          },
          {
            label: 'CNEWS',
            url: 'https://www.cnews.fr/france/2026-09-24/presidentielle-2027-camarade-de-promo-demmanuel-macron-lena-lancien-ministre',
            date: '2026-09-24',
          },
        ],
      },
    ],
  },

  {
    slug: 'natacha-polony',
    feminine: true,
    status: 'declared',
    movement: 'Nous sommes la France',
    summary:
      "Natacha Polony, essayiste et directrice de la revue L'Audace, a annoncé sa candidature le 14 octobre 2026 sur France Inter. Elle avait lancé en septembre son mouvement, « Nous sommes la France », après avoir dit fin août vouloir cesser de « commenter le désastre ». Le 1er novembre 2026, elle a annoncé avoir recueilli 174 promesses de parrainage d'élus sur les 500 nécessaires, et revendiqué le soutien de l'ancien ministre Jean-Pierre Chevènement.",
    quote: {
      text: "Je ne peux pas continuer à regarder mon pays s'effondrer.",
      source: {
        label: "L'Express via Orange",
        url: 'https://actu.orange.fr/politique/presidentielle-2027-la-journaliste-natacha-polony-se-lance-dans-la-course-a-l-elysee-l-express-via-6medias-CNT000002sMNDt.html',
        date: '2026-10-14',
      },
    },
    events: [
      {
        date: '2026-08-28',
        type: 'step',
        label: "Dans un entretien au Parisien, elle annonce son entrée en politique et « n'exclut rien » pour 2027.",
        sources: [
          {
            label: "L'Express via Orange",
            url: 'https://actu.orange.fr/politique/presidentielle-2027-la-journaliste-natacha-polony-se-lance-dans-la-course-a-l-elysee-l-express-via-6medias-CNT000002sMNDt.html',
            date: '2026-10-14',
          },
        ],
      },
      {
        date: '2026-10-14',
        type: 'declaration',
        label: "Elle annonce sa candidature au micro de France Inter.",
        sources: [
          {
            label: "L'Express via Orange",
            url: 'https://actu.orange.fr/politique/presidentielle-2027-la-journaliste-natacha-polony-se-lance-dans-la-course-a-l-elysee-l-express-via-6medias-CNT000002sMNDt.html',
            date: '2026-10-14',
          },
          {
            label: 'CNEWS',
            url: 'https://www.cnews.fr/france/2026-10-14/presidentielle-2027-lessayiste-natacha-polony-annonce-sa-candidature-1934782',
            date: '2026-10-14',
          },
          {
            label: 'Euronews',
            url: 'https://fr.euronews.com/2026/10/14/france-natacha-polony-officialise-sa-candidature-a-la-presidentielle',
            date: '2026-10-14',
          },
        ],
      },
      {
        date: '2026-11-01',
        type: 'step',
        label:
          "Elle annonce avoir recueilli 174 promesses de parrainage d'élus sur les 500 nécessaires, et revendique le soutien de l'ancien ministre Jean-Pierre Chevènement.",
        sources: [
          {
            label: 'macommune.info',
            url: 'https://www.macommune.info/presidentielle-jean-pierre-chevenement-apporte-son-soutien-a-la-candidature-de-natacha-polony/',
            date: '2026-11-01',
          },
        ],
      },
    ],
  },
  {
    slug: 'teddy-riner',
    status: 'declared',
    movement: 'Sans parti',
    summary:
      "Le judoka Teddy Riner a annoncé le 9 novembre 2026, dans Le Parisien et dans une vidéo, sa candidature à la présidentielle de 2027. Il se dit ni de droite ni de gauche, sans parti, et doit encore réunir 500 parrainages d'élus. Fin novembre, plusieurs membres clés de son équipe de campagne la quittent ; il assure aller « au bout ».",
    quote: {
      text: "La résignation n'est pas une option. Face aux difficultés de notre pays, l'heure est venue de prendre ses responsabilités. Je suis candidat à l'élection présidentielle de 2027.",
      source: {
        label: 'X (@teddyriner)',
        url: 'https://x.com/teddyriner/status/2119740524064322005',
        date: '2026-11-09',
      },
    },
    events: [
      {
        date: '2026-09-16',
        type: 'step',
        label:
          "Sur France 2, il dit son « angoisse » face à la montée de l'extrême droite, puis affirme sur France 5 qu'il est « citoyen avant tout » et a « son mot à dire ».",
        sources: [
          {
            label: 'franceinfo',
            url: 'https://www.franceinfo.fr/elections/presidentielle/j-ai-mon-mot-a-dire-le-judoka-teddy-riner-attaque-pour-avoir-confie-son-angoisse-vis-a-vis-de-l-extreme-droite-assure-qu-il-continuera-a-s-exprimer_8205956.html',
            date: '2026-09-23',
          },
        ],
      },
      {
        date: '2026-11-09',
        type: 'declaration',
        label: 'Il annonce sa candidature dans Le Parisien et dans une vidéo publiée sur les réseaux sociaux.',
        sources: [
          {
            label: 'LCP',
            url: 'https://lcp.fr/actualites/le-judoka-teddy-riner-annonce-sa-candidature-a-l-election-presidentielle-de-2027-444920',
            date: '2026-11-09',
          },
          {
            label: 'Paris Match Belgique',
            url: 'https://www.parismatch.be/actualites/people/2026/11/09/jai-pris-conscience-que-je-devais-apporter-ma-pierre-a-ledifice-le-judoka-teddy-riner-est-officiellement-candidat-a-la-presidentielle-francaise-25WU54Y6GFC3XET6O7WVJDDNSQ/',
            date: '2026-11-09',
          },
          {
            label: 'CNEWS',
            url: 'https://www.cnews.fr/france/2026-11-09/presidentielle-2027-le-judoka-teddy-riner-annonce-sa-candidature-1950691',
            date: '2026-11-09',
          },
        ],
      },
      {
        date: '2026-11-29',
        type: 'step',
        label:
          "Au 20 heures de France 2, il dit vouloir aller « au bout » de sa candidature. Dans les jours qui suivent, son responsable des parrainages, sa directrice de la communication et sa chargée des relations presse quittent l'équipe, en désaccord notamment avec ses propos sur l'Ukraine.",
        sources: [
          {
            label: 'LCP',
            url: 'https://lcp.fr/actualites/presidentielle-departs-en-serie-dans-l-equipe-de-campagne-de-teddy-riner-446152',
            date: '2026-12-01',
          },
        ],
      },
    ],
  },

  {
    slug: 'dominique-de-villepin',
    status: 'declared',
    movement: 'La France humaniste',
    summary:
      "Dominique de Villepin, Premier ministre de 2005 à 2007, a fondé en 2025 le mouvement La France humaniste. Après avoir revendiqué plus de 300 parrainages d'élus en octobre 2026, il a déclaré sa candidature le 20 novembre 2026 lors d'une conférence de presse à la Maison de l'Amérique latine, à Paris. Il écarte une primaire de la droite et du centre et veut faire du redressement des comptes publics sa première mesure.",
    quote: {
      text: "Je suis candidat à l'élection présidentielle de 2027.",
      source: {
        label: 'LCP',
        url: 'https://lcp.fr/actualites/presidentielle-2027-dominique-de-villepin-officiellement-candidat-a-l-elysee-445372',
        date: '2026-11-20',
      },
    },
    events: [
      {
        date: '2026-04-10',
        type: 'step',
        label: "Il indique vouloir être « un candidat du rassemblement », sans se déclarer.",
        sources: [WIKI],
      },
      {
        date: '2026-08-30',
        type: 'step',
        label:
          "Il affirme se battre pour être candidat et revendique plusieurs centaines de parrainages d'élus, insuffisants pour l'instant.",
        sources: [
          {
            label: 'franceinfo',
            url: 'https://www.franceinfo.fr/elections/presidentielle/presidentielle-2027-je-me-bats-pour-etre-candidat-declare-dominique-de-villepin-qui-revendique-plusieurs-centaines-de-parrainages_8169629.html',
            date: '2026-08-30',
          },
          {
            label: 'Orange Actualités',
            url: 'https://actu.orange.fr/politique/presidentielle-2027-dominique-de-villepin-declare-vouloir-etre-candidat-magic-CNT000002rCnAy.html',
            date: '2026-08-30',
          },
        ],
      },
      {
        date: '2026-10-22',
        type: 'step',
        label:
          "Il annonce sur BFMTV avoir dépassé la barre des 300 signatures d'élus, et dit vouloir trancher dans les semaines à venir.",
        sources: [
          {
            label: 'LCP',
            url: 'https://lcp.fr/actualites/presidentielle-dominique-de-villepin-annonce-avoir-depasse-la-barre-des-300-signatures',
            date: '2026-10-22',
          },
        ],
      },
      {
        date: '2026-11-03',
        type: 'step',
        label:
          "Sur France Inter, il confirme qu'il sera bien candidat, mais juge que ce n'est « pas le bon moment » pour l'officialiser.",
        sources: [
          {
            label: "L'Express via Orange",
            url: 'https://actu.orange.fr/politique/presidentielle-2027-dominique-de-villepin-confirme-qu-il-sera-bien-candidat-mais-estime-que-ce-n-est-pas-le-bon-moment-pour-l-officialiser-l-express-via-6medias-CNT000002twDEE.html',
            date: '2026-11-03',
          },
        ],
      },
      {
        date: '2026-11-20',
        type: 'declaration',
        label:
          "Il déclare sa candidature lors d'une conférence de presse à Paris, et écarte une primaire de la droite et du centre.",
        sources: [
          {
            label: 'LCP',
            url: 'https://lcp.fr/actualites/presidentielle-2027-dominique-de-villepin-officiellement-candidat-a-l-elysee-445372',
            date: '2026-11-20',
          },
        ],
      },
    ],
  },
  {
    slug: 'francois-hollande',
    status: 'declared',
    movement: 'Parti socialiste',
    summary:
      "François Hollande, président de la République de 2012 à 2017, ne participe pas à la primaire socialiste d'octobre. Il a publié le livre Unir et avait fixé sa décision au mois de décembre, en assurant qu'il « n'y aura qu'une seule candidature de la gauche sociale-démocrate ». Après la victoire de Raphaël Glucksmann à cette primaire, il fait campagne : déplacements, local de campagne, équipe. Le 28 novembre, il se donne jusqu'en février pour officialiser sa décision.",
    events: [
      {
        date: '2026-09-02',
        type: 'step',
        label: "Il assure qu'il n'y aura qu'une seule candidature sociale-démocrate, et renvoie sa décision à décembre.",
        sources: [
          {
            label: 'franceinfo',
            url: 'https://www.franceinfo.fr/elections/presidentielle/il-n-y-aura-qu-une-seule-candidature-de-la-gauche-social-democrate-a-la-presidentielle-2027-assure-francois-hollande_8173478.html',
            date: '2026-09-02',
          },
        ],
      },
      {
        date: '2026-11-04',
        type: 'step',
        label: "Son entourage annonce qu'il repousse sa décision à janvier, le paysage n'étant « pas encore dégagé ».",
        sources: [
          {
            label: 'France 24 (AFP)',
            url: 'https://www.france24.com/fr/info-en-continu/20261104-pr%C3%A9sidentielle-hollande-ne-l%C3%A2che-rien-malgr%C3%A9-la-victoire-de-glucksmann',
            date: '2026-11-04',
          },
        ],
      },
      {
        date: '2026-11-28',
        type: 'step',
        label: "Il se donne jusqu'en février pour dévoiler ses intentions, entre une candidature et un soutien à Raphaël Glucksmann.",
        sources: [
          {
            label: 'franceinfo',
            url: 'https://www.franceinfo.fr/elections/presidentielle-2027-francois-hollande-pret-a-se-declarer-candidat_8305059.html',
            date: '2026-11-28',
          },
        ],
      },
    ],
  },
  // --- Ils ont renoncé ---
  {
    slug: 'clementine-autain',
    feminine: true,
    status: 'withdrawn',
    movement: "L'Après",
    summary:
      "Clémentine Autain s'était déclarée en mars 2025, à condition qu'une primaire départage la gauche. Le Parti socialiste ayant réservé sa primaire à ses proches alliés, elle a retiré sa candidature le 11 juillet 2026 pour ne pas ajouter une candidature de plus.",
    quote: {
      text: "Je ne vais pas rajouter une candidature à l'empilement des candidatures à gauche.",
      source: {
        label: 'franceinfo',
        url: 'https://www.franceinfo.fr/elections/presidentielle/presidentielle-la-deputee-clementine-autain-retire-sa-candidature-denoncant-l-empilement-des-candidatures-a-gauche_8103848.html',
        date: '2026-07-11',
      },
    },
    events: [
      {
        date: '2025-03',
        type: 'declaration',
        label: "Elle annonce sa candidature, dans la perspective d'une primaire de la gauche.",
        sources: [WIKI],
      },
      {
        date: '2026-07-11',
        type: 'withdrawal',
        label: 'Elle retire sa candidature après la fin de la primaire de la gauche.',
        sources: [
          {
            label: 'franceinfo',
            url: 'https://www.franceinfo.fr/elections/presidentielle/presidentielle-la-deputee-clementine-autain-retire-sa-candidature-denoncant-l-empilement-des-candidatures-a-gauche_8103848.html',
            date: '2026-07-11',
          },
        ],
      },
    ],
  },
  {
    slug: 'francois-bayrou',
    status: 'withdrawn',
    movement: 'MoDem',
    summary:
      "François Bayrou a été candidat en 2002, 2007 et 2012. Le 10 juin 2026, il a annoncé qu'il ne le serait pas en 2027, et n'a soutenu personne à ce jour.",
    quote: {
      text: "Je ne suis pas candidat.",
      source: {
        label: 'franceinfo',
        url: 'https://www.franceinfo.fr/elections/presidentielle/l-ancien-premier-ministre-francois-bayrou-n-est-pas-candidat-a-l-election-presidentielle-de-2027_8054486.html',
        date: '2026-06-10',
      },
    },
    events: [
      {
        date: '2026-06-10',
        type: 'withdrawal',
        label: "Il annonce qu'il ne sera pas candidat en 2027.",
        sources: [
          {
            label: 'franceinfo',
            url: 'https://www.franceinfo.fr/elections/presidentielle/l-ancien-premier-ministre-francois-bayrou-n-est-pas-candidat-a-l-election-presidentielle-de-2027_8054486.html',
            date: '2026-06-10',
          },
        ],
      },
    ],
  },
  {
    slug: 'laurent-wauquiez',
    status: 'withdrawn',
    movement: 'Les Républicains',
    summary:
      "Laurent Wauquiez a dit vouloir être candidat dès mars 2025. Le 1er juillet 2026, il a renoncé, demandé à Bruno Retailleau de « savoir se retirer » et apporté son soutien à Édouard Philippe.",
    events: [
      {
        date: '2026-07-01',
        type: 'withdrawal',
        label:
          'Il renonce à se présenter et apporte son soutien à Édouard Philippe.',
        sources: [
          {
            label: 'AFP / Orange Actualités',
            url: 'https://actu.orange.fr/politique/presidentielle-2027-laurent-wauquiez-invite-bruno-retailleau-a-se-retirer-et-apporte-son-soutien-a-edouard-philippe-magic-CNT000002qhxbJ.html',
            date: '2026-07-01',
          },
          { ...WIKI },
        ],
      },
    ],
  },
  {
    slug: 'gerald-darmanin',
    status: 'withdrawn',
    movement: 'Renaissance',
    summary:
      "Gérald Darmanin, garde des Sceaux, a renoncé le 17 août 2026 dans un entretien à La Voix du Nord, et s'est rangé derrière Édouard Philippe. Deux de ses proches au gouvernement l'avaient précédé.",
    quote: {
      text: "J'ai décidé de ne pas rajouter de la division et donc de ne pas être candidat.",
      source: {
        label: 'Le JDD',
        url: 'https://www.lejdd.fr/politique/ne-pas-rajouter-de-la-division-darmanin-renonce-a-se-presenter-en-2027-et-se-range-derriere-philippe-181314',
        date: '2026-08-17',
      },
    },
    events: [
      {
        date: '2026-08-17',
        type: 'withdrawal',
        label:
          "Il annonce qu'il ne sera pas candidat et apporte son soutien à Édouard Philippe.",
        sources: [
          {
            label: 'Le JDD',
            url: 'https://www.lejdd.fr/politique/ne-pas-rajouter-de-la-division-darmanin-renonce-a-se-presenter-en-2027-et-se-range-derriere-philippe-181314',
            date: '2026-08-17',
          },
          {
            label: 'France 3 Hauts-de-France',
            url: 'https://france3-regions.franceinfo.fr/hauts-de-france/nord-0/tourcoing/presidentielle-2027-gerald-darmanin-se-propose-d-etre-l-aiguillon-social-d-edouard-philippe-dans-la-course-a-l-elysee-et-renonce-officiellement-a-sa-propre-candidature-3403093.html',
            date: '2026-08-17',
          },
        ],
      },
    ],
  },

  {
    slug: 'philippe-brun',
    status: 'withdrawn',
    movement: 'Parti socialiste',
    summary:
      "Philippe Brun, député de l'Eure, s'était déclaré le 30 juin 2026 pour la primaire socialiste, sous le mot d'ordre « le candidat des salaires ». Il a été suspendu à titre conservatoire du Parti socialiste et exclu de la primaire le 16 septembre 2026, après des accusations de violences qu'il conteste.",
    events: [
      {
        date: '2026-06-30',
        type: 'declaration',
        label: 'Il annonce sa candidature à la primaire socialiste.',
        sources: [
          {
            label: 'CNEWS',
            url: 'https://www.cnews.fr/france/2026-08-19/presidentielle-2027-philippe-brun-loutsider-de-la-primaire-du-ps-devoile-son',
            date: '2026-08-19',
          },
        ],
      },
      {
        date: '2026-09-16',
        type: 'withdrawal',
        label:
          "Il est suspendu à titre conservatoire du Parti socialiste et exclu de la primaire de la gauche, après des accusations de violences qu'il conteste ; il annonce porter plainte pour dénonciation calomnieuse.",
        sources: [
          {
            label: 'franceinfo',
            url: 'https://www.franceinfo.fr/societe/justice/exclu-du-parti-socialiste-et-de-la-primaire-pour-la-presidentielle-philippe-brun-denonce-des-fausses-accusations-de-violences-et-annonce-deposer-plainte_8194358.html',
            date: '2026-09-16',
          },
          {
            label: 'LCP',
            url: 'https://lcp.fr/actualites/suspendu-du-ps-pour-des-accusations-de-violence-le-depute-philippe-brun-ne-participera',
            date: '2026-09-16',
          },
        ],
      },
    ],
  },
  {
    slug: 'fabien-verdier',
    status: 'withdrawn',
    movement: 'Parti socialiste',
    summary:
      "Fabien Verdier, ancien maire de Châteaudun et directeur d'hôpital, avait annoncé sa candidature le 3 septembre 2026 pour la primaire socialiste et démocratique, défendant la « justice territoriale ». Sa candidature a été écartée de la primaire le 16 septembre 2026, faute d'avoir réuni assez de soutiens.",
    events: [
      {
        date: '2026-09-03',
        type: 'declaration',
        label: "Il annonce sa candidature à la primaire socialiste, pour la « justice territoriale ».",
        sources: [WIKI],
      },
      {
        date: '2026-09-16',
        type: 'withdrawal',
        label: "Sa candidature est écartée de la primaire de la gauche, faute d'avoir réuni assez de soutiens.",
        sources: [
          {
            label: 'Mag Centre',
            url: 'https://www.magcentre.fr/377292-fabien-verdier-ecarte-de-la-primaire-de-la-gauche/',
            date: '2026-09-16',
          },
          {
            label: 'Radio Intensité',
            url: 'https://www.intensite.net/primaire-ps-place-publique-l-ex-maire-de-chateaudun-fabien-verdier-encore-prive-de-scrutin',
          },
        ],
      },
    ],
  },

  {
    slug: 'lydie-massard',
    feminine: true,
    status: 'withdrawn',
    movement: 'Union démocratique bretonne',
    summary:
      "Lydie Massard, ancienne députée européenne, s'était déclarée le 2 avril 2026 pour la primaire de la gauche, sur une ligne de République fédérale. Après l'abandon de cette primaire en juillet puis son recentrage par le Parti socialiste et Place publique sur leurs propres partis, elle a retiré sa candidature le 9 septembre 2026, dénonçant un manque de diversité sociale parmi les candidats.",
    events: [
      {
        date: '2026-04-02',
        type: 'declaration',
        label: "Elle annonce sa candidature à la primaire de la gauche pour l'UDB.",
        sources: [
          {
            label: 'UDB',
            url: 'https://www.udb.bzh/non-classifiee/lydie-massard-candidate-aux-primaires-de-la-gauche/',
          },
        ],
      },
      {
        date: '2026-07-09',
        type: 'step',
        label: "La primaire de la gauche est abandonnée après le vote du Parti socialiste.",
        sources: [WIKI],
      },
      {
        date: '2026-09-09',
        type: 'withdrawal',
        label:
          "Elle retire sa candidature après le recentrage de la primaire de la gauche par le Parti socialiste et Place publique sur leurs propres partis, dénonçant un manque de diversité sociale parmi les candidats.",
        sources: [
          {
            label: 'Le Télégramme',
            url: 'https://www.titrespresse.com/20671392603/ps-place-lydie',
            date: '2026-09-09',
          },
        ],
      },
    ],
  },

  {
    slug: 'jordan-bardella',
    status: 'withdrawn',
    movement: 'Rassemblement national',
    summary:
      "Jordan Bardella, président du Rassemblement national, a préparé une candidature tant que l'inéligibilité de Marine Le Pen n'était pas levée. Depuis l'arrêt d'appel du 7 juillet 2026, il soutient sa candidature et n'est pas candidat.",
    quote: {
      text: "Je me réjouis de la candidature de Marine Le Pen. Elle est notre candidate naturelle.",
      source: {
        label: 'France 24',
        url: 'https://www.france24.com/fr/france/20260708-jordan-bardella-se-r%C3%A9jouit-marine-le-pen-pr%C3%A9sidentielle-2027-extreme-droite-rassemblement-national-campagne',
        date: '2026-07-08',
      },
    },
    events: [
      {
        date: '2026-07-08',
        type: 'withdrawal',
        label: 'Il renonce à être candidat et apporte son soutien à Marine Le Pen.',
        sources: [
          {
            label: 'France 24',
            url: 'https://www.france24.com/fr/france/20260708-jordan-bardella-se-r%C3%A9jouit-marine-le-pen-pr%C3%A9sidentielle-2027-extreme-droite-rassemblement-national-campagne',
            date: '2026-07-08',
          },
        ],
      },
    ],
  },

  {
    slug: 'bernard-cazeneuve',
    status: 'withdrawn',
    movement: 'La Convention',
    summary:
      "Bernard Cazeneuve avait annoncé sa candidature le 16 juillet 2026 dans un entretien au Parisien, sans passer par la primaire socialiste. Le 12 octobre 2026, au lendemain de la victoire de Raphaël Glucksmann à cette primaire, il le félicite et appelle à rassembler largement autour de lui. Le 18 décembre, il officialise son soutien lors d'une conférence de presse commune avec le candidat.",
    quote: {
      text: "Il importe désormais de rassembler largement autour d'un projet pour la Nation.",
      source: {
        label: 'X (Bernard Cazeneuve)',
        url: 'https://x.com/BCazeneuve/status/2109555265859109197',
        date: '2026-10-12',
      },
    },
    events: [
      {
        date: '2026-07-16',
        type: 'declaration',
        label: "Il annonce sa candidature dans un entretien au Parisien, hors primaire.",
        sources: [WIKI],
      },
      {
        date: '2026-10-12',
        type: 'withdrawal',
        label:
          "Il félicite Raphaël Glucksmann pour sa victoire à la primaire et appelle à rassembler largement : il se range derrière lui.",
        sources: [
          {
            label: 'X (Bernard Cazeneuve)',
            url: 'https://x.com/BCazeneuve/status/2109555265859109197',
            date: '2026-10-12',
          },
        ],
      },
      {
        date: '2026-12-18',
        type: 'step',
        label:
          'Il officialise son soutien à Raphaël Glucksmann lors d’une conférence de presse commune à Paris et appelle à « un large rassemblement ».',
        sources: [
          {
            label: 'LCP',
            url: 'https://lcp.fr/actualites/presidentielle-2027-bernard-cazeneuve-officialise-son-soutien-a-la-candidature-de',
            date: '2026-12-18',
          },
        ],
      },
    ],
  },

  {
    slug: 'francois-ruffin',
    status: 'withdrawn',
    movement: 'Debout !',
    summary:
      "François Ruffin s'était déclaré le 1er avril 2025, en demandant que la gauche se choisisse un candidat unique par une primaire. Après l'abandon de la primaire unitaire en juillet 2026, Raphaël Glucksmann lui a refusé l'entrée dans la primaire socialiste et démocratique, et il a poursuivi seul sa campagne en appelant à l'union. Le 21 novembre 2026, il a retiré sa candidature, constatant l'« impasse » de sa campagne faute de primaire de toute la gauche. Il ne soutient aucun candidat à ce jour.",
    quote: {
      text: "Face au risque du pire, je retire ma candidature à l'élection présidentielle.",
      source: {
        label: 'CNEWS (AFP)',
        url: 'https://www.cnews.fr/france/2026-11-21/presidentielle-2027-francois-ruffin-annonce-le-retrait-de-sa-candidature-1958831',
        date: '2026-11-21',
      },
    },
    events: [
      {
        date: '2025-04-01',
        type: 'declaration',
        label: "Il annonce sa candidature et propose une primaire à toute la gauche.",
        sources: [WIKI],
      },
      {
        date: '2026-07-09',
        type: 'step',
        label:
          "La primaire de la gauche est abandonnée après le vote du Parti socialiste ; il maintient sa candidature.",
        sources: [
          {
            label: 'Public Sénat',
            url: 'https://www.publicsenat.fr/actualites/politique/presidentielle-2027-a-la-bellevilloise-faure-tondelier-ruffindans-les-sables-mouvants-de-la-primaire',
          },
        ],
      },
      {
        date: '2026-09-08',
        type: 'step',
        label:
          "Raphaël Glucksmann refuse d'ouvrir la primaire socialiste et démocratique à sa candidature, au nom de règles déjà validées par les militants.",
        sources: [
          {
            label: 'LCP',
            url: 'https://lcp.fr/actualites/on-ne-change-pas-les-regles-en-cours-de-jeu-glucksmann-ferme-la-porte-a-ruffin-et',
            date: '2026-09-08',
          },
        ],
      },
      {
        date: '2026-09-12',
        type: 'step',
        label:
          "Il renonce à rejoindre la primaire socialiste et lance, à la Fête de l'Humanité, un appel à l'union par-delà les partis.",
        sources: [
          {
            label: 'Orange Actualités',
            url: 'https://actu.orange.fr/videos/actu-locale/a-la-fete-de-l-huma-francois-ruffin-abandonne-l-idee-de-participer-a-la-primaire-socialiste-CNT000002rRCyO.html',
            date: '2026-09-12',
          },
        ],
      },
      {
        date: '2026-11-06',
        type: 'step',
        label:
          "Il dit ne pas exclure de retirer sa candidature si une solution se dégageait à gauche pour battre Marine Le Pen au second tour, en écartant Jean-Luc Mélenchon au vu des sondages de second tour, mais sans voir cette solution à ce jour.",
        sources: [
          {
            label: "Orange Actualités / L'Express",
            url: 'https://actu.orange.fr/politique/presidentielle-2027-francois-ruffin-n-exclut-pas-de-renoncer-si-cela-permet-de-battre-marine-le-pen-l-express-via-6medias-CNT000002tAInn.html',
            date: '2026-11-06',
          },
          {
            label: 'Parlons Politique',
            url: 'https://www.parlons-politique.fr/elections/presidentielle-2027-ruffin-conditionne-son-retrait-a-une-gauche-capable-de-battre-marine-le-pen-au-second-tour_30881/',
            date: '2026-11-06',
          },
        ],
      },
      {
        date: '2026-11-21',
        type: 'withdrawal',
        label:
          "Il retire sa candidature, faute d'une primaire de toute la gauche, sans soutenir aucun candidat.",
        sources: [
          {
            label: 'CNEWS (AFP)',
            url: 'https://www.cnews.fr/france/2026-11-21/presidentielle-2027-francois-ruffin-annonce-le-retrait-de-sa-candidature-1958831',
            date: '2026-11-21',
          },
        ],
      },
    ],
  },
  {
    slug: 'patrick-sebastien',
    status: 'withdrawn',
    movement: 'Ça suffit',
    summary:
      "Patrick Sébastien a lancé le mouvement « Ça suffit », une plateforme qui recueille les propositions des Français pour les porter aux candidats de 2027. Interrogé sur une candidature à lui, il répond qu'il ne se présente à rien. Le 28 octobre 2026, sur Sud Radio, il dit que s'il devait voter aujourd'hui, il voterait pour David Lisnard.",
    quote: {
      text: "Je ne me présente à rien. Je ne veux pas être président de la République.",
      source: {
        label: 'VL Média',
        url: 'https://vl-media.fr/est-ce-que-patrick-sebastien-sera-candidat-a-la-presidentielle-2027/',
      },
    },
    events: [
      {
        date: '2026-10-28',
        type: 'withdrawal',
        label: "Il écarte de nouveau une candidature et dit qu'il voterait aujourd'hui pour David Lisnard.",
        sources: [
          {
            label: 'Sud Radio',
            url: 'https://www.sudradio.fr/sud-radio/patrick-sebastien-un-2e-tour-glucksmann-lisnard-ca-me-plairait',
            date: '2026-10-28',
          },
        ],
      },
    ],
  },
  {
    slug: 'karim-bouamrane',
    status: 'withdrawn',
    movement: 'La France humaine et forte',
    summary:
      "Karim Bouamrane, maire de Saint-Ouen-sur-Seine, a annoncé sa candidature le 9 juin 2026 sur France Inter, portée par son mouvement La France humaine et forte. Il a refusé de participer à la primaire socialiste, qu'il jugeait trop fermée. Le 3 décembre 2026, sur BFMTV, il a retiré sa candidature pour soutenir Raphaël Glucksmann.",
    quote: {
      text: "Je suis candidat parce que depuis que je suis en responsabilité, j'ai pris conscience de notre force.",
      source: {
        label: 'Le Figaro',
        url: 'https://www.lefigaro.fr/politique/presidentielle-2027-je-suis-candidat-annonce-karim-bouamrane-ps-20260609',
        date: '2026-06-09',
      },
    },
    events: [
      {
        date: '2026-06-09',
        type: 'declaration',
        label: 'Il annonce sa candidature sur France Inter.',
        sources: [
          {
            label: 'Le Figaro',
            url: 'https://www.lefigaro.fr/politique/presidentielle-2027-je-suis-candidat-annonce-karim-bouamrane-ps-20260609',
            date: '2026-06-09',
          },
          {
            label: 'CNEWS',
            url: 'https://www.cnews.fr/france/2026-06-09/karim-bouamrane-maire-ps-de-saint-ouen-annonce-sa-candidature-lelection',
            date: '2026-06-09',
          },
        ],
      },
      {
        date: '2026-08-26',
        type: 'step',
        label: "Il confirme qu'il ne participera pas à la primaire socialiste, qu'il juge trop fermée.",
        sources: [
          {
            label: 'CNEWS',
            url: 'https://www.cnews.fr/france/2026-08-26/presidentielle-2027-karim-bouamrane-ne-participera-pas-la-primaire-socialiste',
            date: '2026-08-26',
          },
          {
            label: 'Europe 1',
            url: 'https://www.europe1.fr/politique/elle-ne-mobilise-pas-toute-la-famille-sociale-democrate-karim-bouamrane-explique-pourquoi-il-ne-participera-pas-a-la-primaire-de-la-gauche-1060409',
          },
        ],
      },
      {
        date: '2026-12-03',
        type: 'withdrawal',
        label: 'Il retire sa candidature sur BFMTV et apporte son soutien à Raphaël Glucksmann.',
        sources: [
          {
            label: 'LCP',
            url: 'https://lcp.fr/actualites/presidentielle-2027-karim-bouamrane-le-maire-ps-de-saint-ouen-retire-sa-candidature-et',
            date: '2026-12-03',
          },
        ],
      },
    ],
  },
  // --- Pas encore candidats ---
  {
    slug: 'parti-animaliste',
    status: 'declared',
    movement: 'Parti animaliste',
    summary:
      "Le Parti animaliste est un parti fondé en 2016 autour de la cause animale. Il présente des listes aux élections européennes et législatives. Le 2 octobre 2026, il a annoncé que sa cofondatrice Mira Markovic porterait sa candidature à la présidentielle. Ses positions sont intégrées au quiz pour représenter cette sensibilité politique.",
    events: [
      {
        date: '2016-11-14',
        type: 'declaration',
        label: 'Le Parti animaliste est officiellement fondé.',
        sources: [
          {
            label: 'Wikipédia — Parti animaliste',
            url: 'https://fr.wikipedia.org/wiki/Parti_animaliste',
          },
        ],
      },
      {
        date: '2026-10-02',
        type: 'step',
        label: 'Il annonce que sa cofondatrice Mira Markovic portera sa candidature à la présidentielle.',
        sources: [
          {
            label: 'CNEWS',
            url: 'https://www.cnews.fr/france/2026-10-02/presidentielle-2027-si-nous-ne-sommes-pas-la-personne-ne-parle-des-animaux',
            date: '2026-10-02',
          },
          {
            label: 'Parti animaliste',
            url: 'https://parti-animaliste.fr/news/communique-de-presse/mira-markovic-representera-le-parti-animaliste-a-la-presidentielle',
            date: '2026-10-02',
          },
        ],
      },
    ],
  },
  {
    slug: 'parti-pirate',
    status: 'declared',
    movement: 'Parti pirate',
    summary:
      "Le Parti pirate est un parti fondé en 2006, membre du mouvement international des partis pirates. Il défend les libertés numériques, la transparence et la démocratie directe.",
    events: [
      {
        date: '2006-06-21',
        type: 'declaration',
        label: 'Le Parti pirate français est officiellement fondé.',
        sources: [
          {
            label: 'Wikipédia — Parti pirate (France)',
            url: 'https://fr.wikipedia.org/wiki/Parti_pirate_(France)',
          },
        ],
      },
    ],
  },
];
