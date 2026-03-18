import { Mail, Phone, Linkedin, MapPin, TrendingUp, CheckCircle2, AlertTriangle } from 'lucide-react';
import type { Lead, CRMStatus } from '../types';
import type { useCRM } from '../hooks/useCRM';

type CRMHook = ReturnType<typeof useCRM>;

const CRM_OPTIONS: { value: CRMStatus; label: string; color: string }[] = [
  { value: 'not_contacted',    label: 'Not contacted',    color: 'bg-zinc-700 text-zinc-300' },
  { value: 'email_sent',       label: 'Email sent',       color: 'bg-blue-600 text-white' },
  { value: 'replied',          label: 'Replied',          color: 'bg-emerald-600 text-white' },
  { value: 'no_reply',         label: 'No reply',         color: 'bg-zinc-600 text-zinc-400' },
  { value: 'meeting_scheduled',label: 'Meeting scheduled',color: 'bg-violet-600 text-white' },
];

const PRIORITY_STYLE: Record<string, string> = {
  CRITICAL:    'bg-red-700/20 text-red-400 border-red-700/30',
  HIGH:        'bg-orange-600/20 text-orange-400 border-orange-600/30',
  'MEDIUM-HIGH':'bg-blue-600/20 text-blue-400 border-blue-600/30',
  MEDIUM:      'bg-emerald-700/20 text-emerald-400 border-emerald-700/30',
};

interface Props {
  lead: Lead;
  crm: CRMHook;
}

export function LeadDetail({ lead, crm }: Props) {
  const entry = crm.getEntry(lead.id);

  const initials = lead.contact_name
    .split(' ')
    .map(n => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="p-6 space-y-6">

      {/* Hero */}
      <div className="flex items-start gap-4">
        <div className="w-14 h-14 rounded-2xl bg-zinc-800 border border-white/[0.07] flex items-center justify-center flex-shrink-0">
          <span className="text-zinc-300 font-bold text-lg">{initials}</span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${PRIORITY_STYLE[lead.priority]}`}>
              {lead.priority}
            </span>
            <span className="text-zinc-600 text-xs font-mono">#{lead.rank}</span>
          </div>
          <h2 className="text-zinc-100 font-bold text-lg leading-snug">{lead.company}</h2>
          <p className="text-zinc-400 text-sm mt-0.5">{lead.sector}</p>
        </div>
        <div className="text-right flex-shrink-0">
          <p className="text-zinc-100 font-semibold text-sm font-mono">{lead.revenue_est}</p>
          <p className="text-zinc-600 text-xs mt-0.5">Revenue est.</p>
        </div>
      </div>

      {/* Contact + Location */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="bg-zinc-800/50 rounded-xl p-4 space-y-3">
          <p className="text-zinc-600 text-[10px] font-semibold uppercase tracking-wider">Contact</p>
          <div>
            <p className="text-zinc-100 font-semibold text-sm">{lead.contact_name}</p>
            <p className="text-zinc-500 text-xs">{lead.title}</p>
          </div>
          <div className="space-y-2">
            <a
              href={`mailto:${lead.email}`}
              className="flex items-center gap-2 text-blue-400 hover:text-blue-300 text-xs transition-colors group"
            >
              <Mail className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="truncate">{lead.email}</span>
              <span className={`ml-auto text-[10px] px-1.5 py-0.5 rounded ${lead.email_confidence === 'High' ? 'bg-emerald-700/30 text-emerald-400' : 'bg-amber-700/30 text-amber-400'}`}>
                {lead.email_confidence}
              </span>
            </a>
            <div className="flex items-center gap-2 text-zinc-400 text-xs">
              <Phone className="w-3.5 h-3.5 flex-shrink-0 text-zinc-600" />
              <span>{lead.phone}</span>
            </div>
            <a
              href={`https://${lead.linkedin}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-blue-500 hover:text-blue-400 text-xs transition-colors"
            >
              <Linkedin className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="truncate">LinkedIn profile</span>
            </a>
          </div>
        </div>

        <div className="bg-zinc-800/50 rounded-xl p-4 space-y-3">
          <p className="text-zinc-600 text-[10px] font-semibold uppercase tracking-wider">Location & Signal</p>
          <div className="flex items-start gap-2">
            <MapPin className="w-3.5 h-3.5 text-zinc-600 flex-shrink-0 mt-0.5" />
            <span className="text-zinc-300 text-sm">{lead.city}, {lead.province}</span>
          </div>
          <div className="flex items-start gap-2">
            <TrendingUp className="w-3.5 h-3.5 text-amber-500 flex-shrink-0 mt-0.5" />
            <span className="text-zinc-300 text-xs leading-relaxed">{lead.signal}</span>
          </div>
        </div>
      </div>

      {/* M&A Rationale */}
      <div className="bg-amber-950/20 border border-amber-700/20 rounded-xl p-4">
        <p className="text-amber-500 text-[10px] font-semibold uppercase tracking-wider mb-3">
          Acquisition Rationale
        </p>
        <ol className="space-y-2.5">
          {lead.ma_reasons.map((reason, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 flex-shrink-0 mt-0.5" />
              <span className="text-zinc-300 text-xs leading-relaxed">{reason}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* CRM Status */}
      <div className="bg-zinc-800/30 rounded-xl p-4 space-y-3">
        <p className="text-zinc-600 text-[10px] font-semibold uppercase tracking-wider">CRM Status</p>
        <div className="flex flex-wrap gap-2">
          {CRM_OPTIONS.map(opt => (
            <button
              key={opt.value}
              onClick={() => crm.updateStatus(lead.id, opt.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                entry.status === opt.value
                  ? opt.color + ' ring-1 ring-white/20'
                  : 'bg-zinc-800 text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        {entry.updatedAt && (
          <p className="text-zinc-700 text-[11px]">
            Updated: {new Date(entry.updatedAt).toLocaleString()}
          </p>
        )}
      </div>

      {/* Notes */}
      <div className="space-y-2">
        <p className="text-zinc-600 text-[10px] font-semibold uppercase tracking-wider">Notes</p>
        <textarea
          value={entry.notes}
          onChange={e => crm.updateNotes(lead.id, e.target.value)}
          placeholder="Add notes about this lead..."
          rows={4}
          className="w-full bg-zinc-800/50 border border-white/[0.06] rounded-xl px-4 py-3 text-sm text-zinc-300 placeholder-zinc-700 focus:outline-none focus:border-white/[0.12] resize-none"
        />
      </div>

      {/* Suggested email */}
      <div className="bg-zinc-800/30 rounded-xl p-4">
        <p className="text-zinc-600 text-[10px] font-semibold uppercase tracking-wider mb-2">Suggested outreach</p>
        <p className="text-zinc-500 text-xs leading-relaxed italic">
          "Hi {lead.contact_name.split(' ')[0]}, I'm reaching out because {lead.signal.toLowerCase()}.
          We work with companies in the Canadian automotive sector exploring strategic growth options,
          and I'd love to share some thoughts on how {lead.company} could benefit from our M&A advisory approach.
          Would you have 20 minutes for a call this week?"
        </p>
        <a
          href={`mailto:${lead.email}?subject=Strategic%20Partnership%20Opportunity%20%E2%80%94%20${encodeURIComponent(lead.company)}&body=Hi%20${encodeURIComponent(lead.contact_name.split(' ')[0])}%2C%0A%0AI%27m%20reaching%20out%20regarding%20a%20potential%20strategic%20opportunity%20for%20${encodeURIComponent(lead.company)}.%0A%0AWould%20you%20have%2020%20minutes%20for%20a%20call%20this%20week%3F%0A%0ABest%20regards`}
          className="mt-3 flex items-center gap-1.5 text-blue-400 hover:text-blue-300 text-xs font-medium transition-colors"
        >
          <Mail className="w-3.5 h-3.5" />
          Open in email client
        </a>
      </div>

    </div>
  );
}
