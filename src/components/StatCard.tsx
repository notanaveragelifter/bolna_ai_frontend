interface StatCardProps {
  label: string;
  value: string | number;
  prefix?: string;
  suffix?: string;
}

export default function StatCard({ label, value, prefix = '', suffix = '' }: StatCardProps) {
  return (
    <div className="border border-[rgba(57,255,20,0.2)] border-l-[3px] border-l-[#39ff14] bg-[rgba(57,255,20,0.03)] p-5 flex flex-col gap-3 min-w-0">
      <span className="text-[10px] tracking-widest uppercase text-neutral-500">{label}</span>
      <span className="text-4xl font-bold glow leading-none break-all">
        {prefix}{typeof value === 'number' ? value.toLocaleString('en-IN') : value}{suffix}
      </span>
    </div>
  );
}
