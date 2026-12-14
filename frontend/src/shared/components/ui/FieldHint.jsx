/**
 * Muestra el error específico del campo cuando existe (si el campo fue tocado o se intentó enviar),
 * o una breve ayuda informativa antes de que ocurra un error.
 */
export default function FieldHint({
  error,
  hint,
  touched = false,
  className = '',
  errorClassName = 'text-red-500',
  hintClassName = 'text-stone-400',
}) {
  if (touched && error) {
    return (
      <p className={`mt-1 text-[11px] font-medium leading-tight ${errorClassName} ${className}`} role="alert">
        {error}
      </p>
    );
  }
  if (hint) {
    return (
      <p className={`mt-1 text-[11px] leading-tight ${hintClassName} ${className}`}>
        {hint}
      </p>
    );
  }
  return null;
}
