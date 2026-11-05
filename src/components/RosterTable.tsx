import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { Agent, DateColumn } from '../types/roster';
import { getStatusStyle, formatThreeNames } from '../utils/rosterUtils';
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

const ROW_HEIGHT = 38;
const OVERSCAN = 8;

interface AgentRowProps {
  agent: Agent;
  rowIdx: number;
  isSelectedForSwap: boolean;
  isCopied: boolean;
  onCopySfId: (sfId: string) => void;
  onToggleAgentSwap: (sfId: string) => void;
  onSelectAgent: (agent: Agent) => void;
  isDarkMode: boolean;
  dates: DateColumn[];
}

/**
 * Memoized Agent Row:
 * Ensures only rows with changed props re-render, eliminating scroll overhead.
 * All cell contents are strictly symmetrical (26px height containers inside 38px rows).
 */
const AgentRow = React.memo<AgentRowProps>(({
  agent,
  rowIdx,
  isSelectedForSwap,
  isCopied,
  onCopySfId,
  onToggleAgentSwap,
  onSelectAgent,
  isDarkMode,
  dates,
}) => {
  const displayName = formatThreeNames(agent.name);
  const isFirstRow = rowIdx === 0;

  return (
    <tr
      className={`h-[38px] max-h-[38px] align-middle group ${
        isSelectedForSwap
          ? 'bg-indigo-50/50 dark:bg-indigo-950/40 hover:bg-indigo-50/70 dark:hover:bg-indigo-950/60'
          : rowIdx % 2 === 1
          ? 'bg-slate-50/40 dark:bg-[#1A2231]/40 hover:bg-slate-100/60 dark:hover:bg-[#202B3D]/70'
          : 'bg-white dark:bg-[#171E2B] hover:bg-slate-100/60 dark:hover:bg-[#202B3D]/70'
      }`}
    >
      {/* Sticky Column 1: SF ID (Symmetrical 104px, 26px container) */}
      <td
        className={`sticky-sfid px-1.5 py-1 ${
          isSelectedForSwap
            ? 'bg-indigo-50/90 dark:bg-indigo-950/90'
            : 'group-hover:bg-slate-100/80 dark:group-hover:bg-[#202B3D]/80'
        } ${isFirstRow ? 'pt-1.5' : ''}`}
      >
        <div className="flex items-center justify-between gap-1 w-full h-[26px]">
          <span className="font-bold tracking-tight text-[11.5px] text-slate-900 dark:text-[#E8EDF5] select-all">
            {agent.sfId}
          </span>

          <div className="flex items-center gap-0.5 shrink-0">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onCopySfId(agent.sfId);
              }}
              className={`w-[22px] h-[22px] flex items-center justify-center rounded-[5px] transition cursor-pointer ${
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
              className={`w-[22px] h-[22px] flex items-center justify-center rounded-[5px] transition cursor-pointer ${
                isSelectedForSwap
                  ? 'text-indigo-600 dark:text-sky-400 hover:text-indigo-800'
                  : 'opacity-0 group-hover:opacity-100 text-slate-400 hover:text-indigo-600 dark:hover:text-sky-400 hover:bg-slate-100 dark:hover:bg-[#232E40]'
              }`}
              title={isSelectedForSwap ? 'Remove from swap compare' : 'Add to swap compare'}
            >
              <ArrowUpDown className="w-3 h-3" />
            </button>
          </div>
        </div>
      </td>

      {/* Sticky Column 2: Full Name (Symmetrical 196px, 26px container) */}
      <td
        className={`sticky-name px-2 py-1 font-bold text-slate-900 dark:text-[#E8EDF5] ${
          isSelectedForSwap
            ? 'bg-indigo-50/90 dark:bg-indigo-950/90 text-indigo-900 dark:text-indigo-200 font-black'
            : 'group-hover:bg-slate-100/80 dark:group-hover:bg-[#202B3D]/80'
        } ${isFirstRow ? 'pt-1.5' : ''}`}
        title={agent.name}
      >
        <div className="flex items-center justify-between gap-1 w-full h-[26px] overflow-hidden">
          <span className="truncate text-[11.5px] font-bold text-slate-900 dark:text-[#E8EDF5] leading-tight">
            {displayName}
          </span>
          {isSelectedForSwap && (
            <span className="text-[8px] px-1 py-0.5 bg-indigo-200/90 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-200 rounded font-black shrink-0">
              Swap
            </span>
          )}
        </div>
      </td>

      {/* Sticky Column 3: Profile Button (Symmetrical 66px, exactly 26px height matching shift badges) */}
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
          className="inline-flex items-center justify-center gap-1 w-full h-[26px] px-1 rounded-[6px] text-[9.5px] font-bold bg-slate-100 hover:bg-slate-200 dark:bg-[#1F2B3E] dark:hover:bg-[#283850] text-slate-800 dark:text-[#E8EDF5] border border-slate-300 dark:border-[#293446] shadow-2xs cursor-pointer active:scale-95"
          title={`View monthly calendar for ${agent.name}`}
        >
          <User className="w-2.5 h-2.5 shrink-0 text-indigo-600 dark:text-sky-400" />
          <span>Profile</span>
        </button>
      </td>

      {/* Shift Cells: Symmetrical 72px width, 26px height, 6px radius, no vertical grid lines */}
      {agent.schedule.map((s, idx) => {
        const isSaturday = s.day.toLowerCase().includes('sat');

        return (
          <React.Fragment key={`cell-frag-${agent.sfId}-${s.date}-${idx}`}>
            <td
              className={`w-[72px] min-w-[72px] max-w-[72px] p-1 text-center align-middle select-none border-b border-slate-100 dark:border-[#212A3A] border-r-0 ${
                isFirstRow ? 'pt-1.5' : ''
              }`}
            >
              <div
                className={`w-full h-[26px] flex items-center justify-center text-center px-0.5 rounded-[6px] text-[12px] font-bold leading-none select-none tracking-tight transition-all duration-150 hover:brightness-110 hover:scale-[1.02] cursor-pointer ${getStatusStyle(
                  s.status,
                  isDarkMode
                )}`}
              >
                {s.status}
              </div>
            </td>
            {isSaturday && (
              <td className="w-3 min-w-[12px] max-w-[12px] bg-transparent border-b border-slate-100 dark:border-[#212A3A] border-r-0 select-none p-0"></td>
            )}
          </React.Fragment>
        );
      })}
    </tr>
  );
});

AgentRow.displayName = 'AgentRow';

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
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [containerHeight, setContainerHeight] = useState(650);

  // ResizeObserver for dynamic viewport height
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateHeight = () => {
      setContainerHeight(container.clientHeight || 650);
    };

    updateHeight();
    const ro = new ResizeObserver(updateHeight);
    ro.observe(container);
    return () => ro.disconnect();
  }, []);

  // Optimized smooth scroll handler
  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  }, []);

  const handleCopySfId = useCallback((sfId: string) => {
    navigator.clipboard.writeText(sfId);
    setCopiedId(sfId);
    setTimeout(() => setCopiedId(null), 1500);
  }, []);

  // Calculate Saturday count for colSpan calculation
  const saturdayCount = useMemo(
    () => dates.filter((d) => d.day.toLowerCase().includes('sat')).length,
    [dates]
  );
  const totalColumnCount = 3 + dates.length + saturdayCount;

  // Windowing calculation: only render rows within visible window + overscan
  const { startIndex, endIndex, topSpacerHeight, bottomSpacerHeight, visibleAgents } = useMemo(() => {
    const start = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN);
    const end = Math.min(agents.length, Math.ceil((scrollTop + containerHeight) / ROW_HEIGHT) + OVERSCAN);
    const topSpacer = start * ROW_HEIGHT;
    const bottomSpacer = Math.max(0, (agents.length - end) * ROW_HEIGHT);
    const slice = agents.slice(start, end);

    return {
      startIndex: start,
      endIndex: end,
      topSpacerHeight: topSpacer,
      bottomSpacerHeight: bottomSpacer,
      visibleAgents: slice,
    };
  }, [agents, scrollTop, containerHeight]);

  if (agents.length === 0) {
    return (
      <div className="flex-1 bg-white dark:bg-[#171E2B] rounded-xl border border-slate-200 dark:border-[#293446] shadow-xs flex flex-col items-center justify-center p-8 text-center transition-colors">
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
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-auto will-change-scroll"
      >
        <table className="w-max min-w-full text-left text-xs table-fixed">
          <thead>
            {/* Header Row 1: Week Structure & Day Names (Height: 26px, Top: 0) */}
            <tr className="sticky top-0 z-20 h-[26px]">
              <th className="th-corner-sfid px-2 py-0 text-slate-700 dark:text-slate-300 font-extrabold uppercase text-[9.5px] tracking-wider select-none leading-[26px]">
                FFT
              </th>
              <th className="th-corner-name px-2.5 py-0 text-slate-700 dark:text-slate-300 font-extrabold uppercase text-[9.5px] tracking-wider select-none leading-[26px]">
                OPERATION ROSTER
              </th>
              <th className="th-corner-profile px-1 py-0 text-slate-700 dark:text-slate-300 font-extrabold uppercase text-[9.5px] text-center tracking-wider select-none leading-[26px]">
                PROFILE
              </th>
              {dates.map((d, i) => {
                const isSunday = d.day.toLowerCase().includes('sun');
                const isSaturday = d.day.toLowerCase().includes('sat');

                return (
                  <React.Fragment key={`day-frag-${d.colIndex}-${d.date}`}>
                    <th
                      className={`w-[72px] min-w-[72px] max-w-[72px] text-center font-extrabold px-1 py-0 text-[10px] uppercase select-none border-b border-slate-300 dark:border-[#293446] border-r-0 leading-[26px] ${
                        isSunday
                          ? 'bg-[#FEF3C7] dark:bg-[#2A1E0E] text-amber-900 dark:text-amber-200'
                          : 'bg-[#F1F5F9] dark:bg-[#171E2B] text-slate-700 dark:text-slate-300'
                      }`}
                      title={`${d.day} (Day ${i + 1})`}
                    >
                      {d.day.substring(0, 3)}
                    </th>
                    {isSaturday && (
                      <th
                        className="w-3 min-w-[12px] max-w-[12px] bg-[#F1F5F9] dark:bg-[#171E2B] border-b border-slate-300 dark:border-[#293446] border-r-0 select-none p-0"
                        title="Week separation"
                      ></th>
                    )}
                  </React.Fragment>
                );
              })}
            </tr>

            {/* Header Row 2: Symmetrical Date Numbers (Height: 26px, Top: 26px) */}
            <tr className="sticky top-[26px] z-20 h-[26px]">
              <th className="th-sub-sfid px-2 py-0 text-slate-900 dark:text-[#E8EDF5] font-black text-[10px] select-none leading-[26px]">
                SF ID
              </th>
              <th className="th-sub-name px-2.5 py-0 text-slate-900 dark:text-[#E8EDF5] font-black text-[10px] select-none leading-[26px]">
                Full Name
              </th>
              <th className="th-sub-profile px-1 py-0 text-slate-900 dark:text-[#E8EDF5] font-black text-[9.5px] text-center select-none leading-[26px]">
                View
              </th>
              {dates.map((d) => {
                const isSunday = d.day.toLowerCase().includes('sun');
                const isSaturday = d.day.toLowerCase().includes('sat');

                return (
                  <React.Fragment key={`date-frag-${d.colIndex}-${d.date}`}>
                    <th
                      className={`w-[72px] min-w-[72px] max-w-[72px] text-center font-bold px-1 py-0 border-b-2 border-slate-400 dark:border-[#334155] border-r-0 text-[10.5px] select-none leading-[26px] ${
                        isSunday
                          ? 'bg-[#FDE68A] dark:bg-[#38260F] text-amber-950 dark:text-amber-100'
                          : 'bg-[#FFFFFF] dark:bg-[#171E2B] text-slate-900 dark:text-white'
                      }`}
                    >
                      <span>{d.date}</span>
                    </th>
                    {isSaturday && (
                      <th className="w-3 min-w-[12px] max-w-[12px] bg-[#FFFFFF] dark:bg-[#171E2B] border-b-2 border-slate-400 dark:border-[#334155] border-r-0 select-none p-0"></th>
                    )}
                  </React.Fragment>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y-0">
            {/* Top Spacer for Windowed Virtual Scrolling */}
            {topSpacerHeight > 0 && (
              <tr style={{ height: `${topSpacerHeight}px` }} aria-hidden="true">
                <td colSpan={totalColumnCount} className="p-0 m-0 border-none bg-transparent pointer-events-none" />
              </tr>
            )}

            {/* Windowed & Memoized Agent Rows */}
            {visibleAgents.map((agent, index) => {
              const actualRowIdx = startIndex + index;
              const isSelectedForSwap = selectedAgentIds.has(agent.sfId);
              const isCopied = copiedId === agent.sfId;

              return (
                <AgentRow
                  key={agent.sfId}
                  agent={agent}
                  rowIdx={actualRowIdx}
                  isSelectedForSwap={isSelectedForSwap}
                  isCopied={isCopied}
                  onCopySfId={handleCopySfId}
                  onToggleAgentSwap={onToggleAgentSwap}
                  onSelectAgent={onSelectAgent}
                  isDarkMode={isDarkMode}
                  dates={dates}
                />
              );
            })}

            {/* Bottom Spacer for Windowed Virtual Scrolling */}
            {bottomSpacerHeight > 0 && (
              <tr style={{ height: `${bottomSpacerHeight}px` }} aria-hidden="true">
                <td colSpan={totalColumnCount} className="p-0 m-0 border-none bg-transparent pointer-events-none" />
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
