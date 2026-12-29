import { pages, site } from './site';
import { topics } from './questions';
type Page = (typeof pages)[number];
export const slug = (page: Page) => page.path.slice(0, -1) || 'inicio';
export const readingUrl = (page: Page) =>
  site.url + 'lectura/' + slug(page) + '.txt';
const fleet =
  'Calltruck dispone de utilitarios, chasis de 8 a 14 pallets, unidades con pala hidráulica, semirremolques y equipos especiales. La elección del vehículo depende de la carga y del recorrido.';
const services = pages
  .filter((p) => p.service)
  .map((p) => '- [' + p.name + '](' + site.url + p.path + '). ' + p.description)
  .join('\n');
export const contact = [
  'Teléfono de Calltruck: ' + site.phone,
  'WhatsApp para consultas: [' +
    site.whatsapp +
    '](https://wa.me/' +
    site.whatsapp.replace(/\D/g, '') +
    ')',
  'Correo: ' + site.email,
  'Dirección: ' + site.address,
  '[Formulario de presupuesto](' + site.url + 'contacto/#consulta)',
]
  .map((line) => '- ' + line)
  .join('\n');
const info: Record<string, string> = {
  inicio:
    site.legalName +
    ' es una empresa familiar de transporte y logística en Argentina. Combina flota propia y unidades tercerizadas con seguimiento operativo.\n\n' +
    services,
  'la-empresa':
    'La historia de Calltruck comenzó en 2006, cuando Luis empezó a trabajar con un Mercedes-Benz 1114. Hoy la empresa familiar ofrece transporte, distribución y almacenamiento en Paso del Rey, partido de Moreno.\n\n' +
    fleet,
  soluciones: services + '\n\n' + fleet,
  'transporte-particulares': fleet,
  'logistica-empresas':
    'Calltruck también atiende consultas por importación, exportación y logística inversa. El alcance de las operaciones IMO y del servicio aduanero (ATA) se confirma para cada caso.\n\n' +
    fleet,
  'almacenamiento-logistico':
    'Desde el depósito de Paso del Rey, partido de Moreno, se puede coordinar la distribución de mercadería. La superficie total del depósito no indica el espacio disponible para una fecha determinada.',
  contacto:
    'Para cotizar un traslado, indicá qué necesitás mover, el origen, el destino, la fecha, el peso y las medidas. Para almacenamiento, indicá el volumen y el período estimado.',
};
export const terms =
  'Calltruck confirma precios, plazos y disponibilidad al evaluar cada consulta. El sitio no publica tarifas fijas ni horarios de atención.';
export function section(p: Page) {
  const qa = topics['/' + p.path] ?? [];
  return [
    p.name + ' — Calltruck',
    '[Página oficial](' + site.url + p.path + ')',
    p.description,
    info[slug(p)],
    ...qa.map(([q, a]) => '### ' + q + '\n\n' + a),
  ].join('\n\n');
}
export function plain(text: string) {
  return new Response(text + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
