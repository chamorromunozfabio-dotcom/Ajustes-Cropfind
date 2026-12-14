import { Award, ShieldCheck, Sparkles, Star, Landmark, Globe, Package, Trophy } from 'lucide-react';

const SALES_MILESTONES = [
  { sales: 50, label: '50 ventas', desc: 'Primer hito de ventas alcanzado. Tu empresa ha completado 50 transacciones exitosas a través de CropFind.', reason: 'Se otorga al superar las 50 ventas registradas en la plataforma.', accent: 'from-amber-400 to-yellow-500' },
  { sales: 100, label: '100 ventas', desc: 'Cien transacciones cerradas con satisfacción. Tu empresa demuestra consistencia en sus operaciones.', reason: 'Se otorga al superar las 100 ventas registradas.', accent: 'from-amber-400 to-yellow-500' },
  { sales: 500, label: '500 ventas', desc: 'Medio millar de ventas. Tu empresa se posiciona como un proveedor confiable y constante en el mercado.', reason: 'Se otorga al superar las 500 ventas registradas.', accent: 'from-amber-500 to-orange-500' },
  { sales: 1000, label: '1.000 ventas', desc: 'Mil transacciones cerradas. Tu empresa ha superado el hito de las mil ventas en CropFind.', reason: 'Se otorga al superar las 1.000 ventas registradas.', accent: 'from-violet-500 to-purple-600' },
  { sales: 5000, label: '5.000 ventas', desc: 'Cinco mil ventas. Tu empresa es referente de escala y confiabilidad en la plataforma.', reason: 'Se otorga al superar las 5.000 ventas registradas.', accent: 'from-emerald-500 to-green-600' },
];

export function buildRecognitions(company, topIds) {
  const earned = [];
  const now = new Date().getFullYear();
  const rating = Number(company.stats?.rating) || 0;
  const sales = Number(company.stats?.sales) || 0;
  const productsN = Number(company.stats?.products) || 0;

  for (const m of SALES_MILESTONES) {
    if (sales >= m.sales) earned.push({ kind: 'sales', label: m.label, desc: m.desc, reason: m.reason, accent: m.accent, value: m.sales });
  }

  if (company.verified) earned.push({ kind: 'verified', label: 'Local verificado', desc: 'Tu empresa fue validada por el equipo de CropFind. Esto garantiza que la información fiscal y documental es correcta.', reason: 'Se otorga cuando la documentación legal es aprobada por el equipo de validación de CropFind.', accent: 'from-green-500 to-emerald-600' });
  if (rating >= 4.7) earned.push({ kind: 'rating', label: 'Calificación excelente', desc: 'Tu empresa mantiene un promedio de calificación de 4.7 o superior, lo que refleja altos niveles de satisfacción.', reason: 'Se otorga cuando el promedio de calificaciones de compradores alcanza o supera 4.7/5.', accent: 'from-amber-300 to-yellow-500' });
  if (company.founded && company.founded <= now - 10) earned.push({ kind: 'trayectoria', label: 'Trayectoria consolidada', desc: 'Tu empresa tiene más de 10 años de operación, demostrando estabilidad y experiencia en el sector.', reason: 'Se otorga cuando la fecha de fundación indica más de 10 años de trayectoria.', accent: 'from-sky-500 to-blue-600' });
  if (company.market === 'internacional') earned.push({ kind: 'internacional', label: 'Alcance internacional', desc: 'Tu empresa opera fuera de Colombia, expandiendo su mercado a compradores internacionales.', reason: 'Se otorga cuando la empresa está configurada para operar en mercados internacionales.', accent: 'from-cyan-500 to-teal-600' });
  if (productsN >= 10) earned.push({ kind: 'vitrina', label: 'Vitrina completa', desc: 'Tu empresa cuenta con 10 o más productos publicados, ofreciendo una variedad amplia a los compradores.', reason: 'Se otorga al publicar 10 o más productos en tu vitrina.', accent: 'from-stone-500 to-stone-600' });
  if (topIds && topIds.has(company.id)) earned.push({ kind: 'featured', label: 'Destacada del mes', desc: 'Tu empresa fue reconocida entre las mejores del ranking mensual de CropFind.', reason: 'Se otorga mensualmente a las empresas con mejor rendimiento en ventas y calificaciones.', accent: 'from-amber-500 to-orange-600' });

  return earned;
}

export const RECOG_ICONS = {
  sales: Award,
  verified: ShieldCheck,
  pro: Sparkles,
  rating: Star,
  trayectoria: Landmark,
  internacional: Globe,
  vitrina: Package,
  featured: Trophy,
};

export function getShowRecognitions(slug) {
  try {
    const v = typeof slug === 'string' && slug ? localStorage.getItem(`cropfind_show_recognitions_${slug}`) : null;
    return v === null ? true : v === '1';
  } catch {
    return true;
  }
}
