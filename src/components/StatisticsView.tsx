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

  const activeTable1Shifts = useMemo(() => {
    return allWorkingShiftsInRoster.filter((shiftLabel) => {
      const total = table1Data.reduce((sum, d) => sum + (d.counts[shiftLabel] || 0), 0);
      return total > 0;
    });
  }, [allWorkingShiftsInRoster, table1Data]);

  const activeTable1Leaves = useMemo(() => {
    return allLeavesInRoster.filter((leaveLabel) => {
      const total = table1Data.reduce((sum, d) => sum + (d.counts[leaveLabel] || 0), 0);
      return total > 0;
    });
  }, [allLeavesInRoster, table1Data]);

  return (
    <div className="flex-1 bg-white dark:bg-[#0F1624] rounded-tl-[14px] rounded-br-[14px] rounded-tr-[4px] rounded-bl-[4px] border border-[#E2E8F0] dark:border-[#1E293B] overflow-hidden flex flex-col">
      {/* Top Header Bar */}
      <div className="px-3.5 py-2 border-b border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FAFC] dark:bg-[#0B111D] flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1.5">
          <Table className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#38BDF8]" />
          <h2 className="font-display text-[12px] font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            {activeTeamObj.name} Operation Roster Statistics
          </h2>
        </div>
        <div className="flex items-center gap-2.5 text-[10.5px] text-[#64748B] dark:text-[#94A3B8] font-medium">
          <span className="flex items-center gap-1">
            <Users className="w-3 h-3 text-[#0284C7] dark:text-[#38BDF8]" />
            <span className="font-mono font-semibold">{agents.length} agents</span>
          </span>
          <span aria-hidden="true" className="text-[#CBD5E1] dark:text-[#334155]">·</span>
          <span>{activeTable1Shifts.length + activeTable1Leaves.length} active categories</span>
        </div>
      </div>

      {/* Tables Container */}
      <div className="flex-1 overflow-auto p-2.5">
        <div className="border border-[#E2E8F0] dark:border-[#1E293B] rounded-tl-[10px] rounded-br-[10px] rounded-tr-[3px] rounded-bl-[3px] overflow-hidden bg-white dark:bg-[#0F1624]">
          <div className="overflow-x-auto">
            <table className="w-full text-[11px] text-center border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] dark:bg-[#0B111D] text-[#64748B] dark:text-[#94A3B8] border-b border-[#E2E8F0] dark:border-[#1E293B] h-[26px]">
                  <th className="px-3 py-1 text-left text-[10px] font-bold sticky left-0 bg-[#F8FAFC] dark:bg-[#0B111D] z-20 min-w-[124px] border-r border-[#E2E8F0] dark:border-[#1E293B]">
                    Shifts & Leaves
                  </th>
                  {dates.map((d) => {
                    const isSunday = d.day.toLowerCase().includes('sun');
                    return (
                      <th
                        key={`t1-date-${d.date}`}
                        className={`px-1 py-1 text-[10px] font-bold min-w-[44px] font-mono ${
                          isSunday
                            ? 'bg-[#F0F7FF] dark:bg-[#102036] text-[#0284C7] dark:text-[#7DD3FC]'
                            : ''
                        }`}
                      >
                        {d.date}
                      </th>
                    );
                  })}
                </tr>
              </thead>

              <tbody className="divide-y divide-[#F1F5F9] dark:divide-[#162030]">
                {activeTable1Shifts.map((shiftLabel) => (
                  <tr
                    key={`t1-shift-${shiftLabel}`}
                    className="bg-white dark:bg-[#0F1624]"
                  >
                    <td className="px-3 py-1.5 text-left font-mono font-bold sticky left-0 bg-white dark:bg-[#0F1624] z-10 text-[#0F172A] dark:text-[#F8FAFC] text-[10.5px] border-r border-[#F1F5F9] dark:border-[#162030]">
                      <span
                        className={`inline-flex items-center justify-center px-2 h-[22px] text-[10.5px] leading-none ${getStatusStyle(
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
                          className={`px-1 py-1.5 font-mono text-[10.5px] ${
                            count === 0
                              ? 'text-[#CBD5E1] dark:text-[#334155] font-normal'
                              : 'font-semibold text-[#0F172A] dark:text-[#F1F5F9]'
                          }`}
                        >
                          {count}
                        </td>
                      );
                    })}
                  </tr>
                ))}

                {activeTable1Leaves.map((leaveLabel) => (
                  <tr
                    key={`t1-leave-${leaveLabel}`}
                    className="bg-white dark:bg-[#0F1624]"
                  >
                    <td className="px-3 py-1.5 text-left font-mono font-bold sticky left-0 bg-white dark:bg-[#0F1624] z-10 text-[#334155] dark:text-[#E2E8F0] text-[10.5px] border-r border-[#F1F5F9] dark:border-[#162030]">
                      <span
                        className={`inline-flex items-center justify-center px-2 h-[22px] text-[10.5px] leading-none ${getStatusStyle(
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
                          className={`px-1 py-1.5 font-mono text-[10.5px] ${
                            count === 0
                              ? 'text-[#CBD5E1] dark:text-[#334155] font-normal'
                              : 'font-semibold text-[#0F172A] dark:text-[#F1F5F9]'
                          }`}
                        >
                          {count}
                        </td>
                      );
                    })}
                  </tr>
                ))}

                {/* Scheduled Agents Total Row */}
                <tr className="bg-[#F0F9FF] dark:bg-[#0C253D] font-semibold border-t border-[#BAE6FD] dark:border-[#0284C7]/45">
                  <td className="px-3 py-1.5 text-left text-[#0369A1] dark:text-[#BAE6FD] sticky left-0 bg-[#F0F9FF] dark:bg-[#0C253D] z-10 text-[10.5px] font-bold border-r border-[#BAE6FD] dark:border-[#0284C7]/45">
                    Scheduled Agents
                  </td>
                  {table1Data.map((d) => (
                    <td
                      key={`t1-total-${d.date}`}
                      className="px-1 py-1.5 font-mono text-[#0369A1] dark:text-[#BAE6FD] font-bold text-[10.5px]"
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
