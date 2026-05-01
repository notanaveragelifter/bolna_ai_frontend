import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api, { type Debtor, type BolnaExecution } from '../api/client';

function MetaCard({ label, value, accent }: { label: string; value: React.ReactNode; accent?: boolean }) {
  return (
    <div className="border border-[rgba(57,255,20,0.12)] p-4">
      <p className="text-[9px] tracking-widest uppercase text-neutral-600 mb-1">{label}</p>
      <p className={`text-sm font-bold ${accent ? 'text-[#39ff14] glow-sm' : 'text-white'}`}>{value}</p>
    </div>
  );
}

function TranscriptLine({ line }: { line: string }) {
  if (line.startsWith('AGENT:')) {
    return (
      <p className="text-[11px] leading-relaxed">
        <span className="text-[#39ff14] font-bold">AGENT:</span>
        <span className="text-neutral-300">{line.slice(6)}</span>
      </p>
    );
  }
  if (line.startsWith('DEBTOR:')) {
    return (
      <p className="text-[11px] leading-relaxed">
        <span className="text-white font-bold">DEBTOR:</span>
        <span className="text-neutral-400">{line.slice(7)}</span>
      </p>
    );
  }
  return <p className="text-[11px] text-neutral-600 leading-relaxed">{line}</p>;
}

function formatNumber(value: unknown): string {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n.toLocaleString('en-IN') : '0';
}

export default function DebtorDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [debtor, setDebtor] = useState<Debtor | null>(null);
  const [execution, setExecution] = useState<BolnaExecution | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;

    Promise.all([
      api.get<Debtor>(`/debtors/${id}`),
      api.get<BolnaExecution[]>('/stats/executions').catch(() => ({ data: [] }))
    ])
      .then(([debtorRes, execsRes]) => {
        setDebtor(debtorRes.data);
        const exec = execsRes.data.find(e => e.telephony_data?.to_number === debtorRes.data.phone);
        if (exec) setExecution(exec);
      })
      .catch(() => setError('FAILED TO LOAD DEBTOR. CHECK ID AND CONNECTION.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="page-fade flex items-center justify-center min-h-[60vh]">
        <p className="text-neutral-600 text-xs tracking-widest">FETCHING DATA...</p>
      </div>
    );
  }

  if (error || !debtor) {
    return (
      <div className="page-fade px-6 py-8">
        <button onClick={() => navigate('/')} className="text-[#39ff14] text-xs tracking-widest hover:underline mb-6 block">
          ← BACK TO DASHBOARD
        </button>
        <div className="border border-red-500 bg-red-950/20 text-red-400 text-xs tracking-widest p-4">
          {error || 'DEBTOR NOT FOUND.'}
        </div>
      </div>
    );
  }

  const transcriptText = execution?.transcript || debtor.transcript;
  const transcriptLines = transcriptText
    ? transcriptText.split('\n').filter(Boolean)
    : [];

  const actualStatus = execution?.status || debtor.status;
  const actualDuration = execution?.conversation_time ?? debtor.call_duration;

  const extracted = execution?.extracted_data;

  const actualCommittedAmount = extracted?.committed_amount != null
    ? Number(extracted.committed_amount)
    : debtor.committed_amount;

  const actualPaymentDate = extracted?.payment_date ?? debtor.payment_date;
  const actualObjectionType = extracted?.objection_type ?? debtor.objection_type;

  return (
    <div className="page-fade px-6 py-8 max-w-7xl mx-auto">
      {/* Back */}
      <button
        onClick={() => navigate('/')}
        className="text-[#39ff14] text-xs tracking-widest hover:opacity-70 transition-opacity mb-6 block"
      >
        ← BACK TO DASHBOARD
      </button>

      {/* Heading */}
      <div className="mb-8">
        <span className="text-[9px] tracking-widest uppercase text-neutral-600 border border-neutral-700 px-2 py-0.5">
          [DEBTOR DETAIL]
        </span>
        <h1 className="mt-2 text-3xl font-bold uppercase tracking-widest text-white leading-none">
          {debtor.name}
        </h1>
        <p className="text-neutral-500 text-xs tracking-widest mt-1">{debtor.company}</p>
      </div>

      {/* 2-col layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: metadata */}
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="border border-[rgba(57,255,20,0.12)] p-4 col-span-2">
              <p className="text-[9px] tracking-widest uppercase text-neutral-600 mb-2">Status</p>
              <span className={`px-2 py-0.5 border text-xs uppercase tracking-widest ${actualStatus === 'completed' || actualStatus === 'committed' ? 'border-green-500/30 text-green-400' :
                  actualStatus === 'failed' || actualStatus === 'refused' ? 'border-red-500/30 text-red-400' :
                    actualStatus === 'busy' || actualStatus === 'no-answer' || actualStatus === 'no_answer' ? 'border-yellow-500/30 text-yellow-400' :
                      'border-neutral-500/30 text-neutral-400'
                }`}>
                {actualStatus}
              </span>
            </div>
            <MetaCard
              label="Invoice Amount"
              value={`₹${formatNumber(debtor.invoice_amount)}`}
            />
            <MetaCard
              label="Committed Amount"
              value={actualCommittedAmount != null
                ? `₹${formatNumber(actualCommittedAmount)}`
                : '—'}
              accent={actualCommittedAmount != null}
            />
            <MetaCard label="Payment Date" value={actualPaymentDate ?? '—'} />
            <MetaCard label="Objection Type" value={actualObjectionType ?? '—'} />
            <MetaCard
              label="Call Duration"
              value={actualDuration != null ? `${actualDuration}s` : '—'}
            />
          </div>

          {/* Recording */}
          {execution?.telephony_data?.recording_url && (
            <div className="border border-[rgba(57,255,20,0.12)] p-4 mt-2">
              <p className="text-[9px] tracking-widest uppercase text-neutral-600 mb-2">Call Recording</p>
              <audio controls src={execution.telephony_data.recording_url} className="w-full h-10 invert brightness-150 grayscale" />
            </div>
          )}
        </div>

        {/* Right: transcript */}
        <div className="border border-[rgba(57,255,20,0.12)] flex flex-col">
          <div className="border-b border-[rgba(57,255,20,0.12)] px-4 py-3">
            <p className="text-[9px] tracking-widest uppercase text-neutral-500">
              [CALL TRANSCRIPT]
            </p>
          </div>
          <div className="flex-1 overflow-y-auto p-4 h-[480px] space-y-2">
            {transcriptLines.length ? (
              transcriptLines.map((line, i) => (
                <TranscriptLine key={i} line={line} />
              ))
            ) : (
              <p className="text-neutral-700 text-xs tracking-widest text-center pt-8">
                NO TRANSCRIPT AVAILABLE.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
