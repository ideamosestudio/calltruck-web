import { pages, site } from '../config/site';
import { contact, plain, section, terms } from '../config/reading';
export function GET() {
  return plain(
    [
      '# ' + site.legalName,
      '> Transporte, logística y almacenamiento en Argentina.',
      ...pages.map((p) => '## ' + section(p)),
      contact,
      terms,
    ].join('\n\n'),
  );
}
