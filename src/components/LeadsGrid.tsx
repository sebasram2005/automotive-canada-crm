import { useState, useMemo } from 'react';
import { Mail, MapPin, Search, TrendingUp } from 'lucide-react';
import type { Lead, CRMStatus, Priority } from '../types';
import type { useCRM } from '../hooks/useCRM';
import { DetailModal } from './DetailModal';
import { LeadDetail } from './LeadDetail';

type CRMHook = ReturnType<typeof useCRM>;

const CRM_OPTIONS: { value: CRMStatus; label: string }[] = [
  { value: 'not_contacted',    label: 'Not contacted' },
  { value: 'email_sent',       label: 'Email sent' },
  { value: 'replied',          label: 'Replied' },
  { value: 'no_reply',         label: 'No reply' },
  { value: 'meeting_scheduled',label: 'Meeting scheduled' },
];

const STATUS_DOT: Record<CRMStatus, string> = {
  not_contacted:    'bg-zinc-600',
  email_sent:       'bg-blue-500',
  replied:          'bg-emerald-500',
  no_reply:         'bg-zinc-500',
  meeting_scheduled:'bg-violet-500',
};

const PRIORITY_BADGE: Record<Priority, string> = {
  CRITICAL:    'bg-red-700/20 text-red-400 border border-red-700/30',
  HIGH:        'bg-orange-600/20 text-orange-400 border border-orange-600/30',
  'MEDIUM-HIGH':'bg-blue-600/20 text-blue-400 border border-blue-600/30',
  MEDIUM:      'bg-emerald-700/20 text-emerald-400 border border-emerald-700/30',
};

function LeadCard({ lead, crm, onClick }: { lead: Lead; crm: CRMHook; onClick: () => void }) {
  const entry = crm.getEntry(lead.id);
  const initials = lead.contact_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div
      onClick={onClick}
      className="bg-zinc-900 border border-white/[0.07] rounded-xl p-4 cursor-pointer hover:border-white/[0.14] hover:bg-zinc-800/50 transition-all duration-150 flex flex-col gap-3"
    >
      {/* Top row */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="text-zinc-100 font-semibold text-sm leading-snug line-clamp-2">{lead.company}</p>
        </div>
        <div className="flex items-center gap-1.5 flex-shrink-0 ml-2">
          <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT[entry.status]}`} />
        </div>
      </div>

      {/* Priority badge + rank */}
      <div className="flex items-center gap-2">
        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${PRIORITY_BADGE[lead.priority]}`}>
          {lead.priority}
        </span>
        <span className="text-zinc-700 text-[11px] font-mono">#{lead.rank}</span>
        <span className="text-zinc-600 text-[11px] font-mono ml-auto">{lead.revenue_est}</span>
      </div>

      {/* Contact */}
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-full bg-zinc-800 border border-white/[0.07] flex items-center justify-center flex-shrink-0">
          <span className="text-zinc-400 text-[10px] font-semibold">{initials}</span>
        </div>
        <div className="min-w-0">
          <p className="text-zinc-300 text-xs font-medium truncate">{lead.contact_name}</p>
          <p className="text-zinc-600 text-[11px] truncate">{lead.title}</p>
        </div>
      </div>

      {/* Signal */}
      <div className="flex items-start gap-1.5">
        <TrendingUp className="w-3 h-3 text-amber-600 flex-shrink-0 mt-0.5" />
        <p className="text-zinc-600 text-[11px] leading-snug line-clamp-2">{lead.signal}</p>
      </div>

      {/* Meta row */}
      <div className="flex items-center justify-between text-[11px] text-zinc-600 pt-1 border-t border-white/[0.04]">
        <span className="flex items-center gap-1">
          <MapPin className="w-3 h-3" />
          {lead.city}, {lead.province}
        </span>
        <span className="text-zinc-700 text-[10px]">{CRM_OPTIONS.find(o => o.value === entry.status)?.label}</span>
      </div>

      {/* Email button */}
      <a
        href={`mailto:${lead.email}`}
        onClick={e => e.stopPropagation()}
        className="flex items-center justify-center gap-1.5 w-full py-2 rounded-lg bg-blue-700/30 hover:bg-blue-600/40 text-blue-400 text-xs font-medium transition-colors border border-blue-700/20"
      >
        <Mail className="w-3.5 h-3.5" />
        {lead.email}
      </a>
    </div>
  );
}

interface Props {
  leads: Lead[];
  crm: CRMHook;
}

export function LeadsGrid({ leads, crm }: Props) {
  const [search, setSearch] = useState('');
  const [provinceFilter, setProvinceFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'All'>('All');
  const [statusFilter, setStatusFilter] = useState<CRMStatus | 'all'>('all');
  const [selected, setSelected] = useState<Lead | null>(null);

  const provinces = useMemo(() => {
    const s = new Set(leads.map(l => l.province));
    return ['All', ...Array.from(s).sort()];
  }, [leads]);

  const filtered = useMemo(() => leads.filter(l => {
    const entry = crm.getEntry(l.id);
    const q = search.toLowerCase();
    return (
      (!search || l.company.toLowerCase().includes(q) || l.contact_name.toLowerCase().includes(q) || l.city.toLowerCase().includes(q) || l.sector.toLowerCase().includes(q)) &&
      (provinceFilter === 'All' || l.province === provinceFilter) &&
      (priorityFilter === 'All' || l.priority === priorityFilter) &&
      (statusFilter === 'all' || entry.status === statusFilter)
    );
  }), [leads, search, provinceFilter, priorityFilter, statusFilter, crm]);

  return (
    <div className="p-6">

      {/* Pipeline stats */}
      <div className="flex items-center gap-6 mb-6 pb-5 border-b border-white/[0.06] overflow-x-auto">
        {[
          { label: 'Total', value: 50 },
          { label: 'Not contacted', value: crm.stats.not_contacted },
          { label: 'Email sent', value: crm.stats.email_sent },
          { label: 'Replied', value: crm.stats.replied },
          { label: 'Meetings', value: crm.stats.meeting_scheduled },
        ].map(s => (
          <div key={s.label} className="flex-shrink-0">
            <p className="text-zinc-100 font-semibold text-xl font-mono">{s.value}</p>
            <p className="text-zinc-600 text-xs mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-5">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-600" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search company, contact, city, sector..."
            className="w-full bg-zinc-900 border border-white/[0.07] rounded-lg pl-9 pr-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-white/[0.15]"
          />
        </div>
        <select
          value={provinceFilter}
          onChange={e => setProvinceFilter(e.target.value)}
          className="bg-zinc-900 border border-white/[0.07] rounded-lg px-3 py-2 text-sm text-zinc-400 focus:outline-none focus:border-white/[0.15] cursor-pointer"
        >
          {provinces.map(p => <option key={p}>{p}</option>)}
        </select>
        <select
          value={priorityFilter}
          onChange={e => setPriorityFilter(e.target.value as Priority | 'All')}
          className="bg-zinc-900 border border-white/[0.07] rounded-lg px-3 py-2 text-sm text-zinc-400 focus:outline-none focus:border-white/[0.15] cursor-pointer"
        >
          <option value="All">All priorities</option>
          <option value="CRITICAL">CRITICAL</option>
          <option value="HIGH">HIGH</option>
          <option value="MEDIUM-HIGH">MEDIUM-HIGH</option>
          <option value="MEDIUM">MEDIUM</option>
        </select>
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value as CRMStatus | 'all')}
          className="bg-zinc-900 border border-white/[0.07] rounded-lg px-3 py-2 text-sm text-zinc-400 focus:outline-none focus:border-white/[0.15] cursor-pointer"
        >
          <option value="all">All statuses</option>
          {CRM_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <span className="flex items-center text-sm text-zinc-600 px-1">{filtered.length} leads</span>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {filtered.map(lead => (
          <LeadCard key={lead.id} lead={lead} crm={crm} onClick={() => setSelected(lead)} />
        ))}
        {filtered.length === 0 && (
          <div className="col-span-4 py-16 text-center text-zinc-700">
            <p className="text-sm">No results found</p>
          </div>
        )}
      </div>

      <DetailModal open={!!selected} onClose={() => setSelected(null)} title={selected?.company}>
        {selected && <LeadDetail lead={selected} crm={crm} />}
      </DetailModal>
    </div>
  );
}
