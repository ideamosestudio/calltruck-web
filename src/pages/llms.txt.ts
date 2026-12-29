import { pages, site } from '../config/site';
import { contact, plain, readingUrl, terms } from '../config/reading';
export function GET() {
  const list = (services: boolean) =>
    pages
      .filter((p) => Boolean(p.service) === services)
      .map(
        (p) =>
          '- [' +
          p.name +
          '](' +
          site.url +
          p.path +
          '): ' +
          p.description +
          ' [Texto](' +
          readingUrl(p) +
          ')',
      )
      .join('\n');
  return plain(
    [
      '# Calltruck',
      '> ' +
        site.legalName +
        ' ofrece transporte para particulares, distribución nacional para empresas y almacenamiento en Paso del Rey, Moreno, Buenos Aires, Argentina.',
      '## Servicios',
      list(true),
      '## Empresa y contacto',
      list(false),
      contact,
      terms,
      '## Recursos',
      '- [Información completa y preguntas frecuentes](' +
        site.url +
        'llms-full.txt)\n- [Mapa del sitio](' +
        site.url +
        'sitemap-index.xml)',
    ].join('\n\n'),
  );
}
