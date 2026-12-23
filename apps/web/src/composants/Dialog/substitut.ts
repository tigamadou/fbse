/**
 * Pour les tests seulement : jsdom n'a ni `showModal` ni `close`. N'imite ni le focus, ni Échap, ni l'inertie,
 * qui se testent au navigateur. Rend la fonction qui retire le substitut.
 */
export function installerSubstitutDialog(): () => void {
  const prototype = HTMLDialogElement.prototype;
  prototype.showModal = function () {
    this.setAttribute('open', '');
  };
  prototype.close = function () {
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };

  return () => {
    Reflect.deleteProperty(prototype, 'showModal');
    Reflect.deleteProperty(prototype, 'close');
  };
}
