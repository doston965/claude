/**
 * Dashboard stat tile.
 *
 * @param {object} props
 * @param {string} props.label
 * @param {number|string} props.value
 * @param {string} [props.icon]   emoji or short glyph
 * @param {'blue'|'green'|'amber'} [props.accent]
 */
const ACCENTS = {
  blue: 'bg-brand-50 text-brand-700',
  green: 'bg-green-50 text-green-700',
  amber: 'bg-amber-50 text-amber-700',
};

export default function StatCard({ label, value, icon, accent = 'blue', loading = false }) {
  return (
    <div className="flex items-center gap-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className={`flex h-12 w-12 items-center justify-center rounded-lg text-xl ${ACCENTS[accent]}`}>
        {icon}
      </div>
      <div>
        <p className="text-sm text-slate-500">{label}</p>
        <p className="text-2xl font-bold text-slate-800">{loading ? '…' : value}</p>
      </div>
    </div>
  );
}
