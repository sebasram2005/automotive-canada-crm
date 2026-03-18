export type CRMStatus =
  | 'not_contacted'
  | 'email_sent'
  | 'replied'
  | 'no_reply'
  | 'meeting_scheduled';

export type Priority = 'CRITICAL' | 'HIGH' | 'MEDIUM-HIGH' | 'MEDIUM';
export type EmailConf = 'High' | 'Medium';

export interface Lead {
  id: number;
  rank: number;
  company: string;
  city: string;
  province: string;
  sector: string;
  revenue_est: string;
  contact_name: string;
  title: string;
  phone: string;
  email: string;
  email_confidence: EmailConf;
  linkedin: string;
  signal: string;
  ma_reasons: string[];   // array of 5 bullet strings
  priority: Priority;
}

export interface CRMEntry {
  status: CRMStatus;
  notes: string;
  updatedAt: string;
}
