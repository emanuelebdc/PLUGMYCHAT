import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
const local = name => new URL(name, import.meta.url);
const [html, js, taxonomy] = await Promise.all([
  readFile(local('./index.html'), 'utf8'),
  readFile(local('./app.js'), 'utf8'),
  readFile(local('../../config/catalog-taxonomy.json'), 'utf8'),
]);
const groups = JSON.parse(taxonomy);
await mkdir(local('./dist/'), { recursive: true });
await Promise.all([
  copyFile(local('./worker.mjs'), local('./dist/worker.mjs')),
  writeFile(local('./dist/bundle.mjs'), 'export const html = ' + JSON.stringify(html) +
    ';\nexport const js = ' + JSON.stringify(js) + ';\nexport const groups = ' + JSON.stringify(groups) + ';\n'),
]);
console.log('Preview build ready in experiments/search-onboarding/dist/.');
