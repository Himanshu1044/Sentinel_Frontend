export default function StatCard({ label, value, icon: Icon, color = 'text-text', sub }) {
  return (
    <div className="card flex items-start gap-4">
      <div className={`p-2.5 rounded-lg bg-muted/50 ${color}`}>
        <Icon size={18} />
      </div>
      <div>
        <p className="text-2xl font-bold text-text">{value ?? '—'}</p>
        <p className="text-subtle text-xs mt-0.5">{label}</p>
        {sub && <p className="text-xs text-subtle mt-1 font-mono">{sub}</p>}
      </div>
    </div>
  )
}
