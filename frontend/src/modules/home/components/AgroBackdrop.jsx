// Fondo estático del inicio: gradiente verde → tierra con manchas de luz
// (dorado cosecha, arcilla y verde profundo). Las antiguas hojas animadas se
// retiraron por ser puramente decorativas y mantener capas de composición
// corriendo sin parar; el fondo es ahora 100% estático.
export default function AgroBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* Base verde oscuro → marrón */}
      <div className="absolute inset-0 bg-gradient-to-b from-green-950 via-emerald-950 to-earth-950" />

      {/* Manchas de luz: dorado cosecha, arcilla y verde profundo */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_12%_8%,rgba(255,195,0,0.14),transparent_45%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_88%_18%,rgba(165,104,58,0.24),transparent_42%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_60%_92%,rgba(68,122,76,0.22),transparent_48%)]" />
    </div>
  );
}
