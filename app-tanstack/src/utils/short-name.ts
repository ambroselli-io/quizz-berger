export const shortName = (pseudo: string) => {
  const space = pseudo.indexOf(' ');
  if (space < 1) return pseudo;
  return `${pseudo[0]}. ${pseudo.slice(space + 1)}`;
};
