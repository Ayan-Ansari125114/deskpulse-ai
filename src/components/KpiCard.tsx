type KpiCardProps = {
  title: string;
  value: string | number;
  delta: string;
};

export function KpiCard({ title, value, delta }: KpiCardProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
      <p className="mt-1 text-xs font-medium text-emerald-600">{delta}</p>
    </div>
  );
}
