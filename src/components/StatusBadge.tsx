import { type DebtorStatus } from '../api/client';

const CONFIG: Record<DebtorStatus, { border: string; text: string }> = {
  PENDING:   { border: 'border-yellow-400',  text: 'text-yellow-400' },
  CALLED:    { border: 'border-blue-400',    text: 'text-blue-400' },
  COMMITTED: { border: 'border-[#39ff14]',   text: 'text-[#39ff14] glow-sm' },
  REFUSED:   { border: 'border-red-500',     text: 'text-red-500' },
  NO_ANSWER: { border: 'border-neutral-500', text: 'text-neutral-400' },
};

export default function StatusBadge({ status }: { status: DebtorStatus }) {
  const cfg = CONFIG[status] ?? CONFIG.PENDING;
  return (
    <span
      className={`inline-block border ${cfg.border} ${cfg.text} text-[9px] tracking-widest uppercase px-2 py-0.5 font-bold`}
    >
      {status}
    </span>
  );
}
