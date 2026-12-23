/** Lecteur des tests : ZXing-C++, sans code commun avec le générateur `uqr`. */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { prepareZXingModule, readBarcodes } from 'zxing-wasm/reader';

// Par défaut, la bibliothèque télécharge son wasm d'un CDN
const wasm = createRequire(import.meta.url).resolve('zxing-wasm/reader/zxing_reader.wasm');
prepareZXingModule({ overrides: { wasmBinary: new Uint8Array(readFileSync(wasm)).buffer } });

export async function lireQr(png: Uint8Array): Promise<{ texte: string; correction: string }> {
  const [resultat] = await readBarcodes(png, { formats: ['QRCode'], tryHarder: true });

  return { texte: resultat!.text, correction: resultat!.ecLevel };
}
