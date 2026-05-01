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
  total_debtors: number;
  calls_made: number;
  total_committed: number;
  recovery_rate: number;
  avg_call_duration: number;
}

export interface Campaign {
  id: string;
  name: string;
  total_debtors: number;
  calls_made: number;
  total_committed: number;
  status: 'active' | 'completed' | 'paused';
  created_at: string;
}

export type DebtorStatus = 'pending' | 'called' | 'committed' | 'refused' | 'no_answer';

export interface Debtor {
  id: string;
  name: string;
  company: string;
  phone: string;
  invoice_amount: number;
  due_date: string;
  status: DebtorStatus;
  committed_amount: number | null;
  payment_date: string | null;
  objection_type: string | null;
  call_duration: number | null;
  transcript: string | null;
  campaign_id: string | null;
  created_at: string;
}

export interface BolnaExecution {
  id: string;
  agent_id: string;
  conversation_time: number;
  total_cost: number;
  status: string;
  error_message: string | null;
  transcript: string | null;
  created_at: string;
  extracted_data: {
    call_outcome?: string;
    committed_amount?: number | string;
    payment_date?: string;
    objection_type?: string;
  } | null;
  telephony_data: {
    duration: string;
    to_number: string;
    from_number: string;
    recording_url: string | null;
    call_type: string;
    hangup_reason: string;
  } | null;
}
