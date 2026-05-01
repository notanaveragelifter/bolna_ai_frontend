import { useState } from 'react';
import api, { type Campaign } from '../api/client';

interface Props {
  campaigns: Campaign[];
  loading: boolean;
}

const STATUS_COLOR: Record<string, string> = {
  ACTIVE:    'text-[#39ff14] border-[#39ff14]',
  PAUSED:    'text-yellow-400 border-yellow-400',
  COMPLETED: 'text-neutral-400 border-neutral-500',
};

export default function CampaignTable({ campaigns, loading }: Props) {
  const [triggering, setTriggering] = useState<string | null>(null);
  const [triggered, setTriggered]   = useState<Set<string>>(new Set());

  async function handleTrigger(id: string) {
    setTriggering(id);
    try {
      await api.post(`/campaigns/${id}/trigger`);
      setTriggered(prev => new Set(prev).add(id));
    } catch {
      // silently ignore — real app would toast
    } finally {
      setTriggering(null);
    }
  }

  if (loading) {
    return (
      <p className="text-neutral-600 text-xs tracking-widest py-8 text-center">
        FETCHING DATA...
      </p>
    );
  }

  if (!campaigns.length) {
    return (
      <p className="text-neutral-600 text-xs tracking-widest py-8 text-center">
        NO CAMPAIGNS FOUND. UPLOAD A CSV TO BEGIN.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs border-collapse">
        <thead>
          <tr className="border-b border-[rgba(57,255,20,0.15)]">
            {['NAME', 'DEBTORS', 'CALLS MADE', 'COMMITTED', 'STATUS', 'ACTION'].map(h => (
              <th
                key={h}
                className="text-left text-[10px] tracking-widest uppercase text-neutral-500 pb-3 pr-6 font-normal"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {campaigns.map(c => (
            <tr
              key={c.id}
              className="border-b border-[rgba(255,255,255,0.04)] hover:bg-[rgba(255,255,255,0.03)] transition-colors"
            >
              <td className="py-3 pr-6 text-white font-medium">{c.name}</td>
              <td className="py-3 pr-6 text-neutral-300">{c.debtor_count.toLocaleString('en-IN')}</td>
              <td className="py-3 pr-6 text-neutral-300">{c.calls_made.toLocaleString('en-IN')}</td>
              <td className="py-3 pr-6 text-[#39ff14]">
                ₹{c.committed_amount.toLocaleString('en-IN')}
              </td>
              <td className="py-3 pr-6">
                <span className={`border text-[9px] tracking-widest uppercase px-2 py-0.5 font-bold ${STATUS_COLOR[c.status] ?? 'text-neutral-400 border-neutral-500'}`}>
                  {c.status}
                </span>
              </td>
              <td className="py-3">
                <button
                  onClick={() => handleTrigger(c.id)}
                  disabled={triggering === c.id || triggered.has(c.id)}
                  className={`text-[9px] tracking-widest uppercase px-3 py-1.5 border font-bold transition-colors disabled:opacity-40 ${
                    triggered.has(c.id)
                      ? 'border-neutral-600 text-neutral-500 cursor-default'
                      : 'border-[#39ff14] text-[#39ff14] hover:bg-[#39ff14] hover:text-black cursor-pointer'
                  }`}
                >
                  {triggering === c.id ? 'TRIGGERING...' : triggered.has(c.id) ? 'TRIGGERED' : 'TRIGGER CALLS'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
