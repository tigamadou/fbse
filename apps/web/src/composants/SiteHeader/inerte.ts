/** Rend inerte tout ce qui n'est pas l'élément ; la fonction rendue retire seulement ce qu'elle a posé. */
export function rendreInerte(element: HTMLElement): () => void {
  const poses: Element[] = [];

  for (let noeud = element; noeud !== document.body && noeud.parentElement; noeud = noeud.parentElement) {
    for (const frere of noeud.parentElement.children) {
      if (frere === noeud || frere.hasAttribute('inert')) continue;
      frere.setAttribute('inert', '');
      poses.push(frere);
    }
  }

  return () => poses.forEach((frere) => frere.removeAttribute('inert'));
}
