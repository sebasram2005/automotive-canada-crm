import { useState, useCallback } from 'react';
import type { CRMEntry, CRMStatus } from '../types';

const STORAGE_KEY = 'auto_canada_crm_v1';

function loadCRM(): Record<number, CRMEntry> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveCRM(data: Record<number, CRMEntry>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function useCRM() {
  const [crm, setCRM] = useState<Record<number, CRMEntry>>(loadCRM);

  const updateStatus = useCallback((id: number, status: CRMStatus) => {
    setCRM(prev => {
      const next = {
        ...prev,
        [id]: { status, notes: prev[id]?.notes ?? '', updatedAt: new Date().toISOString() },
      };
      saveCRM(next);
      return next;
    });
  }, []);

  const updateNotes = useCallback((id: number, notes: string) => {
    setCRM(prev => {
      const next = {
        ...prev,
        [id]: { status: prev[id]?.status ?? 'not_contacted', notes, updatedAt: new Date().toISOString() },
      };
      saveCRM(next);
      return next;
    });
  }, []);

  const getEntry = useCallback(
    (id: number): CRMEntry => ({
      status: crm[id]?.status ?? 'not_contacted',
      notes: crm[id]?.notes ?? '',
      updatedAt: crm[id]?.updatedAt ?? '',
    }),
    [crm]
  );

  const stats = {
    total: 50,
    not_contacted: 50 - Object.values(crm).filter(e => e.status !== 'not_contacted').length,
    email_sent: Object.values(crm).filter(e => e.status === 'email_sent').length,
    replied: Object.values(crm).filter(e => e.status === 'replied').length,
    no_reply: Object.values(crm).filter(e => e.status === 'no_reply').length,
    meeting_scheduled: Object.values(crm).filter(e => e.status === 'meeting_scheduled').length,
  };

  return { crm, updateStatus, updateNotes, getEntry, stats };
}
