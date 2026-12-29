import { pages } from '../../config/site';
import { contact, plain, section, slug, terms } from '../../config/reading';
export function getStaticPaths() {
  return pages.map((page) => ({
    params: { slug: slug(page) },
    props: { page },
  }));
}
export function GET({ props }: { props: { page: (typeof pages)[number] } }) {
  return plain(
    '# ' +
      section(props.page) +
      '\n\n## Contacto y presupuestos\n\n' +
      contact +
      '\n\n' +
      terms,
  );
}
