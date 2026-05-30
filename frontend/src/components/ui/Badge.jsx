/**
 * Small colored pill. When `severity` is provided it maps to the clinical
 * color scale (mild=green, moderate=amber, severe=red); otherwise `color`
 * is used directly.
 */
const SEVERITY_STYLES = {
  mild: 'bg-green-100 text-green-700',
  moderate: 'bg-amber-100 text-amber-700',
  severe: 'bg-red-100 text-red-700',
};

const COLOR_STYLES = {
  gray: 'bg-slate-100 text-slate-700',
  blue: 'bg-brand-100 text-brand-700',
  green: 'bg-green-100 text-green-700',
  amber: 'bg-amber-100 text-amber-700',
  red: 'bg-red-100 text-red-700',
};

export default function Badge({ children, severity, color = 'gray' }) {
  const styles = severity ? SEVERITY_STYLES[severity] : COLOR_STYLES[color];
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${styles}`}
    >
      {children ?? severity}
    </span>
  );
}
