import React, { useState, useMemo } from 'react';
import { Agent, DateColumn } from '../types/roster';
import { getStatusStyle, formatThreeNames, findTodayDateString } from '../utils/rosterUtils';
import { UserCheck, ArrowUpDown, Copy, Check, User } from 'lucide-react';

interface RosterTableProps {
  dates: DateColumn[];
  agents: Agent[];
  selectedAgentIds: Set<string>;
  onSelectAgent: (agent: Agent) => void;
  onToggleAgentSwap: (sfId: string) => void;
  onClearFilters: () => void;
  isDarkMode?: boolean;
}

export const RosterTable: React.FC<RosterTableProps> = ({
  dates,
  agents,
  selectedAgentIds,
  onSelectAgent,
  onToggleAgentSwap,
  onClearFilters,
  isDarkMode = false,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const todayStr = useMemo(() => findTodayDateString(dates), [dates]);

  const handleCopySfId = (sfId: string) => {
    navigator.clipboard.writeText(sfId);
    setCopiedId(sfId);
    setTimeout(() => setCopiedId(null), 1500);
  };

  if (agents.length === 0) {
    return (
      <div className="flex-1 bg-white/90 dark:bg-[#171E2B]/90 backdrop-blur-md rounded-xl border border-slate-200 dark:border-[#293446] shadow-xs flex flex-col items-center justify-center p-8 text-center transition-colors">
        <div className="w-12 h-12 rounded-full bg-indigo-50 dark:bg-sky-950/70 border border-indigo-100 dark:border-sky-800 flex items-center justify-center text-indigo-600 dark:text-sky-400 mb-3">
          <UserCheck className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-slate-900 dark:text-[#E8EDF5] mb-1">No agents found</h3>
        <p className="text-xs text-slate-500 dark:text-[#9AA9BB] max-w-sm mb-4">
          No agent records match the current search query or off-days filter.
        </p>
        <button
          onClick={onClearFilters}
          className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 dark:bg-sky-500 dark:hover:bg-sky-600 text-white text-xs font-bold rounded-lg transition shadow-xs cursor-pointer active:scale-95"
        >
          Reset All Filters
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-white dark:bg-[#171E2B] rounded-xl border border-slate-200 dark:border-[#293446] shadow-xs overflow-hidden flex flex-col transition-colors duration-200">
      <div className="flex-1 overflow-auto">
        <table className="w-full text-left text-xs">
          <thead>
            {/* Header Row 1: Week Structure & Day Names (Sunday to Saturday) */}
            <tr className="sticky top-0 z-20 h-[22px]">
              <th className="th-corner-sfid px-2 py-0 text-slate-500 dark:text-slate-400 font-black uppercase text-[9px] tracking-wider select-none leading-[22px]">
                FFT
              </th>
              <th className="th-corner-name px-2.5 py-0 text-slate-500 dark:text-slate-400 font-black uppercase text-[9px] tracking-wider select-none leading-[22px]">
                Operation Roster
              </th>
              <th className="th-corner-profile px-1 py-0 text-slate-500 dark:text-slate-400 font-black uppercase text-[9px] text-center tracking-wider select-none leading-[22px]">
                Profile
              </th>
              {dates.map((d, i) => {
                const isSunday = d.day.toLowerCase().includes('sun');
                const isSaturday = d.day.toLowerCase().includes('sat');

                return (
                  <React.Fragment key={`day-frag-${d.colIndex}-${d.date}`}>
                    <th
                      className={`w-[72px] min-w-[72px] max-w-[72px] text-center font-black px-1 py-0 text-[9.5px] uppercase select-none border-b border-slate-200/50 dark:border-[#212A3A] leading-[22px] ${
                        isSunday
                          ? 'bg-amber-100/80 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 font-black'
                          : 'bg-slate-100/50 dark:bg-[#1C2533] text-slate-600 dark:text-slate-300'
                      }`}
                      title={`${d.day} (Day ${i + 1})`}
                    >
                      {d.day.substring(0, 3)}
                    </th>
                    {isSaturday && (
                      <th className="w-3 min-w-[12px] bg-transparent border-none select-none"></th>
                    )}
                  </React.Fragment>
                );
              })}
            </tr>

            {/* Header Row 2: Date Numbers */}
            <tr className="sticky top-[22px] z-20 h-[24px]">
              <th className="th-sub-sfid px-2 py-0.5 text-slate-800 dark:text-[#E8EDF5] font-black text-[10px] select-none leading-[23px]">
                SF ID
              </th>
              <th className="th-sub-name px-2.5 py-0.5 text-slate-800 dark:text-[#E8EDF5] font-black text-[10px] select-none leading-[23px]">
                Full Name
              </th>
              <th className="th-sub-profile px-1 py-0.5 text-slate-800 dark:text-[#E8EDF5] font-black text-[9.5px] text-center select-none leading-[23px]">
                View
              </th>
              {dates.map((d) => {
                const isSunday = d.day.toLowerCase().includes('sun');
                const isSaturday = d.day.toLowerCase().includes('sat');

                return (
                  <React.Fragment key={`date-frag-${d.colIndex}-${d.date}`}>
                    <th
                      className={`w-[72px] min-w-[72px] max-w-[72px] text-center font-black px-1 py-0.5 border-b-2 border-slate-200/60 dark:border-[#212A3A] text-[10px] select-none leading-[23px] font-mono ${
                        isSunday
                          ? 'bg-amber-100/90 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border-b-amber-400'
                          : 'bg-slate-50 dark:bg-[#1C2533] text-slate-900 dark:text-white'
                      }`}
                    >
                      <span>{d.date}</span>
                    </th>
                    {isSaturday && (
                      <th className="w-3 min-w-[12px] bg-transparent border-none select-none"></th>
                    )}
                  </React.Fragment>
                );
              })}
            </tr>


          </thead>

          <tbody className="divide-y-0">
            {agents.map((agent, rowIdx) => {
              const isSelectedForSwap = selectedAgentIds.has(agent.sfId);
              const isCopied = copiedId === agent.sfId;
              const isFirstRow = rowIdx === 0;
              const displayName = formatThreeNames(agent.name);

              return (
                <tr
                  key={agent.sfId}
                  className={`h-[38px] align-middle group transition ${
                    isSelectedForSwap
                      ? 'bg-indigo-50/50 dark:bg-indigo-950/40 hover:bg-indigo-50/70 dark:hover:bg-indigo-950/60'
                      : rowIdx % 2 === 1
                      ? 'bg-slate-50/40 dark:bg-[#1A2231]/40 hover:bg-slate-100/60 dark:hover:bg-[#202B3D]/70'
                      : 'bg-white dark:bg-[#171E2B] hover:bg-slate-100/60 dark:hover:bg-[#202B3D]/70'
                  }`}
                >
                  {/* Sticky Column 1: SF ID (Compact 104px, full 8 digits) */}
                  <td
                    className={`sticky-sfid px-1.5 py-1 ${
                      isSelectedForSwap
                        ? 'bg-indigo-50/90 dark:bg-indigo-950/90'
                        : 'group-hover:bg-slate-100/80 dark:group-hover:bg-[#202B3D]/80'
                    } ${isFirstRow ? 'pt-1.5' : ''}`}
                  >
                    <div className="flex items-center justify-between gap-1 w-full">
                      <span className="font-mono font-medium tracking-tight text-[11px] text-slate-800 dark:text-[#E8EDF5] select-all">
                        {agent.sfId}
                      </span>

                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCopySfId(agent.sfId);
                          }}
                          className={`p-1 rounded transition cursor-pointer ${
                            isCopied
                              ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/80'
                              : 'text-slate-400 hover:text-indigo-600 dark:hover:text-sky-400 hover:bg-slate-100 dark:hover:bg-[#232E40]'
                          }`}
                          title={isCopied ? 'Copied SF ID!' : `Copy SF ID ${agent.sfId}`}
                        >
                          {isCopied ? (
                            <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                          ) : (
                            <Copy className="w-3 h-3 opacity-70 group-hover:opacity-100" />
                          )}
                        </button>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleAgentSwap(agent.sfId);
                          }}
                          className={`p-1 rounded transition cursor-pointer ${
                            isSelectedForSwap
                              ? 'text-indigo-600 dark:text-sky-400 hover:text-indigo-800'
                              : 'opacity-0 group-hover:opacity-100 text-slate-400 hover:text-indigo-600 dark:hover:text-sky-400'
                          }`}
                          title={isSelectedForSwap ? 'Remove from swap compare' : 'Add to swap compare'}
                        >
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </td>

                  {/* Sticky Column 2: Full Name (First 3 names formatted cleanly) */}
                  <td
                    className={`sticky-name px-2 py-1 font-bold text-slate-900 dark:text-[#E8EDF5] ${
                      isSelectedForSwap
                        ? 'bg-indigo-50/90 dark:bg-indigo-950/90 text-indigo-900 dark:text-indigo-200 font-black'
                        : 'group-hover:bg-slate-100/80 dark:group-hover:bg-[#202B3D]/80'
                    } ${isFirstRow ? 'pt-1.5' : ''}`}
                    title={agent.name}
                  >
                    <div className="flex items-center justify-between gap-1 w-full overflow-hidden">
                      <span className="truncate text-[11px] leading-snug">
                        {displayName}
                      </span>
                      {isSelectedForSwap && (
                        <span className="text-[8px] px-1 py-0 bg-indigo-200/90 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-200 rounded font-bold shrink-0">
                          Swap
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Sticky Column 3: Profile Button */}
                  <td
                    className={`sticky-profile px-1 py-1 text-center ${
                      isSelectedForSwap
                        ? 'bg-indigo-50/90 dark:bg-indigo-950/90'
                        : 'group-hover:bg-slate-100/80 dark:group-hover:bg-[#202B3D]/80'
                    } ${isFirstRow ? 'pt-1.5' : ''}`}
                  >
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectAgent(agent);
                      }}
                      className="inline-flex items-center justify-center gap-1 w-full py-0.5 px-1 rounded text-[9.5px] font-bold bg-slate-100 hover:bg-slate-200 dark:bg-[#1F2B3E] dark:hover:bg-[#283850] text-slate-800 dark:text-[#E8EDF5] border border-slate-300 dark:border-[#293446] transition shadow-2xs cursor-pointer active:scale-95"
                      title={`View monthly calendar for ${agent.name}`}
                    >
                      <User className="w-2.5 h-2.5 shrink-0 text-indigo-600 dark:text-sky-400" />
                      <span>Profile</span>
                    </button>
                  </td>

                  {/* Shift Cells: Airy, Centered Glass Containers with Larger Font and Weekly Creative Space */}
                  {agent.schedule.map((s, idx) => {
                    const isSaturday = s.day.toLowerCase().includes('sat');

                    return (
                      <React.Fragment key={`cell-frag-${agent.sfId}-${s.date}-${idx}`}>
                        <td
                          className={`w-[72px] min-w-[72px] max-w-[72px] p-1 text-center align-middle select-none border-b border-slate-100 dark:border-[#212A3A] ${
                            isFirstRow ? 'pt-1.5' : ''
                          }`}
                        >
                          <div
                            className={`w-full h-[26px] my-auto flex items-center justify-center text-center px-0.5 rounded-[6px] text-[12px] font-mono font-semibold leading-none transition-all duration-150 select-none tracking-tight ${getStatusStyle(
                              s.status,
                              isDarkMode
                            )}`}
                          >
                            {s.status}
                          </div>
                        </td>
                        {isSaturday && (
                          <td className="w-3 min-w-[12px] bg-transparent border-none select-none"></td>
                        )}
                      </React.Fragment>
                    );
                  })}

                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

