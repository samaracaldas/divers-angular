// Converte o conteúdo de content/ em módulos TypeScript que o Angular importa no build.
// Roda antes de start, build e test (scripts "pre*" do package.json).
//
// Gera:
//   src/app/content/generated/posts.index.ts   metadados de todos os posts (vão no bundle da listagem)
//   src/app/content/generated/posts/<slug>.ts  HTML e índice de cada post (chunk carregado sob demanda)
//   src/app/content/generated/post-loaders.ts  mapa slug -> import() dinâmico
//   src/app/content/generated/dive-sites.ts    pontos de mergulho validados
//   public/sitemap.xml
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';
import { Marked } from 'marked';

const SITE_URL = 'https://divers-angular.vercel.app';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const postsDir = join(root, 'content', 'posts');
const outDir = join(root, 'src', 'app', 'content', 'generated');

const CATEGORIES = ['iniciantes', 'equipamentos', 'pontos', 'seguranca'];
const COVERS = ['about1', 'about2', 'about3', 'hero'];
const LEVELS = ['iniciante', 'intermediario', 'avancado'];
const WORDS_PER_MINUTE = 200;

const errors = [];
const fail = (file, msg) => errors.push(`${file}: ${msg}`);

export function slugify(text) {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function renderPost(markdown) {
  const toc = [];
  const used = new Set();
  const marked = new Marked({
    gfm: true,
    renderer: {
      heading({ tokens, depth, text }) {
        const inner = this.parser.parseInline(tokens);
        let id = slugify(text);
        while (used.has(id)) id += '-2';
        used.add(id);
        if (depth === 2 || depth === 3) toc.push({ id, text, level: depth });
        return `<h${depth} id="${id}">${inner}</h${depth}>\n`;
      },
    },
  });
  return { html: marked.parse(markdown), toc };
}

const ts = (value) => JSON.stringify(value, null, 2);

// ---------- Posts ----------
rmSync(outDir, { recursive: true, force: true });
mkdirSync(join(outDir, 'posts'), { recursive: true });

const posts = [];
for (const file of readdirSync(postsDir).filter((f) => f.endsWith('.md'))) {
  const slug = basename(file, '.md');
  const { data, content } = matter(readFileSync(join(postsDir, file), 'utf8'));

  if (!/^[a-z0-9-]+$/.test(slug)) fail(file, 'o nome do arquivo vira a URL: use só a-z, 0-9 e hífen');
  for (const field of ['title', 'description', 'date', 'category', 'cover']) {
    if (!data[field]) fail(file, `falta "${field}" no frontmatter`);
  }
  if (data.category && !CATEGORIES.includes(data.category)) {
    fail(file, `categoria "${data.category}" inválida (use ${CATEGORIES.join(', ')})`);
  }
  if (data.cover && !COVERS.includes(data.cover)) fail(file, `capa "${data.cover}" inválida`);

  const date = data.date instanceof Date ? data.date.toISOString().slice(0, 10) : String(data.date);
  const words = content.split(/\s+/).filter(Boolean).length;
  const body = renderPost(content);

  posts.push({
    slug,
    title: data.title,
    description: data.description,
    date,
    category: data.category,
    cover: data.cover,
    readingMinutes: Math.max(1, Math.round(words / WORDS_PER_MINUTE)),
  });

  writeFileSync(
    join(outDir, 'posts', `${slug}.ts`),
    `// Gerado por scripts/build-content.mjs a partir de content/posts/${file}. Não edite.\n` +
      `import type { PostBody } from '../../content.models';\n\n` +
      `const body: PostBody = ${ts(body)};\n\nexport default body;\n`,
  );
}
posts.sort((a, b) => b.date.localeCompare(a.date));

writeFileSync(
  join(outDir, 'posts.index.ts'),
  `// Gerado por scripts/build-content.mjs. Não edite.\n` +
    `import type { PostMeta } from '../content.models';\n\n` +
    `export const POSTS: readonly PostMeta[] = ${ts(posts)};\n`,
);

writeFileSync(
  join(outDir, 'post-loaders.ts'),
  `// Gerado por scripts/build-content.mjs. Não edite.\n` +
    `// Um import() por post: cada post vira um chunk separado e só é baixado quando aberto.\n` +
    `import type { PostBody } from '../content.models';\n\n` +
    `export const POST_LOADERS: Record<string, () => Promise<PostBody>> = {\n` +
    posts.map((p) => `  '${p.slug}': () => import('./posts/${p.slug}').then((m) => m.default),`).join('\n') +
    `\n};\n`,
);

// ---------- Pontos de mergulho ----------
const sitesFile = 'content/dive-sites.json';
const sites = JSON.parse(readFileSync(join(root, sitesFile), 'utf8'));
const ids = new Set();
for (const s of sites) {
  const where = `${sitesFile} (${s.id})`;
  if (ids.has(s.id)) fail(where, 'id repetido');
  ids.add(s.id);
  if (!LEVELS.includes(s.level)) fail(where, `nível "${s.level}" inválido`);
  if (s.waterTemp?.length !== 12) fail(where, 'waterTemp precisa de 12 valores (jan a dez)');
  if (!s.bestMonths?.every((m) => m >= 1 && m <= 12)) fail(where, 'bestMonths vai de 1 a 12');
  if (s.depth?.[0] > s.depth?.[1]) fail(where, 'profundidade mínima maior que a máxima');
}
writeFileSync(
  join(outDir, 'dive-sites.ts'),
  `// Gerado por scripts/build-content.mjs a partir de ${sitesFile}. Não edite.\n` +
    `import type { DiveSite } from '../content.models';\n\n` +
    `export const DIVE_SITES: readonly DiveSite[] = ${ts(sites)};\n`,
);

// ---------- Sitemap ----------
const urls = [
  { loc: '/', lastmod: posts[0]?.date },
  { loc: '/blog', lastmod: posts[0]?.date },
  { loc: '/pontos' },
  ...posts.map((p) => ({ loc: `/blog/${p.slug}`, lastmod: p.date })),
  ...sites.map((s) => ({ loc: `/pontos/${s.id}` })),
];
writeFileSync(
  join(root, 'public', 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls
      .map(
        (u) =>
          `  <url><loc>${SITE_URL}${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`,
      )
      .join('\n') +
    `\n</urlset>\n`,
);

if (errors.length) {
  console.error(`Conteúdo inválido:\n  ${errors.join('\n  ')}`);
  process.exit(1);
}
console.log(`Conteúdo gerado: ${posts.length} posts, ${sites.length} pontos de mergulho.`);
