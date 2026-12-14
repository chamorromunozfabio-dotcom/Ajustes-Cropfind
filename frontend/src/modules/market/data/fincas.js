// ============================================================
// CROPFIND — Fincas del mercado
// Dataset derivado de la producción publicada en `mockData.js`.
// ============================================================

import { companies, products } from '@/shared/data/mockData';

const slugify = (value) =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'finca';

const normalizeText = (value) =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

// Formas en que el campesino entrega su producto. Se leen del nombre y los
// tags del producto, no se inventan a mano: "Café Tostado Molido" queda como
// Tostado + Molido; "Cacao en Grano Fermentado" como En grano + Fermentado.
const PRESENTATION_RULES = [
  { match: /grano entero|en grano|\bgrano\b/, label: 'En grano' },
  { match: /tostad/, label: 'Tostado' },
  { match: /molid/, label: 'Molido' },
  { match: /lavad/, label: 'Lavado' },
  { match: /honey/, label: 'Honey' },
  { match: /natural/, label: 'Natural' },
  { match: /anaerob|fermentad/, label: 'Fermentado' },
  { match: /especial/, label: 'Especial' },
  { match: /nibs/, label: 'Nibs' },
  { match: /polvo|alcalinizado/, label: 'Polvo' },
  { match: /manteca/, label: 'Manteca' },
  { match: /pasta|liquor/, label: 'Pasta' },
  { match: /deshidratad/, label: 'Deshidratado' },
  { match: /pulpa|pulp|congelad|iqf/, label: 'Pulpa congelada' },
  { match: /pasteurizad/, label: 'Pasteurizado' },
  { match: /artesanal/, label: 'Artesanal' },
  { match: /compostable/, label: 'Compostable' },
  { match: /organico/, label: 'Orgánico' },
  { match: /exportacion/, label: 'Exportación' },
  { match: /fresco|fresca/, label: 'Fresco' },
  { match: /seleccion|calibre/, label: 'Selección por calibre' },
  { match: /invernadero/, label: 'Invernadero' },
  { match: /sin semillas/, label: 'Sin semillas' },
  { match: /\bbaby\b/, label: 'Baby' },
  { match: /grueso/, label: 'Grueso' },
  { match: /cadena de frio/, label: 'Cadena de frío' },
  { match: /\bverde\b/, label: 'Verde' },
  { match: /griego/, label: 'Griego' },
  { match: /cabra/, label: 'Leche de cabra' },
  { match: /bifala/, label: 'Búfala' },
  { match: /abono/, label: 'Abono' },
  { match: /foliar/, label: 'Foliar' },
  { match: /semilla/, label: 'Semilla' },
  { match: /fungicida|biologico|trichoderma/, label: 'Biológico' },
  { match: /sustrato/, label: 'Sustrato' },
  { match: /bioestimulante|algas/, label: 'Bioestimulante' },
  { match: /tractor/, label: 'Maquinaria' },
  { match: /fumigadora/, label: 'Fumigadora' },
  { match: /etiqueta/, label: 'Etiquetas' },
  { match: /lena/, label: 'Tradicional a leña' },
];

const VARIETIES = [
  'Geisha',
  'Castillo',
  'Criollo',
  'Hass',
  'Tommy Atkins',
  'Hartón',
  'Búfala',
  'Trichoderma',
];

const derivePresentations = (product) => {
  const text = normalizeText(`${product.name || ''} ${(product.tags || []).join(' ')}`);
  const labels = [];
  PRESENTATION_RULES.forEach(({ match, label }) => {
    // "Sin semillas" no es una presentación de semilla: evita el doble rótulo.
    if (label === 'Semilla' && text.includes('sin semillas')) return;
    if (match.test(text) && !labels.includes(label)) labels.push(label);
  });
  return labels.slice(0, 5);
};

const deriveVariety = (product) =>
  VARIETIES.find((variety) => normalizeText(product.name).includes(normalizeText(variety))) || '';

// Fichas campesinas. Los números de WhatsApp de las fincas que no estaban en
// `companies` son de demostración; el helper `buildWhatsAppLink` valida y
// normaliza el número antes de abrir wa.me.
const FICHA_EXTRA = {
  1: {
    farmer: 'la familia AgroVerde',
    tagline: 'Cacao que se fermenta despacio, en cajones de madera y con sol de Tuluá.',
    story:
      'En Tuluá levantamos la cosecha de cacao uno por uno. Fermentamos en cajones escalonados, secamos en marquesina y escogemos el grano a mano. Sabemos que el chocolate bueno empieza mucho antes de la fábrica: empieza aquí, en la finca.',
  },
  2: {
    farmer: 'la familia FrutiAndes',
    tagline: 'Fruta cortada en su punto, del huerta al empaque sin perderle el frescor.',
    story:
      'Caminamos el huerto cada mañana para ver qué fruto está listo. Uchuva, pitahaya, aguacate y mango salen seleccionados por calibre y empacados con el cuidado de quien sabe que una fruta golpeada ya no llega igual al mercado.',
  },
  3: {
    name: 'Finca Gonzalo Valencia',
    alias: 'CafeSur Colombia',
    location: 'Huila, Colombia',
    whatsapp: '+57 311 240 8803',
    logoColor: '#6b3f26',
    coverColor: 'from-amber-900 to-earth-700',
    description:
      'Finca cafetera de la zona centro del Huila. Café de origen cosechado en ladera y procesado en la misma finca.',
    farmer: 'Gonzalo Valencia',
    tagline:
      'Finca con mas de 40 años en el mercado cafetero reconocida por su gran calidad de cafe.',
    story:
      'Don Gonzalo Valencia lleva más de cuarenta años cuidando estas laderas cafeteras. Coge el grano en su madurez, lo despulpa el mismo día y lo seca al sol de Pitalito. Aquí el café no se apura: se conversa con él, se prueba taza tras taza y solo sale cuando la calidad está a la altura de su nombre.',
  },
  4: {
    farmer: 'la familia AgroPack',
    tagline: 'Soluciones del campo para el campo, hechas con los pies en la tierra.',
    story:
      'Sabemos lo que pesa una jornada en el lote. Por eso preparamos etiquetas, tractores y fumigadoras pensadas para el productor que necesita seguir sembrando sin perder tiempo entre almacén y surco.',
  },
  6: {
    location: 'Boyacá, Colombia',
    whatsapp: '+57 312 540 8806',
    logoColor: '#4b512d',
    coverColor: 'from-green-900 to-agro-700',
    description:
      'Producción orgánica de insumos y cultivos de huerta, con manejo agroecológico y certificación ICA.',
    farmer: 'la familia BioHerbal',
    tagline: 'Abonos vivos y semillas criadas con paciencia, sin apurarle la tierra.',
    story:
      'En Boyacá trabajamos con la tierra como se trabaja con un vecino: escuchándola. Hacemos bioabono, sustrato y semillas bajo manejo agroecológico. Si la huerta está sana, la casa está sana; esa es la regla que nos dejaron los abuelos.',
  },
  7: {
    location: 'Valle del Cauca, Colombia',
    whatsapp: '+57 313 640 8807',
    logoColor: '#a5683a',
    coverColor: 'from-red-900 to-orange-700',
    description:
      'Hortalizas frescas cosechadas en el Valle del Cauca, seleccionadas por calibre y listas para mesa e agroindustria.',
    farmer: 'la familia DelCampo',
    tagline: 'Hortaliza de mesa, cortada temprano y llevada al mercado antes del calor.',
    story:
      'Tomate chonto, cebolla cabezona, pimentón y brócoli salen del surco con el rocío todavía encima. Las lavamos, clasificamos por calibre y preparamos para la cocina de casa y para la agroindustria. Del campo al plato, sin darle vueltas.',
  },
  8: {
    location: 'Boyacá, Colombia',
    whatsapp: '+57 314 740 8808',
    logoColor: '#4d6d66',
    coverColor: 'from-sky-900 to-cyan-700',
    description:
      'Lácteos artesanales elaborados con leche fresca de Boyacá, bajo buenas prácticas de manufactura.',
    farmer: 'la familia Lácteos Andinos',
    tagline: 'Leche de alta montaña, queso a leña y arequipe de los de antes.',
    story:
      'Ordeñamos de madrugada en la sabana boyacense y llevamos la leche al obrador todavía tibia. El queso se corta a mano, el arequipe se mueve con cuchara de palo y nada se apura. Así lo hicieron nuestras madres y así lo seguimos haciendo.',
  },
};

const companyById = new Map(companies.map((company) => [company.id, company]));

const toCultivo = (product) => {
  const presentations = derivePresentations(product);
  return {
    id: product.id,
    name: product.name,
    category: product.category,
    quantity: Number(product.availableQty) || 0,
    unit: product.unit || 'kg',
    availability: product.availability || 'Disponible',
    featured: product.featured === true,
    image: product.image,
    imageBg: product.imageBg,
    description: product.description,
    tags: Array.isArray(product.tags) ? product.tags : [],
    presentations,
    presentationLabel: presentations.join(' · '),
    variety: deriveVariety(product),
  };
};

const grouped = products.reduce((acc, product) => {
  const key = String(product.companyId);
  if (!acc.has(key)) acc.set(key, []);
  acc.get(key).push(product);
  return acc;
}, new Map());

// Una finca = un productor con al menos un cultivo publicado. Las empresas
// que solo compran (9 y 10) no aparecen aquí porque no producen.
export const fincas = [...grouped.entries()]
  .map(([key, items]) => {
    const id = Number(key);
    const company = companyById.get(id);
    const extra = FICHA_EXTRA[id] || {};
    const names = items.map((item) => item.companyName).filter(Boolean);
    const alias = extra.alias || company?.name || names[0] || '';
    const name = extra.name || alias || 'Finca CropFind';
    const production = items.map(toCultivo);
    const categories = [...new Set(production.map((cultivo) => cultivo.category))];
    const searchText = [
      name,
      alias,
      company?.location || extra.location,
      company?.sector || categories[0],
      extra.farmer,
      extra.tagline,
      extra.story,
      company?.description,
      extra.description,
      ...categories,
      ...production.flatMap((cultivo) => [
        cultivo.name,
        cultivo.category,
        cultivo.variety,
        cultivo.presentationLabel,
        ...cultivo.tags,
      ]),
    ]
      .filter(Boolean)
      .join(' ');

    return {
      id,
      slug: company?.slug || slugify(name),
      name,
      alias,
      farmer: extra.farmer || alias,
      tagline: extra.tagline || company?.description || extra.description || '',
      story: extra.story || company?.description || extra.description || '',
      location: company?.location || extra.location || 'Colombia',
      sector: company?.sector || categories[0] || 'Agro',
      description: extra.description || company?.description || '',
      about: company?.about || extra.description || '',
      whatsapp: company?.whatsapp || extra.whatsapp || '',
      logo: company?.logo || null,
      logoColor: company?.logoColor || extra.logoColor || '#4b512d',
      coverColor: company?.coverColor || extra.coverColor || 'from-green-900 to-agro-700',
      verified: company ? company.verified === true : items.some((item) => item.companyVerified === true),
      featured: company?.featured === true,
      certifications: Array.isArray(company?.certifications) ? company.certifications : [],
      categories,
      production,
      productionCount: production.length,
      searchText,
    };
  })
  .sort((a, b) => Number(b.featured) - Number(a.featured) || a.id - b.id);

export const findFincaBySlug = (slug) =>
  fincas.find(
    (finca) =>
      finca.slug === slug ||
      String(finca.id) === String(slug) ||
      slugify(finca.alias) === slugify(slug)
  ) || null;

export const findFincaByProductionId = (id) =>
  fincas.find((finca) => finca.production.some((cultivo) => cultivo.id === Number(id))) || null;
