// @vitest-environment jsdom
import { afterEach, expect, test } from 'vitest';
import { rendreInerte } from './inerte';

afterEach(() => {
  document.body.innerHTML = '';
});

test('rend inertes les frères à chaque niveau, puis restaure sans toucher un inert préexistant', () => {
  document.body.innerHTML = `
    <nav id="evitement"></nav>
    <div id="cadre"><header id="cible"><b id="dedans"></b></header><main id="frere"></main><aside id="deja" inert></aside></div>
    <footer id="pied"></footer>`;
  const inerte = (id: string) => document.getElementById(id)!.hasAttribute('inert');

  const retirer = rendreInerte(document.getElementById('cible')!);

  expect(['evitement', 'frere', 'deja', 'pied'].map(inerte)).toEqual([true, true, true, true]);
  expect(['cadre', 'cible', 'dedans'].map(inerte)).toEqual([false, false, false]);
  expect(document.body.hasAttribute('inert')).toBe(false);

  retirer();

  expect(['evitement', 'frere', 'deja', 'pied'].map(inerte)).toEqual([false, false, true, false]);
});
