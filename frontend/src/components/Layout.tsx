import { NavLink, Outlet } from 'react-router-dom';
import {
  Activity,
  Briefcase,
  Globe2,
  LayoutDashboard,
  Radio,
  Settings as SettingsIcon,
  ShieldAlert,
} from 'lucide-react';
import { useGraphTopology, useHealth } from '../api/atlas';

const NAV_ITEMS = [
  { to: '/', label: 'Command Center', icon: LayoutDashboard, end: true },
  { to: '/atlas', label: 'Globe Explorer', icon: Globe2 },
  { to: '/scenario', label: 'Disruption Sim', icon: Activity },
  { to: '/portfolio', label: 'Portfolio Risk', icon: Briefcase },
  { to: '/settings', label: 'Telemetry', icon: SettingsIcon },
];

export function Layout() {
  const { data: health, isError } = useHealth();
  const graphQuery = useGraphTopology();
  const isConnected = health?.status === 'ok' && !isError;

  return (
    <div className="min-h-screen bg-[#040712] text-slate-100 flex flex-col">
      {/* Top Geospatial Command Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#050a18]/85 backdrop-blur-xl">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-cyan-500/30 to-indigo-500/30 border border-cyan-400/40 flex items-center justify-center text-cyan-300 shadow-[0_0_15px_rgba(34,211,238,0.2)]">
              <ShieldAlert className="h-4 w-4" />
            </div>
            <div className="leading-tight whitespace-nowrap">
              <span className="text-sm font-semibold tracking-wider text-white">TITAN ATLAS</span>
              <span className="hidden 2xl:inline-block ml-2 text-[11px] font-mono uppercase tracking-widest text-cyan-300/80">
                Geo-Risk Command
              </span>
            </div>
          </div>

          <nav className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-cyan-500/15 text-cyan-200 border border-cyan-400/40 shadow-[0_0_12px_rgba(34,211,238,0.12)]'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-white/5 border border-transparent'
                  }`
                }
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-2 text-xs shrink-0 whitespace-nowrap">
            {graphQuery.data && (
              <div className="px-2.5 py-1 rounded-full border border-white/10 bg-white/5 font-mono text-[11px] text-slate-300">
                {graphQuery.data.total_nodes} Nodes · {graphQuery.data.total_edges} Arcs
              </div>
            )}
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-white/10 bg-white/5">
              <Radio
                className={`h-3 w-3 ${isConnected ? 'text-emerald-400 animate-pulse' : 'text-amber-400'}`}
              />
              <span className="text-[11px] text-slate-200">
                {isConnected ? 'Neo4j Live' : 'Connecting'}
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 py-6">
        <Outlet />
      </main>
    </div>
  );
}
