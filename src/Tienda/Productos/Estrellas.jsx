export default function Estrellas({ valor = 0, className = '' }) {
  return (
    <span
      className={`estrellas ${className}`}
      style={{ '--valor': valor }}
      role="img"
      aria-label={`${Number(valor).toFixed(1)} de 5`}
    >
      ★★★★★
    </span>
  );
}