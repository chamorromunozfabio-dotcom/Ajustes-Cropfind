// ============================================================
// CROPFIND — Perfil avanzado de empresa (datos demo derivados)
// ------------------------------------------------------------
// No hay backend para estas secciones, así que el perfil se arma
// de forma determinista a partir de la empresa y su catálogo. Las
// empresas conocidas tienen datos curados en `PROFILE_OVERRIDES`;
// cualquier otra recibe valores genéricos coherentes con su rubro.
//
// Todo lo que consume la UI (capacidad, certificados, transparencia,
// muestras, reputación, logística) sale de `buildCompanyProfile`.
// ============================================================

// Catálogo de certificaciones / sellos y su entidad emisora.
export const CERT_CATALOG = {
  ICA: { label: 'Registro ICA', issuer: 'Instituto Colombiano Agropecuario', icon: 'sprout' },
  INVIMA: { label: 'Registro Invima', issuer: 'INVIMA', icon: 'shield' },
  BPA: { label: 'Buenas Prácticas Agrícolas', issuer: 'ICA', icon: 'leaf' },
  ORGANIC: { label: 'Producción Orgánica', issuer: 'USDA / EU Organic', icon: 'leaf' },
  FAIRTRADE: { label: 'Comercio Justo Fairtrade', issuer: 'Fairtrade International', icon: 'globe' },
  SCA: { label: 'SCA Taza de la Excelencia', issuer: 'Specialty Coffee Association', icon: 'coffee' },
  GLOBALGAP: { label: 'Global G.A.P.', issuer: 'GLOBALG.A.P.', icon: 'globe' },
  RAINFOREST: { label: 'Rainforest Alliance', issuer: 'Rainforest Alliance', icon: 'leaf' },
  FSC: { label: 'Cadena de Custodia FSC', issuer: 'Forest Stewardship Council', icon: 'package' },
  ISO14001: { label: 'Gestión Ambiental ISO 14001', issuer: 'ISO / Icontec', icon: 'shield' },
  ISO22000: { label: 'Inocuidad ISO 22000', issuer: 'ISO / Icontec', icon: 'shield' },
  BRC: { label: 'Seguridad Alimentaria BRCGS', issuer: 'BRCGS', icon: 'shield' },
  UTZ: { label: 'UTZ Certified', issuer: 'UTZ', icon: 'sprout' },
};

// Códigos de certificado por empresa (los sellos ya declarados en
// `company.certifications` se traducen a códigos en `codeFromLabel`).
const RAW_CERT_CODES = {
  1: ['ICA', 'ORGANIC', 'RAINFOREST', 'UTZ', 'BPA'],
  2: ['ICA', 'BPA', 'GLOBALGAP', 'BRC', 'ISO22000'],
  4: ['FSC', 'ISO14001'],
  9: ['ORGANIC', 'FAIRTRADE', 'RAINFOREST', 'SCA'],
  10: ['FAIRTRADE', 'RAINFOREST', 'SCA'],
};

const LABEL_TO_CODE = {
  'USDA Organic': 'ORGANIC',
  'Organic EU': 'ORGANIC',
  'Rainforest Alliance': 'RAINFOREST',
  'UTZ Certified': 'UTZ',
  'Global G.A.P.': 'GLOBALGAP',
  'GRASP': 'GLOBALGAP',
  'BRC Food': 'BRC',
  'ISO 22000': 'ISO22000',
  'ISO 14001': 'ISO14001',
  'Fair Trade': 'FAIRTRADE',
  'FSC': 'FSC',
  'ICA': 'ICA',
};

const MONTHS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'];

const STATUS_BADGES = {
  nit: { id: 'nit', label: 'NIT Verificado', tone: 'green', icon: 'shield' },
  transparency: { id: 'transparency', label: 'Sello de Transparencia de Mercado', tone: 'amber', icon: 'trending' },
  directProducer: { id: 'directProducer', label: 'Productor Directo', tone: 'emerald', icon: 'sprout' },
  exporter: { id: 'exporter', label: 'Exportador Registrado', tone: 'blue', icon: 'globe' },
  importer: { id: 'importer', label: 'Importador Internacional', tone: 'blue', icon: 'globe' },
};

// ── Overrides curados por empresa ────────────────────────────
const PROFILE_OVERRIDES = {
  1: {
    legalName: 'AgroVerde S.A.S.',
    representative: 'Camila Restrepo Mejía',
    city: 'Tuluá',
    department: 'Valle del Cauca',
    yearsActive: 17,
    statusBadges: ['nit', 'transparency', 'directProducer', 'exporter'],
    capacity: [
      { label: 'Área sembrada', value: '320', unit: 'Ha', icon: 'sprout' },
      { label: 'Capacidad de almacenamiento', value: '450', unit: 'Ton', icon: 'package' },
      { label: 'Frecuencia de cosecha', value: 'May–Jun · Oct–Nov', unit: '', icon: 'calendar' },
      { label: 'Familias aliadas', value: '85', unit: 'productores', icon: 'users' },
    ],
    samples: { free: true, paid: true, paidPrice: 35000, paidLabel: '1 kg', leadTimeDays: 5, shipping: 'Comprador asume el flete' },
    logistics: {
      paymentMethods: ['Transferencia bancaria', '30% anticipo / 70% contra documentos', 'Carta de crédito (exportación)', 'Pago contra entrega (nacional)'],
      deliveryTerms: ['Recogida en origen (EXW Tuluá)', 'Puesto en puerto (FOB Buenaventura)', 'Entregado en destino (nacional)'],
      moq: '500 kg',
      dispatchTime: '3 a 7 días hábiles',
      packaging: 'Sacos GrainPro de 60–70 kg y Big Bags de 1 tonelada',
      incoterms: ['EXW', 'FOB', 'DAP'],
    },
    transparency: { reference: 'SIPSA / DANE', alignmentPercent: -3, indexLabel: 'Índice Nacional del Cacao' },
  },
  2: {
    legalName: 'FrutiAndes Ltda.',
    representative: 'Andrés Felipe Osorio',
    city: 'Rionegro',
    department: 'Antioquia',
    yearsActive: 11,
    statusBadges: ['nit', 'transparency', 'directProducer', 'exporter'],
    capacity: [
      { label: 'Área sembrada', value: '150', unit: 'Ha', icon: 'sprout' },
      { label: 'Capacidad de almacenamiento', value: '300', unit: 'Ton', icon: 'package' },
      { label: 'Frecuencia de cosecha', value: 'Semanal', unit: 'todo el año', icon: 'calendar' },
      { label: 'Familias aliadas', value: '80', unit: 'productores', icon: 'users' },
    ],
    samples: { free: true, paid: true, paidPrice: 28000, paidLabel: '2 kg surtidos', leadTimeDays: 4, shipping: 'Comprador asume el flete' },
    logistics: {
      paymentMethods: ['Transferencia bancaria', 'Pago contra entrega (nacional)', '50% anticipo / 50% al despacho'],
      deliveryTerms: ['Recogida en origen (FCA Rionegro)', 'Puesto en puerto (FOB Cartagena)', 'Entregado en destino con cadena de frío'],
      moq: '1.000 kg',
      dispatchTime: '2 a 5 días hábiles',
      packaging: 'Cajas de cartón corrugado de 10 kg sobre pallet europeo',
      incoterms: ['FCA', 'FOB', 'DAP'],
    },
    transparency: { reference: 'SIPSA / DANE', alignmentPercent: -1, indexLabel: 'Índice Nacional de Frutas' },
  },
  4: {
    legalName: 'AgroPack Solutions S.A.S.',
    representative: 'Laura Sofía Ramírez',
    city: 'Bogotá D.C.',
    department: 'Cundinamarca',
    yearsActive: 9,
    statusBadges: ['nit', 'transparency'],
    capacity: [
      { label: 'Planta de producción', value: '4.200', unit: 'm²', icon: 'package' },
      { label: 'Capacidad de despacho', value: '60', unit: 'Ton/mes', icon: 'truck' },
      { label: 'Cobertura', value: 'Nacional', unit: '32 departamentos', icon: 'globe' },
      { label: 'Entregas al mes', value: '120', unit: 'pedidos', icon: 'calendar' },
    ],
    samples: { free: true, paid: false, paidPrice: 0, paidLabel: '', leadTimeDays: 6, shipping: 'Comprador asume el flete' },
    logistics: {
      paymentMethods: ['Transferencia bancaria', 'Crédito a 30 días (clientes aprobados)', 'Pago contra entrega (nacional)'],
      deliveryTerms: ['Recogida en origen (EXW Bogotá)', 'Entregado en destino (nacional)'],
      moq: '5.000 unidades',
      dispatchTime: '5 a 10 días hábiles',
      packaging: 'Paquetes sellados por millar en cajas de cartón reciclado',
      incoterms: ['EXW', 'DAP'],
    },
    transparency: { reference: 'Índice de Insumos Agropecuarios', alignmentPercent: 2, indexLabel: 'Índice Nacional de Insumos' },
  },
  9: {
    legalName: 'GreenTrade Europa GmbH',
    representative: 'Klaus Berger',
    city: 'Hamburgo',
    department: 'Alemania',
    yearsActive: 15,
    statusBadges: ['nit', 'transparency', 'importer'],
    capacity: [
      { label: 'Bodega de acopio', value: '2.500', unit: 'm²', icon: 'package' },
      { label: 'Capacidad de almacenamiento', value: '800', unit: 'Ton', icon: 'package' },
      { label: 'Contenedores al mes', value: '18', unit: 'FCL 20"', icon: 'truck' },
      { label: 'Países atendidos', value: '12', unit: 'en la UE', icon: 'globe' },
    ],
    samples: { free: true, paid: true, paidPrice: 45000, paidLabel: '500 g muestra de taza', leadTimeDays: 8, shipping: 'Comprador asume el flete' },
    logistics: {
      paymentMethods: ['Carta de crédito irrevocable', 'Transferencia SWIFT', '30% anticipo / 70% contra B/L'],
      deliveryTerms: ['Puesto en puerto (FOB Buenaventura)', 'Entregado en destino (CIF Hamburgo)', 'Recogida en origen (EXW)'],
      moq: '1.000 kg',
      dispatchTime: '10 a 20 días hábiles',
      packaging: 'Sacos GrainPro de 70 kg sobre estiba, contenedor completo o grupaje',
      incoterms: ['FOB', 'CIF', 'EXW'],
    },
    transparency: { reference: 'Bolsa de NY (ICE) / FNC', alignmentPercent: 2, indexLabel: 'Índice Internacional del Café' },
  },
  10: {
    legalName: 'Pacific Agro Trading LLC',
    representative: 'Michael Chen',
    city: 'Seattle',
    department: 'Washington, EE. UU.',
    yearsActive: 10,
    statusBadges: ['nit', 'transparency', 'importer'],
    capacity: [
      { label: 'Bodega de acopio', value: '1.800', unit: 'm²', icon: 'package' },
      { label: 'Capacidad de almacenamiento', value: '500', unit: 'Ton', icon: 'package' },
      { label: 'Contenedores al mes', value: '12', unit: 'FCL 20"', icon: 'truck' },
      { label: 'Puertos de entrada', value: '4', unit: 'en EE. UU.', icon: 'globe' },
    ],
    samples: { free: true, paid: true, paidPrice: 38000, paidLabel: '1 kg muestra de licor', leadTimeDays: 7, shipping: 'Comprador asume el flete' },
    logistics: {
      paymentMethods: ['Carta de crédito', 'Transferencia SWIFT', '40% anticipo / 60% contra B/L'],
      deliveryTerms: ['Puesto en puerto (FOB Buenaventura)', 'Entregado en destino (CIF Seattle)'],
      moq: '2.000 kg',
      dispatchTime: '12 a 22 días hábiles',
      packaging: 'Big Bags de 1 tonelada con liner o sacos de yute',
      incoterms: ['FOB', 'CIF'],
    },
    transparency: { reference: 'ICE Cocoa (NY) / DANE', alignmentPercent: -2, indexLabel: 'Índice Internacional del Cacao' },
  },
};

const DEFAULT_OVERRIDE = {
  legalName: null,
  representative: 'Equipo comercial',
  city: null,
  department: null,
  yearsActive: 8,
  statusBadges: ['nit', 'directProducer'],
  capacity: [
    { label: 'Área sembrada', value: '90', unit: 'Ha', icon: 'sprout' },
    { label: 'Capacidad de almacenamiento', value: '120', unit: 'Ton', icon: 'package' },
    { label: 'Frecuencia de cosecha', value: 'Trimestral', unit: '', icon: 'calendar' },
    { label: 'Familias aliadas', value: '25', unit: 'productores', icon: 'users' },
  ],
  samples: { free: true, paid: true, paidPrice: 30000, paidLabel: '1 kg', leadTimeDays: 6, shipping: 'Comprador asume el flete' },
  logistics: {
    paymentMethods: ['Transferencia bancaria', 'Pago contra entrega (nacional)'],
    deliveryTerms: ['Recogida en origen (EXW)', 'Entregado en destino (nacional)'],
    moq: '500 kg',
    dispatchTime: '4 a 8 días hábiles',
    packaging: 'Sacos de fique de 50 kg y cajas según producto',
    incoterms: ['EXW', 'DAP'],
  },
  transparency: { reference: 'SIPSA / DANE', alignmentPercent: 0, indexLabel: 'Índice Nacional Agropecuario' },
};

// ── Utilidades deterministas ─────────────────────────────────
function seeded(seed) {
  let s = Math.abs(Math.floor(seed)) % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const CODE_ACCENTS = {
  ICA: '#447a4c',
  INVIMA: '#305c40',
  BPA: '#7a8348',
  ORGANIC: '#3f7350',
  FAIRTRADE: '#c77f1a',
  SCA: '#87522e',
  GLOBALGAP: '#385d50',
  RAINFOREST: '#294e2f',
  FSC: '#4d816c',
  ISO14001: '#467563',
  ISO22000: '#326038',
  BRC: '#223f27',
  UTZ: '#5f6736',
};

const escapeXml = (s) =>
  String(s).replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]));

// Genera un "documento" de certificado como SVG embebible (data URL),
// para que el visor tenga algo real que mostrar sin depender de archivos.
function makeCertificateSvg({ companyName, certLabel, code, issuer, issuedAt, expiresAt }) {
  const accent = CODE_ACCENTS[code] || '#294e2f';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="820" height="1040" viewBox="0 0 820 1040">
  <rect width="820" height="1040" fill="#f8f7f3"/>
  <rect x="28" y="28" width="764" height="984" fill="#ffffff" stroke="${accent}" stroke-width="3"/>
  <rect x="44" y="44" width="732" height="952" fill="none" stroke="${accent}" stroke-width="1" stroke-dasharray="6 6"/>
  <text x="410" y="150" text-anchor="middle" font-family="Georgia, serif" font-size="26" letter-spacing="6" fill="${accent}">CERTIFICADO</text>
  <text x="410" y="196" text-anchor="middle" font-family="Inter, sans-serif" font-size="15" letter-spacing="3" fill="#858072">CROP FIND · VERIFICACIÓN DOCUMENTAL</text>
  <line x1="180" y1="226" x2="640" y2="226" stroke="${accent}" stroke-width="1"/>
  <text x="410" y="316" text-anchor="middle" font-family="Georgia, serif" font-size="34" font-weight="bold" fill="#272620">${escapeXml(certLabel)}</text>
  <text x="410" y="360" text-anchor="middle" font-family="Inter, sans-serif" font-size="15" fill="#676355">Otorgado a</text>
  <text x="410" y="412" text-anchor="middle" font-family="Georgia, serif" font-size="28" font-style="italic" fill="${accent}">${escapeXml(companyName)}</text>
  <text x="410" y="470" text-anchor="middle" font-family="Inter, sans-serif" font-size="14" fill="#858072">por cumplir con los requisitos de la entidad emisora</text>
  <text x="410" y="510" text-anchor="middle" font-family="Inter, sans-serif" font-size="16" font-weight="bold" fill="#3b392f">${escapeXml(issuer)}</text>
  <g font-family="Inter, sans-serif" font-size="14" fill="#676355">
    <text x="150" y="640">Código de certificado</text>
    <text x="150" y="666" font-family="monospace" font-size="16" fill="#272620">CF-${escapeXml(code)}-${String(issuedAt).slice(0, 4)}</text>
    <text x="470" y="640">Fecha de emisión</text>
    <text x="470" y="666" font-family="monospace" font-size="16" fill="#272620">${escapeXml(issuedAt)}</text>
    <text x="150" y="726">Válido hasta</text>
    <text x="150" y="752" font-family="monospace" font-size="16" fill="#272620">${escapeXml(expiresAt)}</text>
    <text x="470" y="726">Estado</text>
    <text x="470" y="752" font-size="16" fill="${accent}" font-weight="bold">VIGENTE</text>
  </g>
  <circle cx="410" cy="880" r="52" fill="none" stroke="${accent}" stroke-width="2"/>
  <circle cx="410" cy="880" r="44" fill="${accent}" opacity="0.08"/>
  <path d="M388 880 l16 16 l28 -34" fill="none" stroke="${accent}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="410" y="972" text-anchor="middle" font-family="Inter, sans-serif" font-size="11" letter-spacing="2" fill="#aaa596">DOCUMENTO DEMOSTRATIVO · CROP FIND</text>
</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function buildCertificates(company) {
  const codes = new Set(RAW_CERT_CODES[company.id] || []);
  for (const label of company.certifications || []) {
    const code = LABEL_TO_CODE[label];
    if (code) codes.add(code);
  }
  const list = [...codes];
  return list.map((code, i) => {
    const meta = CERT_CATALOG[code] || { label: code, issuer: 'Entidad certificadora' };
    const issueYear = 2023 + (i % 3);
    const issuedAt = `${issueYear}-0${(i % 9) + 1}-15`;
    const expiresAt = `${issueYear + 2}-0${(i % 9) + 1}-14`;
    return {
      id: code,
      code,
      label: meta.label,
      issuer: meta.issuer,
      accent: CODE_ACCENTS[code] || '#294e2f',
      issuedAt,
      expiresAt,
      status: expiresAt > '2026-06-01' ? 'vigente' : 'por renovar',
      documentUrl: makeCertificateSvg({
        companyName: company.name,
        certLabel: meta.label,
        code,
        issuer: meta.issuer,
        issuedAt,
        expiresAt,
      }),
    };
  });
}

function buildTransparency(company, products, override) {
  const cfg = override.transparency;
  const rand = seeded(company.id * 97 + 13);
  const base = 100 + cfg.alignmentPercent;
  const series = MONTHS.map((month, i) => {
    const drift = (i - MONTHS.length + 1) * 0.6;
    const national = 100 + drift + (rand() - 0.5) * 1.2;
    const seller = base + drift + (rand() - 0.5) * 1.6;
    return { month, seller: Number(seller.toFixed(1)), national: Number(national.toFixed(1)) };
  });

  const prices = (products || []).map((p) => Number(p.price) || 0).filter((n) => n > 0);
  const avgPrice = prices.length ? prices.reduce((a, b) => a + b, 0) / prices.length : 0;

  return {
    reference: cfg.reference,
    indexLabel: cfg.indexLabel,
    alignmentPercent: cfg.alignmentPercent,
    monthlySeries: series,
    avgPrice,
  };
}

function buildReputation(company) {
  const rand = seeded(company.id * 53 + 7);
  const rating = Number(company.stats?.rating) || 4.5;
  const sales = Number(company.stats?.sales) || 100;
  const totalReviews = Math.max(12, Math.round(sales * 0.4 + 18));

  // Distribución consistente con el promedio.
  const p5 = Math.round(((rating - 3) / 2) * 70 + 12);
  const p4 = Math.max(4, Math.round(100 - p5 - 6));
  const p3 = 3;
  const p2 = 2;
  const p1 = Math.max(0, 100 - p5 - p4 - p3 - p2);
  const breakdown = {
    5: Math.round((totalReviews * p5) / 100),
    4: Math.round((totalReviews * p4) / 100),
    3: Math.round((totalReviews * p3) / 100),
    2: Math.round((totalReviews * p2) / 100),
    1: Math.round((totalReviews * p1) / 100),
  };

  const buyers = [
    'Distribuidora del Norte S.A.S.', 'Tostadora Andina', 'Mercamío Mayorista',
    'Supermercados La Cosecha', 'Comercializadora Andina', 'Foods & Co.',
    'Café del Sur Import', 'Chocolates Premium EU', 'Granja Verde Ltda.',
    'AgroExport del Caribe',
  ];
  const comments = [
    'Excelente calidad, cumplió con la ficha técnica y la entrega fue puntual.',
    'Buena comunicación durante todo el proceso y documentación al día.',
    'La muestra llegó rápido y el lote final mantuvo exactamente el mismo perfil.',
    'Relación precio-calidad muy competitiva frente a otros proveedores.',
    'Empaque impecable y logística sin contratiempos. Volveremos a comprar.',
    'Trazabilidad completa y respuesta ágil a nuestras solicitudes.',
  ];
  const volumes = ['2 Ton', '5 Ton', '10 Ton', '1 Ton', '800 kg', '500 kg', '3 Ton'];

  const count = 5;
  const reviews = Array.from({ length: count }, (_, i) => {
    const r = rand();
    return {
      id: `${company.id}-rev-${i}`,
      buyer: buyers[Math.floor(rand() * buyers.length)],
      rating: i === count - 1 ? 4 : r > 0.25 ? 5 : 4,
      comment: comments[Math.floor(rand() * comments.length)],
      volume: volumes[Math.floor(rand() * volumes.length)],
      daysAgo: 3 + Math.floor(rand() * 90),
      verified: true,
    };
  });

  return {
    rating,
    totalReviews,
    breakdown,
    responseTimeHours: rating >= 4.8 ? 1.5 : rating >= 4.6 ? 3 : 6,
    deliveryCompliance: Math.min(99, Math.round(88 + rating * 2)),
    repeatBuyerRate: Math.round(60 + rating * 5),
    disputeRate: Number((2.5 - (rating - 4) * 2).toFixed(1)) > 0 ? Number((2.5 - (rating - 4) * 2).toFixed(1)) : 0.4,
    reviews,
  };
}

export function buildCompanyProfile(company, products = []) {
  if (!company) return null;
  const override = { ...DEFAULT_OVERRIDE, ...(PROFILE_OVERRIDES[company.id] || {}) };
  const [locCity, locDept] = String(company.location || '').split(',').map((s) => s.trim());

  return {
    legalName: override.legalName || company.name,
    representative: override.representative,
    city: override.city || locCity || '',
    department: override.department || (locDept || '').replace(/^Colombia$/i, '').trim(),
    country: locDept && /EE\. UU\.|Alemania|Colombia/.test(locDept) ? locDept : (locDept || ''),
    yearsActive: override.yearsActive,
    statusBadges: override.statusBadges.map((id) => STATUS_BADGES[id]).filter(Boolean),
    capacity: override.capacity,
    samples: override.samples,
    logistics: override.logistics,
    certifications: buildCertificates(company),
    transparency: buildTransparency(company, products, override),
    reputation: buildReputation(company),
  };
}

// ── Muestras ─────────────────────────────────────────────────
export const SAMPLE_STATUS_FLOW = [
  { id: 'pendiente', label: 'Pendiente', tone: 'amber' },
  { id: 'enviada', label: 'Muestra Enviada', tone: 'blue' },
  { id: 'evaluacion', label: 'En Evaluación', tone: 'purple' },
  { id: 'aprobada', label: 'Aprobada para Compra', tone: 'green' },
];

export function sampleStatusMeta(id) {
  return SAMPLE_STATUS_FLOW.find((s) => s.id === id) || SAMPLE_STATUS_FLOW[0];
}

// Semilla de solicitudes demo para la vista de estado (comprador/vendedor).
export function buildSeedSampleRequests(company, products = []) {
  const p = products.slice(0, 3);
  const pick = (i, fallback) => p[i] || { name: fallback, unit: 'kg' };
  return [
    {
      id: 'demo-1',
      product: pick(0, 'Cacao en Grano Fermentado Premium').name,
      companySlug: company.slug,
      type: 'gratuita',
      qty: '1 kg',
      purpose: 'Evaluación para lote de 10 Toneladas',
      status: 'aprobada',
      date: 'Hace 12 días',
      buyer: 'Distribuidora del Norte S.A.S.',
    },
    {
      id: 'demo-2',
      product: pick(1, 'Cacao Nibs Orgánicos').name,
      companySlug: company.slug,
      type: 'paga',
      qty: '1 kg · $35.000',
      purpose: 'Prueba de perfil para chocolatería bean-to-bar',
      status: 'evaluacion',
      date: 'Hace 5 días',
      buyer: 'Chocolates Premium EU',
    },
    {
      id: 'demo-3',
      product: pick(2, 'Manteca de Cacao Pura').name,
      companySlug: company.slug,
      type: 'gratuita',
      qty: '500 g',
      purpose: 'Homologación de proveedor para línea cosmética',
      status: 'enviada',
      date: 'Hace 2 días',
      buyer: 'Foods & Co.',
    },
  ];
}

// ── Compras y ventas (transacciones + facturas) ──────────────
export const DELIVERY_STATUS = {
  proceso: { id: 'proceso', label: 'En proceso de despacho', short: 'En despacho', tone: 'amber', icon: 'package', step: 0 },
  camino: { id: 'camino', label: 'En camino', short: 'En camino', tone: 'blue', icon: 'truck', step: 1 },
  entregado: { id: 'entregado', label: 'Entregado', short: 'Entregado', tone: 'green', icon: 'check', step: 2 },
};

export const DELIVERY_FLOW = ['proceso', 'camino', 'entregado'];

export function deliveryStatusMeta(id) {
  return DELIVERY_STATUS[id] || DELIVERY_STATUS.proceso;
}

export const PAYMENT_STATUS = {
  pagada: { id: 'pagada', label: 'Pagada', tone: 'green' },
  en_proceso: { id: 'en_proceso', label: 'Pago en proceso', tone: 'amber' },
  contra_entrega: { id: 'contra_entrega', label: 'Contra entrega', tone: 'blue' },
  pendiente: { id: 'pendiente', label: 'Pendiente de pago', tone: 'red' },
};

export function paymentStatusMeta(id) {
  return PAYMENT_STATUS[id] || PAYMENT_STATUS.pendiente;
}

const TX_BUYERS = [
  'Distribuidora del Norte S.A.S.', 'Tostadora Andina', 'Supermercados La Cosecha',
  'Mercamío Mayorista', 'Comercializadora Andina', 'Chocolates Premium EU',
  'Café del Sur Import', 'Granja Verde Ltda.', 'AgroExport del Caribe',
];

const TX_SUPPLIERS = [
  'Insumos del Campo S.A.S.', 'Empaques del Valle', 'Semillas del Trópico',
  'Fertilizantes Andinos', 'AgroQuímica Nacional', 'Empaques EcoFlex',
];

const TX_CARRIERS = [
  'Transportes AgroAndina', 'Logística del Pacífico', 'Carga Nacional S.A.S.', 'Rutas del Campo',
];

const TX_DESTINATIONS = ['Bogotá D.C.', 'Medellín', 'Barranquilla', 'Cali', 'Buenaventura (puerto)', 'Bucaramanga'];
const TX_ORIGINS = ['Bodega principal', 'Centro de acopio', 'Finca El Porvenir'];

const TX_INPUTS = [
  { name: 'Fertilizante NPK 15-15-15', category: 'Insumos agrícolas', unit: 'bulto', price: 185000 },
  { name: 'Sacos GrainPro 70 kg', category: 'Empaques', unit: 'unidad', price: 12500 },
  { name: 'Semilla certificada', category: 'Insumos agrícolas', unit: 'kg', price: 42000 },
  { name: 'Fungicida agrícola de contacto', category: 'Insumos agrícolas', unit: 'litro', price: 96000 },
  { name: 'Película termoencogible 50 kg', category: 'Empaques', unit: 'rollo', price: 210000 },
  { name: 'Servicio de transporte y combustible', category: 'Servicios', unit: 'galón', price: 16500 },
];

const EXEMPT_RE = /café|cacao|frut|hortaliza|lácteo|grano|panela|miel/i;

function cop(n) {
  return `$${Math.round(n).toLocaleString('es-CO')}`;
}

// Representación gráfica de la factura electrónica (documento demo).
function makeInvoiceSvg(company, tx) {
  const esc = escapeXml;
  const isSale = tx.kind === 'venta';
  const accent = isSale ? '#294e2f' : '#87522e';
  const title = isSale ? 'FACTURA ELECTRÓNICA DE VENTA' : 'FACTURA ELECTRÓNICA DE COMPRA';
  const issuer = isSale ? (company.name || 'CropFind') : tx.counterparty;
  const receiver = isSale ? tx.counterparty : (company.name || 'CropFind');
  const issuerNit = `NIT ${900000000 + company.id * 137}-${company.id % 10}`;
  const receiverNit = isSale ? 'NIT 900.111.222-3' : `NIT ${900000000 + company.id * 137}-${company.id % 10}`;
  const asset = 'Inter, Arial, sans-serif';
  const del = deliveryStatusMeta(tx.status);
  const pay = paymentStatusMeta(tx.payment);

  const W = 820;
  const H = 1080;
  const pad = 48;
  const colW = (W - pad * 2 - 24) / 2;
  const cellW = (W - pad * 2) / 3;
  const p = [];

  p.push(`<rect width="${W}" height="${H}" fill="#ffffff"/>`);
  p.push(`<rect width="${W}" height="96" fill="${accent}"/>`);
  p.push(`<text x="${pad}" y="52" font-family="${asset}" font-size="23" font-weight="700" fill="#ffffff">${esc(title)}</text>`);
  p.push(`<text x="${pad}" y="76" font-family="${asset}" font-size="12.5" fill="#dbe6da">CropFind — Plataforma B2B Agroindustrial</text>`);
  p.push(`<text x="${W - pad}" y="46" text-anchor="end" font-family="${asset}" font-size="19" font-weight="700" fill="#ffffff">${esc(tx.invoice)}</text>`);
  p.push(`<text x="${W - pad}" y="70" text-anchor="end" font-family="${asset}" font-size="12" fill="#dbe6da">Emitida el ${esc(tx.dateLabel)}</text>`);

  const cardY = 128;
  const cardH = 132;
  const block = (x, tag, name, nit, location) => {
    const parts = [];
    parts.push(`<rect x="${x}" y="${cardY}" width="${colW}" height="${cardH}" rx="12" fill="#f6f7f5" stroke="#e4e7e2"/>`);
    parts.push(`<text x="${x + 22}" y="${cardY + 32}" font-family="${asset}" font-size="11" letter-spacing="1.5" font-weight="700" fill="#7a8348">${tag}</text>`);
    parts.push(`<text x="${x + 22}" y="${cardY + 60}" font-family="${asset}" font-size="16" font-weight="700" fill="#1c2a1e">${esc(name)}</text>`);
    parts.push(`<text x="${x + 22}" y="${cardY + 86}" font-family="${asset}" font-size="12" fill="#55604f">${esc(nit)}</text>`);
    parts.push(`<text x="${x + 22}" y="${cardY + 108}" font-family="${asset}" font-size="12" fill="#55604f">${esc(location)}</text>`);
    return parts.join('');
  };
  p.push(block(pad, 'EMISOR', issuer, issuerNit, company.location || 'Colombia'));
  p.push(block(pad + colW + 24, 'RECEPTOR', receiver, receiverNit, tx.destination));

  const stripY = 284;
  const strip = (i, label, value) => {
    const x = pad + cellW * i;
    const parts = [];
    if (i > 0) parts.push(`<line x1="${x}" y1="${stripY + 10}" x2="${x}" y2="${stripY + 64}" stroke="#e4e7e2"/>`);
    parts.push(`<text x="${x + 22}" y="${stripY + 30}" font-family="${asset}" font-size="10.5" letter-spacing="1" font-weight="700" fill="#7a8348">${label}</text>`);
    parts.push(`<text x="${x + 22}" y="${stripY + 54}" font-family="${asset}" font-size="13.5" font-weight="600" fill="#1c2a1e">${esc(value)}</text>`);
    return parts.join('');
  };
  p.push(`<rect x="${pad}" y="${stripY}" width="${W - pad * 2}" height="74" rx="12" fill="#fafaf8" stroke="#e4e7e2"/>`);
  p.push(strip(0, 'ESTADO DE ENTREGA', del.label));
  p.push(strip(1, 'ESTADO DE PAGO', pay.label));
  p.push(strip(2, 'TRANSPORTADORA', tx.carrier));

  const tY = 412;
  p.push(`<text x="${pad}" y="${tY - 16}" font-family="${asset}" font-size="12" font-weight="700" letter-spacing="1" fill="#294e2f">DETALLE</text>`);
  p.push(`<rect x="${pad}" y="${tY}" width="${W - pad * 2}" height="42" rx="8" fill="${accent}"/>`);
  p.push(`<text x="${pad + 16}" y="${tY + 27}" font-family="${asset}" font-size="11.5" font-weight="700" fill="#ffffff">DESCRIPCIÓN</text>`);
  p.push(`<text x="${W - pad - 300}" y="${tY + 27}" text-anchor="end" font-family="${asset}" font-size="11.5" font-weight="700" fill="#ffffff">CANTIDAD</text>`);
  p.push(`<text x="${W - pad - 160}" y="${tY + 27}" text-anchor="end" font-family="${asset}" font-size="11.5" font-weight="700" fill="#ffffff">VR. UNITARIO</text>`);
  p.push(`<text x="${W - pad - 16}" y="${tY + 27}" text-anchor="end" font-family="${asset}" font-size="11.5" font-weight="700" fill="#ffffff">VR. TOTAL</text>`);

  const rY = tY + 42;
  p.push(`<rect x="${pad}" y="${rY}" width="${W - pad * 2}" height="58" fill="#ffffff" stroke="#eceeea"/>`);
  p.push(`<text x="${pad + 16}" y="${rY + 25}" font-family="${asset}" font-size="14" font-weight="600" fill="#1c2a1e">${esc(tx.product)}</text>`);
  p.push(`<text x="${pad + 16}" y="${rY + 44}" font-family="${asset}" font-size="11" fill="#7a8348">Lote ${esc(tx.lot)} · ${esc(tx.originLabel)}</text>`);
  p.push(`<text x="${W - pad - 300}" y="${rY + 33}" text-anchor="end" font-family="${asset}" font-size="13" fill="#3a453b">${esc(tx.qtyLabel)}</text>`);
  p.push(`<text x="${W - pad - 160}" y="${rY + 33}" text-anchor="end" font-family="${asset}" font-size="13" fill="#3a453b">${cop(tx.unitPrice)}</text>`);
  p.push(`<text x="${W - pad - 16}" y="${rY + 33}" text-anchor="end" font-family="${asset}" font-size="14" font-weight="600" fill="#1c2a1e">${cop(tx.subtotal)}</text>`);

  const totY = rY + 58 + 34;
  const boxW = 300;
  const boxX = W - pad - boxW;
  p.push(`<rect x="${boxX}" y="${totY}" width="${boxW}" height="128" rx="12" fill="#f6f7f5" stroke="#e4e7e2"/>`);
  const totalRow = (offset, label, value, strong) => {
    const y = totY + offset;
    const parts = [];
    parts.push(`<text x="${boxX + 20}" y="${y}" font-family="${asset}" font-size="12.5" fill="#55604f">${label}</text>`);
    parts.push(`<text x="${boxX + boxW - 20}" y="${y}" text-anchor="end" font-family="${asset}" font-size="${strong ? '17' : '12.5'}" font-weight="${strong ? '700' : '500'}" fill="${strong ? '#1c2a1e' : '#3a453b'}">${value}</text>`);
    return parts.join('');
  };
  p.push(totalRow(34, 'Subtotal', cop(tx.subtotal)));
  p.push(`<line x1="${boxX + 20}" y1="${totY + 50}" x2="${boxX + boxW - 20}" y2="${totY + 50}" stroke="#e4e7e2"/>`);
  p.push(totalRow(76, `IVA${tx.tax ? '' : ' (exento)'}`, cop(tx.tax)));
  p.push(`<line x1="${boxX + 20}" y1="${totY + 92}" x2="${boxX + boxW - 20}" y2="${totY + 92}" stroke="#d5d9d3"/>`);
  p.push(totalRow(116, 'Total a pagar', cop(tx.total), true));

  p.push(`<text x="${pad}" y="${totY + 40}" font-family="${asset}" font-size="12" font-weight="700" fill="#294e2f">Condiciones de entrega</text>`);
  p.push(`<text x="${pad}" y="${totY + 66}" font-family="${asset}" font-size="12" fill="#55604f">Destino: ${esc(tx.destination)}</text>`);
  p.push(`<text x="${pad}" y="${totY + 88}" font-family="${asset}" font-size="12" fill="#55604f">Guía de transporte: ${esc(tx.tracking)}</text>`);
  p.push(`<text x="${pad}" y="${totY + 110}" font-family="${asset}" font-size="12" fill="#55604f">${esc(tx.eta)}</text>`);

  p.push(`<line x1="${pad}" y1="${H - 84}" x2="${W - pad}" y2="${H - 84}" stroke="#e4e7e2"/>`);
  p.push(`<text x="${pad}" y="${H - 62}" font-family="${asset}" font-size="10" fill="#9aa39a">Documento generado electrónicamente por CropFind. Representación gráfica de una factura electrónica de prueba, sin validez fiscal.</text>`);
  p.push(`<text x="${pad}" y="${H - 46}" font-family="${asset}" font-size="10" fill="#9aa39a">CUFE: ${esc(tx.cufe)} · Resolución DIAN de facturación electrónica vigente.</text>`);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${p.join('')}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function buildTransactions(company, products = []) {
  const rand = seeded(company.id * 97 + 13);
  const pool = products.length
    ? products
    : [{ id: 'gen', name: 'Producto agroindustrial', category: 'General', unit: 'kg', price: 18000 }];
  const pickFrom = (arr) => arr[Math.floor(rand() * arr.length)];
  const today = Date.now();
  const day = (d) => new Date(today - d * 86400000);
  const fmt = (dt) => dt.toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' });

  const make = (kind, i) => {
    const isSale = kind === 'venta';
    const item = isSale ? pool[Math.floor(rand() * pool.length)] : pickFrom(TX_INPUTS);
    const unit = item.unit || 'kg';
    const unitPrice = item.price || 18000;
    const qty = isSale ? [2, 5, 10, 1, 3, 8][i % 6] : [20, 50, 100, 40, 200][i % 5];
    const qtyBase = isSale ? qty * 1000 : qty;
    const subtotal = unitPrice * qtyBase;
    const exempt = EXEMPT_RE.test(`${item.category || ''} ${item.name || ''}`);
    const tax = exempt ? 0 : Math.round(subtotal * 0.19);
    const total = subtotal + tax;
    const status = ['entregado', 'camino', 'proceso', 'entregado', 'camino', 'proceso'][i % 6];
    const payment = ['pagada', 'en_proceso', 'contra_entrega', 'pagada', 'pendiente', 'contra_entrega'][i % 6];
    const daysAgo = [2, 4, 6, 9, 13, 18][i % 6];
    const date = day(daysAgo);
    const counterparty = isSale ? pickFrom(TX_BUYERS) : pickFrom(TX_SUPPLIERS);
    const carrier = pickFrom(TX_CARRIERS);

    const tx = {
      id: `${kind}-${company.id}-${i}`,
      kind,
      invoice: `${isSale ? 'FV' : 'FC'}-${date.getFullYear()}-${String(1000 + company.id * 37 + i * 7).slice(-4)}`,
      cufe: Array.from({ length: 24 }, () => '0123456789abcdef'[Math.floor(rand() * 16)]).join(''),
      dateISO: date.toISOString().slice(0, 10),
      dateLabel: fmt(date),
      daysAgo,
      counterparty,
      counterpartyVerified: rand() > 0.3,
      product: item.name,
      category: item.category,
      qty,
      unit,
      qtyLabel: isSale ? `${qty} Ton (${qtyBase.toLocaleString('es-CO')} ${unit})` : `${qty} ${unit}`,
      unitPrice,
      subtotal,
      tax,
      total,
      status,
      payment,
      carrier,
      lot: `${String.fromCharCode(65 + (company.id % 26))}${date.getFullYear()}-${String(100 + i * 3).slice(-3)}`,
      originLabel: isSale ? pickFrom(TX_ORIGINS) : 'Proveedor',
      destination: pickFrom(TX_DESTINATIONS),
      tracking: `CF${company.id}${i}${Math.floor(rand() * 9000 + 1000)}`,
      eta: status === 'camino'
        ? `Llega en ${1 + (i % 3)} días`
        : status === 'proceso'
          ? 'Despacho en 24–48 h'
          : `Entregado el ${fmt(day(Math.max(0, daysAgo - 3)))}`,
    };
    tx.invoiceUrl = makeInvoiceSvg(company, tx);
    return tx;
  };

  return {
    sales: Array.from({ length: 5 }, (_, i) => make('venta', i)),
    purchases: Array.from({ length: 4 }, (_, i) => make('compra', i)),
  };
}
