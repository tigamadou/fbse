/** Repli d'un avatar : « Cotonou Titans » → « CT », « Kpakpato » → « KP ». */
export function initiales(nom: string): string {
  const [premier = '', second] = nom.split(/[\s_-]+/).filter(Boolean);
  // Par points de code : un caractère hors du plan de base ne se coupe pas en deux
  const lettres = second ? [Array.from(premier)[0], Array.from(second)[0]] : Array.from(premier).slice(0, 2);
  return lettres.join('').toUpperCase();
}
