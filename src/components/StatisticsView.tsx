import React, { useMemo } from 'react';
import { Agent, DateColumn, TeamId } from '../types/roster';
import { getStatusStyle, TEAMS } from '../utils/rosterUtils';
import { Table, Users } from 'lucide-react';

interface StatisticsViewProps {
  dates: DateColumn[];
  agents: Agent[];
  onSelectAgent?: (agent: Agent) => void;
  isDarkMode?: boolean;
  activeTeam?: TeamId;
}

const LEAVE_CATEGORIES = new Set([
  'OFF',
  'ANNUAL',
  'CASUAL',
  'SICK',
  'SICK LEAVE',
  'PH',
  'UPL',
  'LEAVE',
]);

function normalizeStatus(raw: string): string {
  const s = (raw || '').trim().toUpperCase();
  if (!s || s === 'OFF' || s === '00:00' || s === '0:00' || s === '0:00:00') return 'OFF';
  if (s.includes('ANNUAL')) return 'Annual';
  if (s.includes('CASUAL')) return 'Casual';
  if (s.includes('SICK')) return 'Sick';
  if (s.includes('PH')) return 'PH';
  if (s.includes('UPL')) return 'UPL';

  if (s.includes(':')) {
    const parts = s.split(':');
    const h = parts[0].padStart(2, '0');
    const m = (parts[1] || '00').padStart(2, '0');
    const sec = (parts[2] || '00').padStart(2, '0');
    return `${h}:${m}:${sec}`;
  }
  return s;
}

export const StatisticsView: React.FC<StatisticsViewProps> = ({
  dates,
  agents,
  isDarkMode = false,
  activeTeam = 'online',
}) => {
  const activeTeamObj = TEAMS.find((t) => t.id === activeTeam) || TEAMS[0];

  // Dynamically extract all working shifts present in the roster for the active team
  const allWorkingShiftsInRoster = useMemo(() => {
    const shiftSet = new Set<string>();
    agents.forEach((ag) => {
      ag.schedule.forEach((s) => {
        const norm = normalizeStatus(s.status);
        if (!LEAVE_CATEGORIES.has(norm.toUpperCase()) && norm !== 'OFF') {
          shiftSet.add(norm);
        }
      });
    });
    return Array.from(shiftSet).sort((a, b) => {
      const timeToMinutes = (t: string) => {
        const parts = t.split(':');
        return parseInt(parts[0] || '0', 10) * 60 + parseInt(parts[1] || '0', 10);
      };
      return timeToMinutes(a) - timeToMinutes(b);
    });
  }, [agents]);

  // Dynamically extract all leave categories present in the roster for the active team
  const allLeavesInRoster = useMemo(() => {
    const leaveSet = new Set<string>();
    agents.forEach((ag) => {
      ag.schedule.forEach((s) => {
        const norm = normalizeStatus(s.status);
        if (LEAVE_CATEGORIES.has(norm.toUpperCase()) || norm === 'OFF') {
          leaveSet.add(norm);
        }
      });
    });
    const preferredOrder = ['Annual', 'Casual', 'Sick', 'PH', 'UPL', 'OFF'];
    return Array.from(leaveSet).sort((a, b) => {
      const ia = preferredOrder.indexOf(a);
      const ib = preferredOrder.indexOf(b);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.localeCompare(b);
    });
  }, [agents]);

  // Compute Table 1 (Shifts & Leaves) daily statistics 100% dynamically from actual agent roster
  const table1Data = useMemo(() => {
    return dates.map((d) => {
      const counts: Record<string, number> = {};
      [...allWorkingShiftsInRoster, ...allLeavesInRoster].forEach((k) => {
        counts[k] = 0;
      });

      let scheduledAgents = 0;

      agents.forEach((ag) => {
        const match = ag.schedule.find((s) => s.date === d.date);
        const norm = normalizeStatus(match ? match.status : 'OFF');

        counts[norm] = (counts[norm] || 0) + 1;

        if (!LEAVE_CATEGORIES.has(norm.toUpperCase()) && norm !== 'OFF') {
          scheduledAgents++;
        }
      });

      return {
        date: d.date,
        day: d.day,
        counts,
        scheduledAgents,
      };
    });
  }, [dates, agents, allWorkingShiftsInRoster, allLeavesInRoster]);

  // Hide shift rows with zero monthly count
  const activeTable1Shifts = useMemo(() => {
    return allWorkingShiftsInRoster.filter((shiftLabel) => {
      const total = table1Data.reduce((sum, d) => sum + (d.counts[shiftLabel] || 0), 0);
      return total > 0;
    });
  }, [allWorkingShiftsInRoster, table1Data]);

  // Hide leave rows with zero monthly count
  const activeTable1Leaves = useMemo(() => {
    return allLeavesInRoster.filter((leaveLabel) => {
      const total = table1Data.reduce((sum, d) => sum + (d.counts[leaveLabel] || 0), 0);
      return total > 0;
    });
  }, [allLeavesInRoster, table1Data]);

  return (
    <div className="flex-1 bg-white dark:bg-[#171E2B] rounded-xl border border-slate-200 dark:border-[#293446] shadow-xs overflow-hidden flex flex-col transition-colors duration-200">
      {/* Top Header Bar */}
      <div className="px-4 py-2 border-b border-slate-200 dark:border-[#293446] bg-slate-50 dark:bg-[#121722] flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <Table className="w-4 h-4 text-indigo-600 dark:text-sky-400" />
          <h2 className="text-xs font-black text-slate-900 dark:text-[#E8EDF5] uppercase tracking-wider">
            {`${activeTeamObj.name.toUpperCase()} OPERATION ROSTER STATISTICS`}
          </h2>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-[#9AA9BB] font-semibold">
          <span className="flex items-center gap-1">
            <Users className="w-3.5 h-3.5 text-indigo-500 dark:text-sky-400" />
            <span>Roster: {agents.length} agents</span>
          </span>
        </div>
      </div>

      {/* Tables Container */}
      <div className="flex-1 overflow-auto p-3 space-y-6">
        {/* ==========================================================================
            OPERATIONAL SHIFTS & LEAVES BREAKDOWN
            ========================================================================== */}
        <div className="border border-slate-200 dark:border-[#293446] rounded-xl overflow-hidden bg-white dark:bg-[#171E2B] shadow-2xs">
          <div className="px-3 py-1.5 bg-slate-100 dark:bg-[#121722] border-b border-slate-200 dark:border-[#293446] flex items-center justify-between">
            <span className="text-[11px] font-black text-slate-800 dark:text-[#E8EDF5] uppercase tracking-wide">
              {`${activeTeamObj.name}: Operational Shifts & Leaves Breakdown`}
            </span>
            <span className="text-[10px] font-bold text-slate-500 dark:text-[#9AA9BB]">
              Active Rows Only ({activeTable1Shifts.length + activeTable1Leaves.length} categories)
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-center border-collapse">
              <thead>
                <tr className="bg-slate-100 dark:bg-[#121722] text-slate-700 dark:text-[#9AA9BB] border-b border-slate-200 dark:border-[#293446] h-[26px]">
                  <th className="px-3 py-1 text-left text-[11px] font-black uppercase sticky left-0 bg-slate-100 dark:bg-[#121722] z-20 min-w-[130px] shadow-xs">
                    Shifts
                  </th>
                  {dates.map((d) => (
                    <th
                      key={`t1-date-${d.date}`}
                      className="px-1.5 py-1 text-[10.5px] font-black min-w-[50px] font-mono"
                    >
                      {d.date}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 dark:divide-[#182033]/60">
                {/* 1. Working Shifts (Only active with non-zero month count) */}
                {activeTable1Shifts.map((shiftLabel) => (
                  <tr
                    key={`t1-shift-${shiftLabel}`}
                    className="hover:bg-slate-50/90 dark:hover:bg-slate-800/40 transition"
                  >
                    <td className="px-3 py-1 text-left font-mono font-bold sticky left-0 bg-white dark:bg-[#171E2B] z-10 text-slate-800 dark:text-[#E8EDF5] text-[10.5px]">
                      <span
                        className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold ${getStatusStyle(
                          shiftLabel.replace(':00:00', ':00'),
                          isDarkMode
                        )}`}
                      >
                        {shiftLabel}
                      </span>
                    </td>
                    {table1Data.map((d) => {
                      const count = d.counts[shiftLabel] || 0;
                      return (
                        <td
                          key={`t1-val-${shiftLabel}-${d.date}`}
                          className={`px-1.5 py-1 font-mono text-[10.5px] ${
                            count === 0
                              ? 'text-slate-400/80 dark:text-slate-600 font-normal'
                              : 'font-black text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {count}
                        </td>
                      );
                    })}
                  </tr>
                ))}

                {/* 2. Leaves & Off (Only active with non-zero month count) */}
                {activeTable1Leaves.map((leaveLabel) => (
                  <tr
                    key={`t1-leave-${leaveLabel}`}
                    className="hover:bg-slate-50/90 dark:hover:bg-slate-800/40 transition bg-slate-50/40 dark:bg-slate-900/20"
                  >
                    <td className="px-3 py-1 text-left font-mono font-bold sticky left-0 bg-slate-50 dark:bg-[#171E2B] z-10 text-slate-700 dark:text-slate-300 text-[10.5px]">
                      <span
                        className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold ${getStatusStyle(
                          leaveLabel.toUpperCase(),
                          isDarkMode
                        )}`}
                      >
                        {leaveLabel}
                      </span>
                    </td>
                    {table1Data.map((d) => {
                      const count = d.counts[leaveLabel] || 0;
                      return (
                        <td
                          key={`t1-val-${leaveLabel}-${d.date}`}
                          className={`px-1.5 py-1 font-mono text-[10.5px] ${
                            count === 0
                              ? 'text-slate-400/80 dark:text-slate-600 font-normal'
                              : 'font-black text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {count}
                        </td>
                      );
                    })}
                  </tr>
                ))}

                {/* 3. Scheduled Agents Total Row (Always rendered at the bottom) */}
                <tr className="bg-cyan-50/80 dark:bg-[#0c182a] font-black border-t-2 border-cyan-300 dark:border-cyan-800/60">
                  <td className="px-3 py-1.5 text-left text-cyan-950 dark:text-cyan-200 sticky left-0 bg-cyan-50 dark:bg-[#0c182a] z-10 text-[11px] font-black uppercase tracking-tight">
                    Scheduled Agents
                  </td>
                  {table1Data.map((d) => (
                    <td
                      key={`t1-total-${d.date}`}
                      className="px-1.5 py-1.5 font-mono text-cyan-950 dark:text-cyan-200 font-black text-[11px]"
                    >
                      {d.scheduledAgents}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
