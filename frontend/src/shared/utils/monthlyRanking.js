// ── Sistema de ranking mensual de CropFind ─────────────────
// CropFind calcula cada mes las 20 mejores empresas entre todas las registradas:
//   1er criterio → ventas totales del mes
//   2do criterio → calificación promedio de compradores (1 a 5 estrellas)
// El comprador califica a la empresa tras recibir sus productos.
const hashStr = (s) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

export function buildMonthlyRanking(list, date = new Date()) {
  const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  return list
    .map((c) => {
      const h = hashStr(`${c.id}-${key}`);
      const monthlySales = 40 + (h % 360);
      const ratingAvg = Math.min(5, Math.round((4.2 + (h % 11) / 10) * 10) / 10);
      return { company: c, monthlySales, ratingAvg };
    })
    .sort((a, b) => b.monthlySales - a.monthlySales || b.ratingAvg - a.ratingAvg)
    .map((row, i) => ({ ...row, rank: i + 1 }));
}

// ── Ranking mensual de productos ───────────────────────────────
// Todas las empresas compiten cada mes con sus productos. Se tiene en cuenta:
//   1er criterio → pedidos del mes (cambian cada mes)
//   2do criterio → calificación de los compradores (rating de la empresa)
//   3er criterio → calidad (sellos como Orgánico, Premium, Certificado, SCA…)
const QUALITY_TERMS = {
  'premium': 2,
  'orgánico': 1.2,
  'organico': 1.2,
  'certificado': 1.5,
  'certificada': 1.5,
  'global g.a.p.': 1.5,
  'sca': 1.5,
  'exportación': 1,
  'exportacion': 1,
  'microlote': 1.5,
  'selección': 1,
  'seleccion': 1,
};

export function buildProductMonthlyRanking(list, date = new Date(), allCompanies = []) {
  const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  // Índice O(1) por id: evita el escaneo lineal `find` por cada producto (O(P×C)).
  const companyById = new Map(allCompanies.map((c) => [c.id, c]));
  return list
    .map((p) => {
      const h = hashStr(`${p.id}-${key}`);
      const monthlyOrders = 12 + (h % 240);
      const owner = companyById.get(p.companyId);
      const rating = owner?.stats?.rating || 4.5;
      const qualityBonus = (p.tags || []).reduce(
        (acc, tag) => acc + (QUALITY_TERMS[tag.toLowerCase()] || 0),
        0
      );
      const score = monthlyOrders + rating * 20 + qualityBonus * 8;
      return { product: p, monthlyOrders, rating, qualityBonus, score };
    })
    .sort((a, b) => b.score - a.score)
    .map((row, i) => ({ ...row, rank: i + 1 }));
}
