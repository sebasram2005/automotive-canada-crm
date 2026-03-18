import { useCRM } from './hooks/useCRM';
import { LEADS } from './data/leads';
import { LeadsGrid } from './components/LeadsGrid';

export default function App() {
  const crm = useCRM();

  return (
    <div className="min-h-screen bg-[#030b18] text-zinc-100">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-[#030b18]/90 border-b border-white/[0.06]" style={{ backdropFilter: 'blur(8px)' }}>
        <div className="px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-zinc-100 font-bold text-base tracking-tight">
              Automotive Canada
              <span className="text-zinc-600 font-normal ml-2">M&A CRM</span>
            </h1>
            <p className="text-zinc-600 text-xs mt-0.5">Top 50 acquisition targets · Canada · 2026</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
              <span className="text-zinc-600 text-xs">Critical: {LEADS.filter(l => l.priority === 'CRITICAL').length}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
              <span className="text-zinc-600 text-xs">High: {LEADS.filter(l => l.priority === 'HIGH').length}</span>
            </div>
            <div className="hidden sm:flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span className="text-zinc-600 text-xs">Replied: {crm.stats.replied}</span>
            </div>
          </div>
        </div>
      </div>

      <LeadsGrid leads={LEADS} crm={crm} />
    </div>
  );
}
