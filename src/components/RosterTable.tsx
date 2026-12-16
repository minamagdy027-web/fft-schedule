import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { Agent, DateColumn } from '../types/roster';
import { getStatusStyle, formatFirstAndLastName } from '../utils/rosterUtils';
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

const ROW_HEIGHT = 32;
const OVERSCAN = 14;

interface AgentRowProps {
  agent: Agent;
  rowIdx: number;
  isSelectedForSwap: boolean;
  isCopied: boolean;
  onCopySfId: (sfId: string) => void;
  onToggleAgentSwap: (sfId: string) => void;
  onSelectAgent: (agent: Agent) => void;
  isDarkMode: boolean;
}

/**
 * Calm, Unified Memoized Agent Row:
 * - Clean 32px row height, 62px day cells, 22px Mint Leaf tiles.
 * - Whisper-quiet OFF state lets working shifts & leaves read effortlessly.
 * - Consistent hairline borders and zero visual noise across every cell.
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
}) => {
  const displayName = formatFirstAndLastName(agent.name);
  const isFirstRow = rowIdx === 0;

  return (
    <tr
      className={`roster-row h-[32px] max-h-[32px] align-middle group ${
        isSelectedForSwap
          ? 'bg-[#F0F9FF] dark:bg-[#0C253D]/45'
          : 'bg-white dark:bg-[#0F1624]'
      }`}
    >
      {/* Sticky Column 1: SF ID (92px) */}
      <td
        className={`sticky-sfid px-1.5 py-[4px] ${
          isSelectedForSwap ? 'bg-[#F0F9FF] dark:bg-[#0C253D]' : ''
        } ${isFirstRow ? 'pt-[5px]' : ''}`}
      >
        <div className="flex items-center justify-between gap-0.5 w-full h-[22px]">
          <span className="font-mono font-semibold tracking-tight text-[10.5px] text-[#475569] dark:text-[#CBD5E1] select-all">
            {agent.sfId}
          </span>

          <div className="flex items-center gap-0.5 shrink-0">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onCopySfId(agent.sfId);
              }}
              className={`w-[18px] h-[18px] flex items-center justify-center rounded-tl-[5px] rounded-br-[5px] rounded-tr-[2px] rounded-bl-[2px] transition-colors cursor-pointer ${
                isCopied
                  ? 'text-[#0284C7] dark:text-[#38BDF8] bg-[#F0F9FF] dark:bg-[#0C253D]'
                  : 'text-[#94A3B8] hover:text-[#0284C7] dark:hover:text-[#38BDF8] hover:bg-[#F8FAFC] dark:hover:bg-[#141D2E]'
              }`}
              title={isCopied ? 'Copied SF ID!' : `Copy SF ID ${agent.sfId}`}
            >
              {isCopied ? (
                <Check className="w-2.5 h-2.5 text-[#0284C7] dark:text-[#38BDF8]" />
              ) : (
                <Copy className="w-2.5 h-2.5 opacity-50 group-hover:opacity-100" />
              )}
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleAgentSwap(agent.sfId);
              }}
              className={`w-[18px] h-[18px] flex items-center justify-center rounded-tl-[5px] rounded-br-[5px] rounded-tr-[2px] rounded-bl-[2px] transition-colors cursor-pointer ${
                isSelectedForSwap
                  ? 'text-[#0284C7] dark:text-[#7DD3FC] bg-[#E0F2FE] dark:bg-[#0C253D]'
                  : 'opacity-0 group-hover:opacity-100 text-[#94A3B8] hover:text-[#0284C7] dark:hover:text-[#38BDF8] hover:bg-[#F8FAFC] dark:hover:bg-[#141D2E]'
              }`}
              title={isSelectedForSwap ? 'Remove from swap compare' : 'Add to swap compare'}
            >
              <ArrowUpDown className="w-2.5 h-2.5" />
            </button>
          </div>
        </div>
      </td>

      {/* Sticky Column 2: Full Name — First + Last Name only (148px) */}
      <td
        className={`sticky-name px-2 py-[4px] text-[#0F172A] dark:text-[#F1F5F9] ${
          isSelectedForSwap
            ? 'bg-[#F0F9FF] dark:bg-[#0C253D] text-[#0369A1] dark:text-[#BAE6FD]'
            : ''
        } ${isFirstRow ? 'pt-[5px]' : ''}`}
        title={agent.name}
      >
        <div className="flex items-center justify-between gap-1 w-full h-[22px] overflow-hidden">
          <span className="truncate text-[11.5px] font-semibold text-[#0F172A] dark:text-[#F1F5F9] group-hover:text-[#0284C7] dark:group-hover:text-[#7DD3FC] leading-tight transition-colors">
            {displayName}
          </span>
          {isSelectedForSwap && (
            <span className="text-[8.5px] px-1 py-0.5 bg-[#0284C7] dark:bg-[#0369A1] text-white rounded-tl-[5px] rounded-br-[5px] rounded-tr-[2px] rounded-bl-[2px] font-semibold shrink-0 leading-none">
              Swap
            </span>
          )}
        </div>
      </td>

      {/* Sticky Column 3: Quiet Profile Trigger (56px, Mint Leaf contour) */}
      <td
        className={`sticky-profile px-1 py-[4px] text-center ${
          isSelectedForSwap ? 'bg-[#F0F9FF] dark:bg-[#0C253D]' : ''
        } ${isFirstRow ? 'pt-[5px]' : ''}`}
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            onSelectAgent(agent);
          }}
          className="inline-flex items-center justify-center gap-1 w-full h-[22px] px-1 rounded-tl-[7px] rounded-br-[7px] rounded-tr-[2px] rounded-bl-[2px] text-[9.5px] font-medium bg-[#F8FAFC] hover:bg-[#F0F9FF] dark:bg-[#141D2E] dark:hover:bg-[#0C253D] text-[#64748B] hover:text-[#0284C7] dark:text-[#94A3B8] dark:hover:text-[#7DD3FC] border border-[#E2E8F0] hover:border-[#BAE6FD] dark:border-[#1E293B] dark:hover:border-[#0284C7]/50 transition-colors cursor-pointer active:scale-[0.97]"
          title={`View monthly calendar for ${agent.name}`}
        >
          <User className="w-2.5 h-2.5 shrink-0 text-[#0284C7] dark:text-[#38BDF8]" />
          <span>View</span>
        </button>
      </td>

      {/* Shift, OFF & Leave Cells */}
      {agent.schedule.map((s, idx) => {
        const isSaturday = s.day.toLowerCase().includes('sat');

        return (
          <React.Fragment key={`cell-frag-${agent.sfId}-${s.date}-${idx}`}>
            <td
              className={`w-[62px] min-w-[62px] max-w-[62px] px-[4px] py-[4px] text-center align-middle select-none border-b border-[#F1F5F9] dark:border-[#162030] border-r-0 ${
                isFirstRow ? 'pt-[5px]' : ''
              }`}
            >
              <div
                className={`w-full h-[22px] flex items-center justify-center text-center px-0.5 font-mono text-[10.5px] tracking-normal leading-none select-none transition-colors duration-150 ${getStatusStyle(
                  s.status,
                  isDarkMode
                )}`}
              >
                {s.status}
              </div>
            </td>
            {isSaturday && (
              <td className="w-1.5 min-w-[6px] max-w-[6px] bg-white dark:bg-[#0F1624] border-b border-[#F1F5F9] dark:border-[#162030] border-r-0 select-none p-0"></td>
            )}
          </React.Fragment>
        );
      })}
    </tr>
  );
});

AgentRow.displayName = 'AgentRow';

export const RosterTable: React.FC<RosterTableProps> = React.memo(({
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
  const rafRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const [windowRange, setWindowRange] = useState<{ start: number; end: number }>({
    start: 0,
    end: 36,
  });

  const recomputeWindow = useCallback(
    (scrollTopVal: number, clientHeightVal: number) => {
      const start = Math.max(0, Math.floor(scrollTopVal / ROW_HEIGHT) - OVERSCAN);
      const end = Math.min(
        agents.length,
        Math.ceil((scrollTopVal + clientHeightVal) / ROW_HEIGHT) + OVERSCAN
      );
      setWindowRange((prev) =>
        prev.start === start && prev.end === end ? prev : { start, end }
      );
    },
    [agents.length]
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const update = () => {
      const clientH = container.clientHeight || 650;
      const maxScrollTop = Math.max(0, agents.length * ROW_HEIGHT - clientH + 48);
      if (container.scrollTop > maxScrollTop) {
        container.scrollTop = maxScrollTop;
      }
      recomputeWindow(container.scrollTop, clientH);
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(container);
    return () => {
      ro.disconnect();
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [recomputeWindow, agents.length]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleScroll = useCallback(() => {
    if (rafRef.current !== null) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const container = containerRef.current;
      if (!container) return;
      recomputeWindow(container.scrollTop, container.clientHeight || 650);
    });
  }, [recomputeWindow]);

  const handleCopySfId = useCallback((sfId: string) => {
    navigator.clipboard.writeText(sfId);
    setCopiedId(sfId);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => setCopiedId(null), 1500);
  }, []);

  const saturdayCount = useMemo(
    () => dates.filter((d) => d.day.toLowerCase().includes('sat')).length,
    [dates]
  );
  const totalColumnCount = 3 + dates.length + saturdayCount;

  const endIndex = Math.min(windowRange.end, agents.length);
  const startIndex = Math.min(windowRange.start, Math.max(0, endIndex - 1));
  const topSpacerHeight = startIndex * ROW_HEIGHT;
  const bottomSpacerHeight = Math.max(0, (agents.length - endIndex) * ROW_HEIGHT);
  const visibleAgents = useMemo(
    () => agents.slice(startIndex, endIndex),
    [agents, startIndex, endIndex]
  );

  if (agents.length === 0) {
    return (
      <div className="flex-1 bg-white dark:bg-[#0F1624] rounded-tl-[12px] rounded-br-[12px] rounded-tr-[4px] rounded-bl-[4px] border border-[#E2E8F0] dark:border-[#1E293B] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-9 h-9 rounded-tl-[10px] rounded-br-[10px] rounded-tr-[3px] rounded-bl-[3px] bg-[#F0F9FF] dark:bg-[#0C253D] border border-[#BAE6FD] dark:border-[#0284C7]/50 flex items-center justify-center text-[#0284C7] dark:text-[#38BDF8] mb-2.5">
          <UserCheck className="w-4 h-4" />
        </div>
        <h3 className="font-display text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] mb-1">
          No agents found
        </h3>
        <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8] max-w-sm mb-3">
          No agent records match the current search query or off-days filter.
        </p>
        <button
          onClick={onClearFilters}
          className="px-3.5 py-1.5 bg-[#0284C7] hover:bg-[#0369A1] text-white text-[11px] font-semibold rounded-tl-[7px] rounded-br-[7px] rounded-tr-[2px] rounded-bl-[2px] transition-colors cursor-pointer active:scale-[0.98]"
        >
          Reset All Filters
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-white dark:bg-[#0F1624] rounded-tl-[14px] rounded-br-[14px] rounded-tr-[4px] rounded-bl-[4px] border border-[#E2E8F0] dark:border-[#1E293B] overflow-hidden flex flex-col">
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-auto overscroll-contain"
        style={{ willChange: 'scroll-position' }}
      >
        <table className="w-max min-w-full text-left text-[11px] table-fixed">
          <thead>
            {/* Header Row 1: Day Names (Height: 22px, Top: 0) */}
            <tr className="sticky top-0 z-20 h-[22px]">
              <th className="th-corner-sfid px-1.5 py-0 text-[#64748B] dark:text-[#94A3B8] font-semibold text-[9.5px] tracking-wide select-none leading-[22px]">
                FFT
              </th>
              <th className="th-corner-name px-2 py-0 text-[#64748B] dark:text-[#94A3B8] font-semibold text-[9.5px] tracking-wide select-none leading-[22px]">
                Operation Roster
              </th>
              <th className="th-corner-profile px-1 py-0 text-[#64748B] dark:text-[#94A3B8] font-semibold text-[9.5px] text-center tracking-wide select-none leading-[22px]">
                Profile
              </th>
              {dates.map((d, i) => {
                const isSunday = d.day.toLowerCase().includes('sun');
                const isSaturday = d.day.toLowerCase().includes('sat');

                return (
                  <React.Fragment key={`day-frag-${d.colIndex}-${d.date}`}>
                    <th
                      className={`w-[62px] min-w-[62px] max-w-[62px] text-center font-semibold px-0.5 py-0 text-[9.5px] tracking-wide select-none border-b border-[#E2E8F0] dark:border-[#1E293B] border-r-0 leading-[22px] ${
                        isSunday
                          ? 'bg-[#F0F7FF] dark:bg-[#102036] text-[#0284C7] dark:text-[#7DD3FC]'
                          : 'bg-[#F8FAFC] dark:bg-[#0B111D] text-[#64748B] dark:text-[#94A3B8]'
                      }`}
                      title={`${d.day} (Day ${i + 1})`}
                    >
                      {d.day.substring(0, 3).toUpperCase()}
                    </th>
                    {isSaturday && (
                      <th
                        className="w-1.5 min-w-[6px] max-w-[6px] bg-[#F8FAFC] dark:bg-[#0B111D] border-b border-[#E2E8F0] dark:border-[#1E293B] border-r-0 select-none p-0"
                        title="Week separation"
                      ></th>
                    )}
                  </React.Fragment>
                );
              })}
            </tr>

            {/* Header Row 2: Date Numbers (Height: 22px, Top: 22px) */}
            <tr className="sticky top-[22px] z-20 h-[22px]">
              <th className="th-sub-sfid px-1.5 py-0 text-[#0F172A] dark:text-[#F8FAFC] font-bold text-[10px] select-none leading-[22px]">
                SF ID
              </th>
              <th className="th-sub-name px-2 py-0 text-[#0F172A] dark:text-[#F8FAFC] font-bold text-[10px] select-none leading-[22px]">
                Full Name
              </th>
              <th className="th-sub-profile px-1 py-0 text-[#0F172A] dark:text-[#F8FAFC] font-bold text-[10px] text-center select-none leading-[22px]">
                View
              </th>
              {dates.map((d) => {
                const isSunday = d.day.toLowerCase().includes('sun');
                const isSaturday = d.day.toLowerCase().includes('sat');

                return (
                  <React.Fragment key={`date-frag-${d.colIndex}-${d.date}`}>
                    <th
                      className={`w-[62px] min-w-[62px] max-w-[62px] text-center font-mono font-bold px-0.5 py-0 border-b border-[#E2E8F0] dark:border-[#1E293B] border-r-0 text-[10px] select-none leading-[22px] ${
                        isSunday
                          ? 'bg-[#F0F7FF] dark:bg-[#102036] text-[#0284C7] dark:text-[#7DD3FC]'
                          : 'bg-white dark:bg-[#0F1624] text-[#0F172A] dark:text-[#F8FAFC]'
                      }`}
                    >
                      <span>{d.date}</span>
                    </th>
                    {isSaturday && (
                      <th className="w-1.5 min-w-[6px] max-w-[6px] bg-white dark:bg-[#0F1624] border-b border-[#E2E8F0] dark:border-[#1E293B] border-r-0 select-none p-0"></th>
                    )}
                  </React.Fragment>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y-0">
            {topSpacerHeight > 0 && (
              <tr style={{ height: `${topSpacerHeight}px` }} aria-hidden="true">
                <td colSpan={totalColumnCount} className="p-0 m-0 border-none bg-transparent pointer-events-none" />
              </tr>
            )}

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
                />
              );
            })}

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
});

RosterTable.displayName = 'RosterTable';
