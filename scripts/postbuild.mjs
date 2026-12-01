// A Vercel serve public/404.html (aqui, dist/.../browser/404.html) para endereços que não existem,
// com status 404 de verdade. Reaproveita a página 404 pré-renderizada pelo Angular.
import { copyFileSync } from 'node:fs';

const out = 'dist/divers-angular/browser';
copyFileSync(`${out}/nao-encontrado/index.html`, `${out}/404.html`);
console.log('404.html criado a partir de /nao-encontrado.');
