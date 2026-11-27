import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';

const directory = dirname(fileURLToPath(import.meta.url));
const svg = await readFile(join(directory, 'frontpage.svg'), 'utf8');
const renderer = new Resvg(svg, {
  fitTo: { mode: 'width', value: 1024 },
  font: {
    loadSystemFonts: false,
    defaultFontFamily: 'Inter',
    fontFiles: [
      join(directory, 'fonts', 'Inter-Regular.ttf'),
      join(directory, 'fonts', 'Inter-Bold.ttf'),
    ],
  },
});
const png = renderer.render().asPng();
await writeFile(join(directory, 'entry.png'), png);

const mainPath = join(directory, 'main.ts');
const main = await readFile(mainPath, 'utf8');
const embeddedPngPattern = /^const embeddedPngBase64 = '.*';$/m;
if (!embeddedPngPattern.test(main)) {
  throw new Error('Could not find embeddedPngBase64 constant in main.ts');
}
const updatedMain = main.replace(
  embeddedPngPattern,
  `const embeddedPngBase64 = '${png.toString('base64')}';`,
);
await writeFile(mainPath, updatedMain);
