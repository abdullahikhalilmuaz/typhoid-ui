export default function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "brand",
}) {
  return (
    <div className="stat-card">
      {Icon && (
        <div className={`stat-icon ${tone}`}>
          <Icon />
        </div>
      )}
      <div className="stat-body">
        <p className="stat-label">{label}</p>
        <p className="stat-value">{value}</p>
        {hint && <p className="stat-hint">{hint}</p>}
      </div>
    </div>
  );
}
