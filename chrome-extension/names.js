// `patterns`: every way the page may write the name. Full names come first in the
// final regex (sorted by length), so "Marine Le Pen" wins over "Le Pen".
// A last name alone is listed only when it is not a common word or first name
// (no "Philippe", "Bertrand", "Hollande", "Mathieu"...).
const CANDIDATES = [
  { slug: 'nathalie-arthaud', nickname: 'Schtroumpf Lénine', patterns: ['Nathalie Arthaud', 'Arthaud'] },
  { slug: 'francois-asselineau', nickname: 'Schtroumpf anti-Europe', patterns: ['François Asselineau', 'Asselineau'] },
  { slug: 'delphine-batho', nickname: 'Schtroumpfette lampe à huile', patterns: ['Delphine Batho', 'Batho'] },
  { slug: 'xavier-bertrand', nickname: "Schtroumpf candidat qui s'en va", patterns: ['Xavier Bertrand'] },
  { slug: 'nicolas-dupont-aignan', nickname: 'Schtroumpf assis', patterns: ['Nicolas Dupont-Aignan', 'Dupont-Aignan'] },
  { slug: 'marine-le-pen', nickname: 'Schtroumpfette aux bracelets', patterns: ['Marine Le Pen', 'Mme Le Pen', 'Le Pen'] },
  { slug: 'edouard-philippe', nickname: 'Schtroumpf bicolore', patterns: ['Édouard Philippe', 'Edouard Philippe'] },
  { slug: 'david-lisnard', nickname: 'Schtroumpf tronçonneuse', patterns: ['David Lisnard', 'Lisnard'] },
  { slug: 'gabriel-attal', nickname: 'Schtroumpf abaya', patterns: ['Gabriel Attal', 'Attal'] },
  { slug: 'raphael-glucksmann', nickname: 'Schtroumpf mou', patterns: ['Raphaël Glucksmann', 'Raphael Glucksmann', 'Glucksmann'] },
  { slug: 'francois-hollande', nickname: 'Schtroumpf flamby', patterns: ['François Hollande', 'Francois Hollande'] },
  { slug: 'jean-luc-melenchon', nickname: 'Schtroumpf grognon', patterns: ['Jean-Luc Mélenchon', 'Jean-Luc Melenchon', 'Mélenchon', 'Melenchon'] },
  { slug: 'bruno-retailleau', nickname: "Schtroumpf de l'ordre", patterns: ['Bruno Retailleau', 'Retailleau'] },
  { slug: 'fabien-roussel', nickname: 'Schtroumpf steak-frites', patterns: ['Fabien Roussel'] },
  { slug: 'eric-zemmour', nickname: 'Schtroumpf aux pieds noirs', patterns: ['Éric Zemmour', 'Eric Zemmour', 'Zemmour'] },
  { slug: 'dominique-de-villepin', nickname: 'Schtroumpf Napoléon', patterns: ['Dominique de Villepin', 'Villepin'] },
  { slug: 'juan-branco', nickname: 'Schtroumpf guillotin', patterns: ['Juan Branco'] },
  { slug: 'parti-animaliste', nickname: 'Schtroumpf chat', patterns: ['Parti animaliste'] },
  { slug: 'parti-pirate', nickname: 'Schtroumpf pirate', patterns: ['Parti pirate'] },
  { slug: 'sylvain-durif', nickname: 'Schtroumpf cosmique', patterns: ['Sylvain Durif', 'Durif'] },
  { slug: 'natacha-polony', nickname: 'Schtroumpfette Marianne', patterns: ['Natacha Polony', 'Polony'] },
  { slug: 'teddy-riner', nickname: 'Schtroumpf ippon', patterns: ['Teddy Riner', 'Riner'] },
  { slug: 'francis-lalanne', nickname: 'Schtroumpf highlander', patterns: ['Francis Lalanne'] },
  { slug: 'florian-philippot', nickname: 'Schtroumpf manif', patterns: ['Florian Philippot', 'Philippot'] },
  { slug: 'karim-bouamrane', nickname: 'Schtroumpf poulet', patterns: ['Karim Bouamrane', 'Bouamrane'] },
  { slug: 'anasse-kazib', nickname: 'Schtroumpf cheminot', patterns: ['Anasse Kazib', 'Kazib'] },
  { slug: 'selma-labib', nickname: 'Schtroumpfette Trotski', patterns: ['Selma Labib'] },
  { slug: 'clara-egger', nickname: 'Schtroumpfette main levée', patterns: ['Clara Egger'] },
  { slug: 'antoine-mikolajczak', nickname: 'Schtroumpf éolien', patterns: ['Antoine Mikolajczak', 'Mikolajczak'] },
  { slug: 'benoit-mathieu', nickname: 'Schtroumpf vélo', patterns: ['Benoît Mathieu', 'Benoit Mathieu'] },
  { slug: 'olivier-becht', nickname: 'Schtroumpf anonyme', patterns: ['Olivier Becht', 'Becht'] },
];

// Matched first and left untouched, so "Le Pen" alone does not rename her father.
const IGNORED = ['Jean-Marie Le Pen', 'Marion Maréchal-Le Pen', 'Marion Maréchal Le Pen'];
