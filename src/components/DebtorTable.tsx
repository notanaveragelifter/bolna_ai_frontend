import { useNavigate } from 'react-router-dom';
import { type Debtor } from '../api/client';
import StatusBadge from './StatusBadge';

interface Props {
  debtors: Debtor[];
  loading: boolean;
}

export default function DebtorTable({ debtors, loading }: Props) {
  const navigate = useNavigate();

  if (loading) {
    return (
      <p className="text-neutral-600 text-xs tracking-widest py-8 text-center">
        FETCHING DATA...
      </p>
    );
  }

  if (!debtors.length) {
    return (
      <p className="text-neutral-600 text-xs tracking-widest py-8 text-center">
        NO DEBTORS FOUND. UPLOAD A CSV TO BEGIN.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs border-collapse">
        <thead>
          <tr className="border-b border-[rgba(57,255,20,0.15)]">
            {['NAME', 'COMPANY', 'INVOICE AMT', 'STATUS', 'COMMITTED AMT', 'PAYMENT DATE', 'OBJECTION'].map(h => (
              <th
                key={h}
                className="text-left text-[10px] tracking-widest uppercase text-neutral-500 pb-3 pr-6 font-normal whitespace-nowrap"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {debtors.map(d => (
            <tr
              key={d.id}
              onClick={() => navigate(`/debtor/${d.id}`)}
              className="border-b border-[rgba(255,255,255,0.04)] hover:bg-[rgba(255,255,255,0.03)] transition-colors cursor-pointer"
            >
              <td className="py-3 pr-6 text-white font-medium whitespace-nowrap">{d.name}</td>
              <td className="py-3 pr-6 text-neutral-400 whitespace-nowrap">{d.company}</td>
              <td className="py-3 pr-6 text-neutral-300 whitespace-nowrap">
                ₹{d.invoice_amount.toLocaleString('en-IN')}
              </td>
              <td className="py-3 pr-6 whitespace-nowrap">
                <StatusBadge status={d.status} />
              </td>
              <td className="py-3 pr-6 whitespace-nowrap">
                {d.committed_amount != null
                  ? <span className="text-[#39ff14]">₹{d.committed_amount.toLocaleString('en-IN')}</span>
                  : <span className="text-neutral-600">—</span>}
              </td>
              <td className="py-3 pr-6 text-neutral-400 whitespace-nowrap">
                {d.payment_date ?? <span className="text-neutral-600">—</span>}
              </td>
              <td className="py-3 pr-6 text-neutral-500 max-w-[160px] truncate">
                {d.objection ?? '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
