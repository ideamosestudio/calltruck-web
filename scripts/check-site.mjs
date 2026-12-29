import { readFile, readdir, access } from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';

const root = path.resolve('dist');
const origin = 'https://calltruck.com.ar';
const base = '/';
const walk = async (dir) =>
  (
    await Promise.all(
      (await readdir(dir, { withFileTypes: true })).map((entry) =>
        entry.isDirectory()
          ? walk(path.join(dir, entry.name))
          : path.join(dir, entry.name),
      ),
    )
  ).flat();
const files = await walk(root);
const pages = files.filter((file) => file.endsWith('index.html'));
const descriptions = new Set();
const sitemap = await readFile(path.join(root, 'sitemap-0.xml'), 'utf8');
const indexText = await readFile(path.join(root, 'llms.txt'), 'utf8');
const fullText = await readFile(path.join(root, 'llms-full.txt'), 'utf8');
assert(indexText.includes(origin + '/llms-full.txt'));
const titles = new Set();
const checked = new Set();
for (const file of pages) {
  const html = await readFile(file, 'utf8');
  assert(
    !/[←-⇿➔➜➝➞▶◀]/u.test(html),
    `${file}: controls use vector icons, not text arrows`,
  );
  assert(
    !/>\s*0[1-9](?:\s*<|\s*\/|—)/u.test(html),
    file + ' decorative numbering',
  );
  const relative = path
    .relative(root, file)
    .replaceAll('\\', '/')
    .replace(/index\.html$/, '');
  const canonical = `${origin}${base}${relative}`;
  assert.equal(
    (html.match(/<h1[\s>]/g) || []).length,
    1,
    `${relative}: single H1`,
  );
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  assert(title && !titles.has(title), `${relative}: unique title`);
  titles.add(title);
  assert(
    html.includes(`rel="canonical" href="${canonical}"`),
    `${relative}: canonical`,
  );
  assert(
    /name="description" content="[^"]+"/.test(html),
    `${relative}: description`,
  );
  const description = html.match(/name="description" content="([^"]+)"/)?.[1];
  assert(!descriptions.has(description), relative + ' duplicate description');
  descriptions.add(description);
  assert(
    sitemap.includes('<loc>' + canonical + '</loc>'),
    relative + ' sitemap',
  );
  const preview = html.match(/property="og:image" content="([^"]+)"/)?.[1];
  assert(preview && new URL(preview).origin === origin);
  await access(path.join(root, new URL(preview).pathname));
  assert(html.includes('property="og:url" content="' + canonical + '"'));
  const json = html.match(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
  )?.[1];
  assert(
    JSON.parse(json)['@graph'].some((item) => item['@type'] === 'Organization'),
  );
  const graph = JSON.parse(json)['@graph'];
  const filename = (relative.slice(0, -1) || 'inicio') + '.txt';
  const alternate = origin + '/lectura/' + filename;
  const text = await readFile(path.join(root, 'lectura', filename), 'utf8');
  assert(
    html.includes('href="' + alternate + '"') && indexText.includes(alternate),
  );
  for (const doc of [text, fullText, indexText]) {
    assert(doc.includes('(' + canonical + ')'), canonical);
    for (const value of [
      'info@calltruck.com.ar',
      '+54 11 3799-7864',
      '+54 11 3787-4158',
      'La Santa María 728',
    ]) {
      assert(
        doc.includes(value) && html.includes(value),
        relative + ' ' + value,
      );
    }
    assert(!/undefined|\[object Object\]/.test(doc));
  }
  const web = graph.find((item) => item['@id'] === canonical + '#webpage');
  assert(web && graph.some((item) => item['@id'] === web.mainEntity['@id']));
  if (graph.some((item) => item['@type'] === 'Service')) {
    assert(web.hasPart.length === 3);
    for (const question of web.hasPart) {
      for (const value of [question.name, question.acceptedAnswer.text]) {
        assert(
          html.split('<body').at(-1).includes(value) &&
            text.includes(value) &&
            fullText.includes(value),
          value,
        );
      }
    }
  }
  if (relative)
    assert.equal(
      graph
        .find((item) => item['@id'] === web.breadcrumb['@id'])
        .itemListElement.at(-1).item,
      canonical,
    );
  assert(
    !/http:\/\//.test(html.replaceAll('http://www.w3.org/2000/svg', '')),
    `${relative}: no insecure URLs`,
  );
  for (const image of html.matchAll(/<img\b[^>]+>/g)) {
    assert(/\balt(?:=|\s|>)/.test(image[0]), `${relative}: image alt`);
    assert(
      /\bwidth=/.test(image[0]) && /\bheight=/.test(image[0]),
      `${relative}: image dimensions`,
    );
  }
  const references = [...html.matchAll(/\b(?:src|href)="([^"]+)"/g)].map(
    (match) => match[1],
  );
  for (const [, srcset] of html.matchAll(/\bsrcset="([^"]+)"/g))
    references.push(
      ...srcset.split(',').map((candidate) => candidate.trim().split(/\s+/)[0]),
    );
  for (const reference of references) {
    const url = new URL(reference.replaceAll('&amp;', '&'), `${origin}${base}`);
    if (url.origin !== origin || !url.pathname.startsWith(base)) continue;
    const target = path.join(
      root,
      decodeURIComponent(url.pathname.slice(base.length)),
      url.pathname.endsWith('/') ? 'index.html' : '',
    );
    if (checked.has(target)) continue;
    await access(target).catch(() => {
      throw new Error(`${relative}: missing ${url.pathname}`);
    });
    checked.add(target);
  }
}
assert.equal(pages.length, 7);
assert(
  (await readFile(path.join(root, 'sitemap-0.xml'), 'utf8')).includes(
    `${origin}${base}contacto/`,
  ),
);
assert(
  (await readFile(path.join(root, 'llms.txt'), 'utf8')).includes(
    'info@calltruck.com.ar',
  ),
);
console.log(
  `Verified ${pages.length} pages, SEO metadata, structured data, image dimensions and ${checked.size} local resources.`,
);
