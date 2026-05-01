import { useNavigate } from 'react-router-dom';
import { type Debtor, type BolnaExecution } from '../api/client';

interface Props {
  debtors: Debtor[];
  executions?: BolnaExecution[];
  loading: boolean;
}

function formatNumber(value: unknown): string {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n.toLocaleString('en-IN') : '0';
}

export default function DebtorTable({ debtors, executions = [], loading }: Props) {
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
            {['NAME', 'COMPANY', 'INVOICE AMT', 'STATUS', 'COMMITTED AMT', 'PAYMENT DATE', 'OBJECTION', 'RECORDING'].map(h => (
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
          {debtors.map(d => {
            const exec = executions.find(ex => ex.telephony_data?.to_number === d.phone);
            const actualStatus = exec?.status || d.status;
            const extracted = exec?.extracted_data;

            const actualCommittedAmount = extracted?.committed_amount != null
              ? Number(extracted.committed_amount)
              : d.committed_amount;

            const actualPaymentDate = extracted?.payment_date ?? d.payment_date;
            const actualObjectionType = extracted?.objection_type ?? d.objection_type;

            return (
              <tr
                key={d.id}
                onClick={() => navigate(`/debtor/${d.id}`)}
                className="border-b border-[rgba(255,255,255,0.04)] hover:bg-[rgba(255,255,255,0.03)] transition-colors cursor-pointer"
              >
                <td className="py-3 pr-6 text-white font-medium whitespace-nowrap">{d.name}</td>
                <td className="py-3 pr-6 text-neutral-400 whitespace-nowrap">{d.company}</td>
                <td className="py-3 pr-6 text-neutral-300 whitespace-nowrap">
                  ₹{formatNumber(d.invoice_amount)}
                </td>
                <td className="py-3 pr-6 whitespace-nowrap uppercase">
                  <span className={`px-2 py-0.5 border ${actualStatus === 'completed' || actualStatus === 'committed' ? 'border-green-500/30 text-green-400' :
                      actualStatus === 'failed' || actualStatus === 'refused' ? 'border-red-500/30 text-red-400' :
                        actualStatus === 'busy' || actualStatus === 'no-answer' || actualStatus === 'no_answer' ? 'border-yellow-500/30 text-yellow-400' :
                          'border-neutral-500/30 text-neutral-400'
                    }`}>
                    {actualStatus}
                  </span>
                </td>
                <td className="py-3 pr-6 whitespace-nowrap">
                  {actualCommittedAmount != null
                    ? <span className="text-[#39ff14]">₹{formatNumber(actualCommittedAmount)}</span>
                    : <span className="text-neutral-600">—</span>}
                </td>
                <td className="py-3 pr-6 text-neutral-400 whitespace-nowrap">
                  {actualPaymentDate ?? <span className="text-neutral-600">—</span>}
                </td>
                <td className="py-3 pr-6 text-neutral-500 max-w-[160px] truncate">
                  {actualObjectionType ?? '—'}
                </td>
                <td className="py-3 pr-6 whitespace-nowrap" onClick={e => e.stopPropagation()}>
                  {exec?.telephony_data?.recording_url ? (
                    <a href={exec.telephony_data.recording_url} target="_blank" rel="noreferrer" className="underline hover:text-[#39ff14] text-neutral-300">
                      Listen
                    </a>
                  ) : (
                    <span className="text-neutral-600">—</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
