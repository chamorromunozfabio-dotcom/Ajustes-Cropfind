import { useMemo } from 'react';
import { Search, Sprout, Building2, ArrowRight, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { fincas } from '@/modules/market/data/fincas';
import { companies } from '@/shared/data/mockData';
import SafeImage from '@/shared/components/ui/SafeImage';

const normalize = (value) =>
  String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

const isRealImage = (value) =>
  typeof value === 'string' && (value.startsWith('data:image') || value.startsWith('http://') || value.startsWith('https://'));

function SectionHeader({ icon: Icon, label, count, color }) {
  return (
    <div className="flex items-center gap-2 px-4 pb-1.5 pt-3">
      <Icon className={`h-3.5 w-3.5 ${color}`} />
      <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">{label}</span>
      <span className="text-[10px] font-semibold text-stone-300">{count}</span>
    </div>
  );
}

export default function GlobalSearch({ query, onNavigate, maxItems = 4, compact = false }) {
  const navigate = useNavigate();
  const q = normalize(query).trim();

  const results = useMemo(() => {
    if (!q) return { fincas: [], companies: [] };

    const hit = (fields) => fields.some((field) => normalize(field).includes(q));
    const matchFincas = fincas
      .filter((finca) => hit([finca.searchText]))
      .slice(0, maxItems);
    const matchCompanies = companies
      .filter((company) => hit([company.name, company.sector, company.location, company.description]))
      .slice(0, maxItems);

    return { fincas: matchFincas, companies: matchCompanies };
  }, [q, maxItems]);

  const { fincas: fincaHits, companies: companyHits } = results;
  const totalHits = fincaHits.length + companyHits.length;

  if (!q) return null;

  const go = (to) => {
    onNavigate?.();
    navigate(to);
  };

  const rowClass = 'flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-green-50/70 cursor-pointer';

  return (
    <div className={`flex w-full flex-col overflow-hidden rounded-2xl border border-stone-100 bg-white shadow-2xl shadow-black/20 animate-scale-in origin-top ${compact ? 'max-h-80' : 'max-h-[70vh]'}`}>
      <div className="overflow-y-auto">
        {/* Fincas */}
        {fincaHits.length > 0 && (
          <>
            <SectionHeader icon={Sprout} label="Fincas" count={fincaHits.length} color="text-green-600" />
            {fincaHits.map((finca) => {
              const cover = finca.logo || finca.production[0]?.image;
              return (
                <button
                  type="button"
                  key={finca.id}
                  onClick={() => go(`/empresas?tab=fincas&search=${encodeURIComponent(finca.name)}&finca=${encodeURIComponent(finca.slug)}`)}
                  className={rowClass}
                >
                  <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl bg-stone-50 text-sm">
                    {isRealImage(cover) ? (
                      <SafeImage src={cover} alt={finca.name} width={36} height={36} loading="lazy" decoding="async" className="h-full w-full object-cover" fallback="Finca" />
                    ) : (
                      '🌱'
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-stone-800">{finca.name}</span>
                    <span className="block truncate text-xs text-stone-400">
                      {finca.sector} · {finca.location}
                    </span>
                  </span>
                  <span className="flex-shrink-0 text-stone-300">
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </button>
              );
            })}
          </>
        )}

        {/* Empresas */}
        {companyHits.length > 0 && (
          <>
            <SectionHeader icon={Building2} label="Empresas" count={companyHits.length} color="text-amber-500" />
            {companyHits.map((company) => (
              <button type="button" key={company.id} onClick={() => go(`/empresa/${company.slug}`)} className={rowClass}>
                <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl bg-stone-50">
                  {isRealImage(company.logo) ? (
                    <SafeImage src={company.logo} alt={company.name} width={36} height={36} loading="lazy" decoding="async" className="h-full w-full object-cover" fallback="Empresa" />
                  ) : (
                    <span className="text-lg">{company.logo}</span>
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5">
                    <span className="block truncate text-sm font-semibold text-stone-800">{company.name}</span>
                    {company.verified && <ShieldCheck className="h-3.5 w-3.5 flex-shrink-0 text-green-500" />}
                  </span>
                  <span className="block truncate text-xs text-stone-400">
                    {company.sector} · {company.location}
                  </span>
                </span>
                <span className="flex-shrink-0 text-stone-300">
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </button>
            ))}
          </>
        )}

        {/* Sin resultados */}
        {totalHits === 0 && (
          <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
            <span className="mb-3 text-4xl">🔍</span>
            <p className="text-sm font-semibold text-stone-700">No encontré "{query}"</p>
            <p className="mt-1 text-xs text-stone-400">Prueba con otro término o revisa el mercado completo.</p>
            <button
              type="button"
              onClick={() => go(`/empresas?tab=fincas&search=${encodeURIComponent(q)}`)}
              className="mt-4 text-xs font-semibold text-green-700 hover:underline"
            >
              Ver todas las fincas →
            </button>
          </div>
        )}
      </div>

      {/* Footer con accesos directos */}
      {totalHits > 0 && (
        <div className="flex items-center justify-between gap-2 border-t border-stone-100 bg-stone-50/70 px-4 py-2.5">
          <div className="flex items-center gap-1 text-[11px] text-stone-400">
            <Search className="h-3 w-3" />
            {totalHits} resultado{totalHits !== 1 ? 's' : ''} para "{query}"
          </div>
          <div className="flex flex-shrink-0 items-center gap-2">
            {fincaHits.length > 0 && (
              <button
                type="button"
                onClick={() => go(`/empresas?tab=fincas&search=${encodeURIComponent(q)}`)}
                className="text-[11px] font-semibold text-green-700 transition-colors hover:text-green-600"
              >
                Ver fincas
              </button>
            )}
            {companyHits.length > 0 && (
              <button
                type="button"
                onClick={() => go(`/empresas?tab=empresas&search=${encodeURIComponent(q)}`)}
                className="text-[11px] font-semibold text-green-700 transition-colors hover:text-green-600"
              >
                Ver empresas
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}