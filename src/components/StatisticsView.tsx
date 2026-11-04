import React, { useMemo } from 'react';
import { Agent, DateColumn } from '../types/roster';
import { getStatusStyle } from '../utils/rosterUtils';
import { Table, CalendarDays, Users } from 'lucide-react';

interface StatisticsViewProps {
  dates: DateColumn[];
  agents: Agent[];
  onSelectAgent?: (agent: Agent) => void;
  isDarkMode?: boolean;
}

// Exactly identified InfoPiP agent IDs matching the Google Sheets dataset
const INFO_PIP_AGENT_IDS = new Set([
  '13104879', // Fatma Yehia Zakaria
  '13011182', // Diaa Ali Hamed
  '13107075', // Mina Magdy Makram Naseem
  '13106985', // Mohamed Ahmed Abdelhalim Ahmed Farahat
  '13107577', // Youssef Shreif Elsayed Ibrahim
  '13107631', // Mohamed Ayman Mohamed Ishak
  '13107772', // Mohamed Reda Abdelsalam Younes
  '13107747', // Belal Ahmed Shaheen
]);

const TABLE_1_SHIFTS = [
  '7:00:00',
  '8:00:00',
  '10:00:00',
  '12:00:00',
  '14:00:00',
  '15:00:00',
  '16:00:00',
  '17:00:00',
  '23:00:00',
];

const TABLE_1_LEAVES = [
  'Annual',
  'Casual',
  'Sick',
  'PH',
  'OFF',
];

const TABLE_2_SHIFTS = [
  '8:00:00',
  '10:00:00',
  '12:00:00',
  '14:00:00',
  '15:00:00',
  '16:00:00',
  '17:00:00',
  '23:00:00',
];

function normalizeStatus(raw: string): string {
  const s = (raw || '').trim().toUpperCase();
  if (s === '07:00' || s === '7:00' || s === '7:00:00') return '7:00:00';
  if (s === '08:00' || s === '8:00' || s === '8:00:00') return '8:00:00';
  if (s === '10:00' || s === '10:00:00') return '10:00:00';
  if (s === '12:00' || s === '12:00:00') return '12:00:00';
  if (s === '14:00' || s === '14:00:00') return '14:00:00';
  if (s === '15:00' || s === '15:00:00') return '15:00:00';
  if (s === '16:00' || s === '16:00:00') return '16:00:00';
  if (s === '17:00' || s === '17:00:00') return '17:00:00';
  if (s === '23:00' || s === '23:00:00') return '23:00:00';
  if (s.includes('ANNUAL')) return 'Annual';
  if (s.includes('CASUAL')) return 'Casual';
  if (s.includes('SICK')) return 'Sick';
  if (s.includes('PH')) return 'PH';
  if (s === 'OFF' || s === '') return 'OFF';
  return s;
}

export const StatisticsView: React.FC<StatisticsViewProps> = ({
  dates,
  agents,
  isDarkMode = false,
}) => {
  // Compute Table 1 (Shifts) daily statistics across all roster agents
  const table1Data = useMemo(() => {
    return dates.map((d) => {
      const counts: Record<string, number> = {};
      [...TABLE_1_SHIFTS, ...TABLE_1_LEAVES].forEach((k) => {
        counts[k] = 0;
      });

      let scheduledAgents = 0;

      agents.forEach((ag) => {
        const match = ag.schedule.find((s) => s.date === d.date);
        const norm = normalizeStatus(match ? match.status : 'OFF');

        if (counts[norm] !== undefined) {
          counts[norm]++;
        } else if (norm === 'OFF') {
          counts['OFF']++;
        }

        if (TABLE_1_SHIFTS.includes(norm)) {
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
  }, [dates, agents]);

  // Compute Table 2 (InfoPiP Shifts) daily statistics across InfoPiP agents
  const infoPipAgents = useMemo(() => {
    const list = agents.filter((a) => INFO_PIP_AGENT_IDS.has(a.sfId));
    // If not matching by ID, fallback to agents subset
    return list.length > 0 ? list : agents.slice(0, 8);
  }, [agents]);

  const table2Data = useMemo(() => {
    return dates.map((d) => {
      const counts: Record<string, number> = {};
      TABLE_2_SHIFTS.forEach((k) => {
        counts[k] = 0;
      });

      let scheduledAgents = 0;

      infoPipAgents.forEach((ag) => {
        const match = ag.schedule.find((s) => s.date === d.date);
        const norm = normalizeStatus(match ? match.status : 'OFF');

        if (counts[norm] !== undefined) {
          counts[norm]++;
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
  }, [dates, infoPipAgents]);

  // Filter out any shift row that has all zeroes across the entire month
  const activeTable1Shifts = useMemo(() => {
    return TABLE_1_SHIFTS.filter((shiftLabel) => {
      const total = table1Data.reduce((sum, d) => sum + (d.counts[shiftLabel] || 0), 0);
      return total > 0;
    });
  }, [table1Data]);

  // Filter out any leave row that has all zeroes across the entire month
  const activeTable1Leaves = useMemo(() => {
    return TABLE_1_LEAVES.filter((leaveLabel) => {
      const total = table1Data.reduce((sum, d) => sum + (d.counts[leaveLabel] || 0), 0);
      return total > 0;
    });
  }, [table1Data]);

  // Filter out any InfoPiP shift row that has all zeroes across the entire month
  const activeTable2Shifts = useMemo(() => {
    return TABLE_2_SHIFTS.filter((shiftLabel) => {
      const total = table2Data.reduce((sum, d) => sum + (d.counts[shiftLabel] || 0), 0);
      return total > 0;
    });
  }, [table2Data]);

  return (
    <div className="flex-1 bg-white dark:bg-[#171E2B] rounded-xl border border-slate-200 dark:border-[#293446] shadow-xs overflow-hidden flex flex-col transition-colors duration-200">
      {/* Top Header Bar */}
      <div className="px-4 py-2 border-b border-slate-200 dark:border-[#293446] bg-slate-50 dark:bg-[#121722] flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <Table className="w-4 h-4 text-indigo-600 dark:text-sky-400" />
          <h2 className="text-xs font-black text-slate-900 dark:text-[#E8EDF5] uppercase tracking-wider">
            OPERATION ROSTER & INFOPIP STATISTICS
          </h2>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-[#9AA9BB] font-semibold">
          <span className="flex items-center gap-1">
            <Users className="w-3.5 h-3.5 text-indigo-500 dark:text-sky-400" />
            <span>Roster: {agents.length} agents</span>
          </span>
          <span className="flex items-center gap-1">
            <CalendarDays className="w-3.5 h-3.5 text-amber-500" />
            <span>InfoPiP: {infoPipAgents.length} agents</span>
          </span>
        </div>
      </div>

      {/* Tables Container */}
      <div className="flex-1 overflow-auto p-3 space-y-6">
        {/* ==========================================================================
            TABLE 1: SHIFTS (Only Active Shifts & Leaves with Real Data)
            ========================================================================== */}
        <div className="border border-slate-200 dark:border-[#293446] rounded-xl overflow-hidden bg-white dark:bg-[#171E2B] shadow-2xs">
          <div className="px-3 py-1.5 bg-slate-100 dark:bg-[#121722] border-b border-slate-200 dark:border-[#293446] flex items-center justify-between">
            <span className="text-[11px] font-black text-slate-800 dark:text-[#E8EDF5] uppercase tracking-wide">
              Table 1: Operational Shifts & Leaves Breakdown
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

        {/* ==========================================================================
            TABLE 2: INFOPIP SHIFTS (Only Active Shifts with Real Data)
            ========================================================================== */}
        <div className="border border-slate-200 dark:border-[#293446] rounded-xl overflow-hidden bg-white dark:bg-[#171E2B] shadow-2xs">
          <div className="px-3 py-1.5 bg-slate-100 dark:bg-[#121722] border-b border-slate-200 dark:border-[#293446] flex items-center justify-between">
            <span className="text-[11px] font-black text-slate-800 dark:text-[#E8EDF5] uppercase tracking-wide">
              Table 2: InfoPiP Shifts
            </span>
            <span className="text-[10px] font-bold text-slate-500 dark:text-[#9AA9BB]">
              Active Rows Only ({activeTable2Shifts.length} shifts)
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-center border-collapse">
              <thead>
                <tr className="bg-slate-100 dark:bg-[#121722] text-slate-700 dark:text-[#9AA9BB] border-b border-slate-200 dark:border-[#293446] h-[26px]">
                  <th className="px-3 py-1 text-left text-[11px] font-black uppercase sticky left-0 bg-slate-100 dark:bg-[#121722] z-20 min-w-[130px] shadow-xs">
                    InfoPiP Shifts
                  </th>
                  {dates.map((d) => (
                    <th
                      key={`t2-date-${d.date}`}
                      className="px-1.5 py-1 text-[10.5px] font-black min-w-[50px] font-mono"
                    >
                      {d.date}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 dark:divide-[#182033]/60">
                {activeTable2Shifts.map((shiftLabel) => (
                  <tr
                    key={`t2-shift-${shiftLabel}`}
                    className="hover:bg-slate-50/90 dark:hover:bg-slate-800/40 transition"
                  >
                    <td className="px-3 py-1 text-left font-mono font-bold sticky left-0 bg-white dark:bg-[#171E2B] z-10 text-slate-800 dark:text-slate-200 text-[10.5px]">
                      <span
                        className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold ${getStatusStyle(
                          shiftLabel.replace(':00:00', ':00'),
                          isDarkMode
                        )}`}
                      >
                        {shiftLabel}
                      </span>
                    </td>
                    {table2Data.map((d) => {
                      const count = d.counts[shiftLabel] || 0;
                      return (
                        <td
                          key={`t2-val-${shiftLabel}-${d.date}`}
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

                {/* Scheduled Agents Total Row for InfoPiP (Always rendered) */}
                <tr className="bg-cyan-50/80 dark:bg-[#0c182a] font-black border-t-2 border-cyan-300 dark:border-cyan-800/60">
                  <td className="px-3 py-1.5 text-left text-cyan-950 dark:text-cyan-200 sticky left-0 bg-cyan-50 dark:bg-[#0c182a] z-10 text-[11px] font-black uppercase tracking-tight">
                    Scheduled Agents
                  </td>
                  {table2Data.map((d) => (
                    <td
                      key={`t2-total-${d.date}`}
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
