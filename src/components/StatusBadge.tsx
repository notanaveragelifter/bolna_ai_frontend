import { type DebtorStatus } from '../api/client';

const CONFIG: Record<DebtorStatus, { border: string; text: string }> = {
  pending:   { border: 'border-yellow-400',  text: 'text-yellow-400' },
  called:    { border: 'border-blue-400',    text: 'text-blue-400' },
  committed: { border: 'border-[#39ff14]',   text: 'text-[#39ff14] glow-sm' },
  refused:   { border: 'border-red-500',     text: 'text-red-500' },
  no_answer: { border: 'border-neutral-500', text: 'text-neutral-400' },
};

function normalizeStatus(status: string): DebtorStatus {
  const cleaned = status.trim().toLowerCase().replace('-', '_');
  if (cleaned === 'pending' || cleaned === 'called' || cleaned === 'committed' || cleaned === 'refused' || cleaned === 'no_answer') {
    return cleaned;
  }
  return 'pending';
}

export default function StatusBadge({ status }: { status: string }) {
  const normalizedStatus = normalizeStatus(status);
  const cfg = CONFIG[normalizedStatus];
  return (
    <span
      className={`inline-block border ${cfg.border} ${cfg.text} text-[9px] tracking-widest uppercase px-2 py-0.5 font-bold`}
    >
      {status || 'pending'}
    </span>
  );
}
