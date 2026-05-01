import { useEffect, useState } from 'react';
import api, { type Stats, type Campaign, type Debtor, type BolnaExecution } from '../api/client';
import StatCard from '../components/StatCard';
import CampaignTable from '../components/CampaignTable';
import DebtorTable from '../components/DebtorTable';

function SectionHeader({ tag, title }: { tag: string; title: string }) {
  return (
    <div className="mb-4">
      <span className="text-[9px] tracking-widest uppercase text-neutral-600 border border-neutral-700 px-2 py-0.5">
        [{tag}]
      </span>
      <h2 className="mt-2 text-2xl font-bold uppercase tracking-widest text-white leading-none">
        {title}
      </h2>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats]               = useState<Stats | null>(null);
  const [campaigns, setCampaigns]       = useState<Campaign[]>([]);
  const [debtors, setDebtors]           = useState<Debtor[]>([]);
  const [executions, setExecutions]     = useState<BolnaExecution[]>([]);
  const [statsLoading, setStatsLoading] = useState(true);
  const [camLoading, setCamLoading]     = useState(true);
  const [debLoading, setDebLoading]     = useState(true);
  const [execLoading, setExecLoading]   = useState(true);
  const [error, setError]               = useState('');

  useEffect(() => {
    api.get<Stats>('/stats')
      .then(r => setStats(r.data))
      .catch(() => setError('FAILED TO LOAD STATS.'))
      .finally(() => setStatsLoading(false));

    api.get<Campaign[]>('/campaigns')
      .then(r => setCampaigns(r.data))
      .catch(() => {})
      .finally(() => setCamLoading(false));

    api.get<Debtor[]>('/debtors')
      .then(r => setDebtors(r.data))
      .catch(() => {})
      .finally(() => setDebLoading(false));

    api.get<BolnaExecution[]>('/stats/executions')
      .then(r => setExecutions(r.data))
      .catch(() => console.error('Failed to load executions'))
      .finally(() => setExecLoading(false));
  }, []);

  return (
    <div className="page-fade px-6 py-8 max-w-7xl mx-auto">
      <p className="mb-6 text-xs tracking-widest text-neutral-300 uppercase">
        Built on Bolna AI, backed by Y Combinator.
      </p>

      {error && (
        <div className="border border-red-500 bg-red-950/20 text-red-400 text-xs tracking-widest p-4 mb-6">
          {error}
        </div>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {statsLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="border border-[rgba(57,255,20,0.1)] border-l-[3px] border-l-[rgba(57,255,20,0.2)] bg-[rgba(57,255,20,0.02)] p-5">
              <span className="text-neutral-700 text-xs tracking-widest">FETCHING DATA...</span>
            </div>
          ))
        ) : stats ? (
          <>
            <StatCard label="Calls Made"      value={stats.calls_made} />
            <StatCard label="₹ Committed"     value={stats.total_committed} prefix="₹" />
            <StatCard label="Recovery Rate"   value={`${stats.recovery_rate}%`} />
            <StatCard label="Total Debtors"   value={stats.total_debtors} />
          </>
        ) : null}
      </div>

      {/* Campaigns */}
      <section className="mb-10">
        <SectionHeader tag="CAMPAIGNS" title="Campaign Overview" />
        <div className="border border-[rgba(57,255,20,0.12)] p-4">
          <CampaignTable campaigns={campaigns} loading={camLoading} />
        </div>
      </section>

      {/* Debtors */}
      <section>
        <SectionHeader tag="DEBTORS" title="Debtor List" />
        <div className="border border-[rgba(57,255,20,0.12)] p-4">
          <DebtorTable debtors={debtors} executions={executions} loading={debLoading || execLoading} />
        </div>
      </section>
    </div>
  );
}
