import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    Authorization: `Bearer ${import.meta.env.VITE_API_SECRET}`,
    'Content-Type': 'application/json',
  },
});

export default api;

// ── Types ────────────────────────────────────────────────────────────────────

export interface Stats {
  total_calls: number;
  committed_amount: number;
  recovery_rate: number;
  refused: number;
  active_campaigns: number;
}

export interface Campaign {
  id: string;
  name: string;
  debtor_count: number;
  calls_made: number;
  committed_amount: number;
  status: 'ACTIVE' | 'PAUSED' | 'COMPLETED';
}

export type DebtorStatus = 'PENDING' | 'CALLED' | 'COMMITTED' | 'REFUSED' | 'NO_ANSWER';

export interface Debtor {
  id: string;
  name: string;
  company: string;
  phone: string;
  invoice_amount: number;
  due_date: string;
  status: DebtorStatus;
  committed_amount?: number;
  payment_date?: string;
  objection?: string;
  sentiment?: string;
  call_duration?: number;
  transcript?: string;
  recording_url?: string;
  summary?: string;
  campaign_id: string;
}
