// @vitest-environment node
import path from 'node:path';
import sharp from 'sharp';
import { expect, test } from 'vitest';
import { IMAGE_PARTAGE_DEFAUT } from './metadonnees';

const FICHIER = path.join(import.meta.dirname, '../../public', IMAGE_PARTAGE_DEFAUT);

test('le fichier est un JPEG de 1200 × 630', async () => {
  expect(await sharp(FICHIER).metadata()).toMatchObject({ format: 'jpeg', width: 1200, height: 630 });
});

test('il n’est pas uni : le sigle s’y lit', async () => {
  const { channels } = await sharp(FICHIER).stats();

  expect(channels[0]!.stdev).toBeGreaterThan(0);
});
