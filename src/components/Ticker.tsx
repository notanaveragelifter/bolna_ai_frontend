import { useEffect, useState } from 'react';
import api, { type Stats } from '../api/client';

const SEPARATOR = ' · ';

function buildTickerText(stats: Stats): string {
  const fmt = (n: number) => n.toLocaleString('en-IN');
  const fmtInr = (n: number) => `₹${fmt(n)}`;
  return [
    `TOTAL CALLS${SEPARATOR}${fmt(stats.calls_made)}`,
    `COMMITTED${SEPARATOR}${fmtInr(stats.total_committed)}`,
    `RECOVERY RATE${SEPARATOR}${stats.recovery_rate}%`,
    `TOTAL DEBTORS${SEPARATOR}${fmt(stats.total_debtors)}`,
    `AVG CALL DURATION${SEPARATOR}${fmt(stats.avg_call_duration)}s`,
  ].join('  ·  ');
}

const FALLBACK =
  'TOTAL CALLS · — · COMMITTED · — · RECOVERY RATE · — · ACTIVE CAMPAIGNS · —';

export default function Ticker() {
  const [text, setText] = useState(FALLBACK);

  useEffect(() => {
    api.get<Stats>('/stats')
      .then(r => setText(buildTickerText(r.data)))
      .catch(() => {});
  }, []);

  // Double the text so the marquee loops seamlessly
  const doubled = `${text}   ·   ${text}   ·   `;

  return (
    <div className="overflow-hidden border-b border-[rgba(57,255,20,0.15)] bg-[rgba(57,255,20,0.04)] py-2">
      <div className="marquee-inner text-[10px] text-[#39ff14] tracking-widest opacity-80">
        {doubled}
      </div>
    </div>
  );
}
