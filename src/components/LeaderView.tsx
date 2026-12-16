import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Agent, DateColumn } from '../types/roster';
import { getShiftCategory, getStatusStyle, formatFirstAndLastName } from '../utils/rosterUtils';
import { Calendar, Copy, Check } from 'lucide-react';

interface LeaderViewProps {
  dates: DateColumn[];
  agents: Agent[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
  onSelectAgent: (agent: Agent) => void;
  isDarkMode?: boolean;
}

export const LeaderView: React.FC<LeaderViewProps> = React.memo(({
  dates,
  agents,
  selectedDate,
  onSelectDate,
  onSelectAgent,
  isDarkMode = false,
}) => {
  const [selectedShiftFilter, setSelectedShiftFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedSfId, setCopiedSfId] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const { shiftCounts, totalOnDuty, totalOff, totalLeave, agentDateMap } = useMemo(() => {
    const counts: { [shift: string]: number } = {};
    let duty = 0;
    let off = 0;
    let leave = 0;
    const list: { agent: Agent; status: string }[] = [];

    agents.forEach((ag) => {
      const match = ag.schedule.find((s) => s.date === selectedDate);
      const status = match ? match.status || 'OFF' : 'OFF';
      counts[status] = (counts[status] || 0) + 1;

      const cat = getShiftCategory(status);
      if (cat === 'shift') duty++;
      else if (cat === 'off') off++;
      else if (cat === 'leave') leave++;

      list.push({ agent: ag, status });
    });

    return {
      shiftCounts: counts,
      totalOnDuty: duty,
      totalOff: off,
      totalLeave: leave,
      agentDateMap: list,
    };
  }, [agents, selectedDate]);

  const filteredAgents = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return agentDateMap.filter(({ agent, status }) => {
      const matchesFilter = selectedShiftFilter === 'ALL' || status === selectedShiftFilter;
      if (!matchesFilter) return false;
      if (!q) return true;
      return (
        agent.name.toLowerCase().includes(q) ||
        agent.sfId.toLowerCase().includes(q)
      );
    });
  }, [agentDateMap, selectedShiftFilter, searchQuery]);

  const currentDateObj = useMemo(
    () => dates.find((d) => d.date === selectedDate),
    [dates, selectedDate]
  );

  return (
    <div className="flex-1 flex flex-col gap-2 overflow-hidden">
      {/* Top Controls: Unified Calm Date Selector, Duty Metrics & Shift Filter */}
      <div className="bg-white dark:bg-[#0F1624] rounded-tl-[12px] rounded-br-[12px] rounded-tr-[4px] rounded-bl-[4px] border border-[#E2E8F0] dark:border-[#1E293B] p-2.5 shrink-0 flex flex-wrap items-center justify-between gap-2.5">
        {/* Date Selector */}
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8] flex items-center gap-1">
            <Calendar className="w-3 h-3 text-[#0284C7] dark:text-[#38BDF8]" />
            <span>Date</span>
          </span>
          <select
            value={selectedDate}
            onChange={(e) => {
              onSelectDate(e.target.value);
              setSelectedShiftFilter('ALL');
            }}
            className="text-[11px] font-bold text-[#0F172A] dark:text-[#F8FAFC] border border-[#E2E8F0] dark:border-[#1E293B] rounded-tl-[7px] rounded-br-[7px] rounded-tr-[2px] rounded-bl-[2px] px-2 py-1 bg-[#F8FAFC] dark:bg-[#0B111D] outline-none focus:ring-2 focus:ring-[#0284C7]/15 focus:border-[#0284C7] cursor-pointer font-mono"
          >
            {dates.map((d) => (
              <option key={d.date} value={d.date} className="bg-white dark:bg-[#0F1624] text-[#0F172A] dark:text-[#F8FAFC]">
                {d.date} ({d.day})
              </option>
            ))}
          </select>
        </div>

        {/* Clean Typographic Duty Summary */}
        <div className="flex items-center gap-3 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
          <span className="flex items-center gap-1">
            <span className="font-medium">Working</span>
            <strong className="font-mono font-bold text-[#0284C7] dark:text-[#38BDF8]">{totalOnDuty}</strong>
          </span>
          <span aria-hidden="true" className="text-[#CBD5E1] dark:text-[#334155]">·</span>
          <span className="flex items-center gap-1">
            <span className="font-medium">Off</span>
            <strong className="font-mono font-bold text-[#334155] dark:text-[#CBD5E1]">{totalOff}</strong>
          </span>
          {totalLeave > 0 && (
            <>
              <span aria-hidden="true" className="text-[#CBD5E1] dark:text-[#334155]">·</span>
              <span className="flex items-center gap-1">
                <span className="font-medium">Leave</span>
                <strong className="font-mono font-bold text-[#6D28D9] dark:text-[#C4B5FD]">{totalLeave}</strong>
              </span>
            </>
          )}
        </div>

        {/* Shift Filter Mint Leaf Buttons */}
        <div className="flex flex-wrap items-center gap-1">
          <button
            onClick={() => setSelectedShiftFilter('ALL')}
            className={`px-2 py-0.5 text-[10.5px] rounded-tl-[6px] rounded-br-[6px] rounded-tr-[2px] rounded-bl-[2px] font-semibold border transition-colors duration-150 cursor-pointer whitespace-nowrap ${
              selectedShiftFilter === 'ALL'
                ? 'bg-[#F0F9FF] dark:bg-[#0C253D] text-[#0284C7] dark:text-[#7DD3FC] border-[#BAE6FD] dark:border-[#0284C7]/50'
                : 'bg-[#F8FAFC] dark:bg-[#141D2E] text-[#475569] dark:text-[#CBD5E1] border-[#E2E8F0] dark:border-[#1E293B] hover:bg-[#F0F9FF] dark:hover:bg-[#1A2538]'
            }`}
          >
            All <span className="font-mono opacity-80 ml-0.5">{agents.length}</span>
          </button>

          {Object.keys(shiftCounts)
            .sort()
            .map((stat) => (
              <button
                key={stat}
                onClick={() =>
                  setSelectedShiftFilter((prev) => (prev === stat ? 'ALL' : stat))
                }
                className={`px-2 py-0.5 text-[10.5px] rounded-tl-[6px] rounded-br-[6px] rounded-tr-[2px] rounded-bl-[2px] font-medium border transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                  selectedShiftFilter === stat
                    ? 'bg-[#F0F9FF] dark:bg-[#0C253D] text-[#0284C7] dark:text-[#7DD3FC] border-[#BAE6FD] dark:border-[#0284C7]/50 font-semibold'
                    : 'bg-[#F8FAFC] dark:bg-[#141D2E] text-[#475569] dark:text-[#CBD5E1] border-[#E2E8F0] dark:border-[#1E293B] hover:bg-[#F0F9FF] dark:hover:bg-[#1A2538]'
                }`}
              >
                <span className="font-mono font-semibold">{stat}</span>
                <span className="font-mono opacity-75 ml-1">{shiftCounts[stat]}</span>
              </button>
            ))}
        </div>
      </div>

      {/* Main Roster Details Table */}
      <div className="flex-1 bg-white dark:bg-[#0F1624] rounded-tl-[14px] rounded-br-[14px] rounded-tr-[4px] rounded-bl-[4px] border border-[#E2E8F0] dark:border-[#1E293B] overflow-hidden flex flex-col">
        {/* Table Header Bar */}
        <div className="px-3.5 py-2 border-b border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FAFC] dark:bg-[#0B111D] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[11px]">
            <span className="font-display font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              Roster for {selectedDate} ({currentDateObj?.day})
            </span>
            <span aria-hidden="true" className="text-[#CBD5E1] dark:text-[#334155]">·</span>
            <span className="text-[#64748B] dark:text-[#94A3B8]">
              {selectedShiftFilter === 'ALL'
                ? `Showing all ${filteredAgents.length} agents`
                : `Showing ${filteredAgents.length} agents in "${selectedShiftFilter}"`}
            </span>
          </div>
          <input
            type="text"
            placeholder="Quick filter..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="text-[11px] px-2.5 py-1 rounded-tl-[7px] rounded-br-[7px] rounded-tr-[2px] rounded-bl-[2px] border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#0F1624] text-[#0F172A] dark:text-[#F8FAFC] placeholder-[#94A3B8] outline-none focus:border-[#0284C7] dark:focus:border-[#38BDF8] w-40 transition-colors"
          />
        </div>

        {/* Table Body */}
        <div className="flex-1 overflow-auto overscroll-contain">
          <table className="w-full text-left text-[11px] border-collapse">
            <thead className="bg-[#F8FAFC] dark:bg-[#0B111D] sticky top-0 border-b border-[#E2E8F0] dark:border-[#1E293B] text-[#64748B] dark:text-[#94A3B8] font-semibold text-[10px] z-10">
              <tr>
                <th className="px-3 py-2 w-32">SF ID</th>
                <th className="px-3 py-2">Full Name</th>
                <th className="px-3 py-2 w-40 text-center">Shift / Leave Status</th>
                <th className="px-3 py-2 w-24 text-right">Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9] dark:divide-[#162030]">
              {filteredAgents.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-6 text-center text-[#64748B] dark:text-[#94A3B8] text-[11px]">
                    No agents found matching &ldquo;{selectedShiftFilter}&rdquo; or query
                  </td>
                </tr>
              ) : (
                filteredAgents.map(({ agent, status }) => (
                  <tr
                    key={agent.sfId}
                    onClick={() => onSelectAgent(agent)}
                    className="bg-white dark:bg-[#0F1624] hover:bg-[#F8FAFC] dark:hover:bg-[#141D2E] cursor-pointer group transition-colors"
                  >
                    <td className="px-3 py-1.5 font-mono font-semibold text-[#475569] dark:text-[#CBD5E1] text-[10.5px]">
                      <div className="flex items-center gap-1">
                        <span>{agent.sfId}</span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigator.clipboard.writeText(agent.sfId);
                            setCopiedSfId(agent.sfId);
                            if (copyTimerRef.current !== null) {
                              window.clearTimeout(copyTimerRef.current);
                            }
                            copyTimerRef.current = window.setTimeout(() => setCopiedSfId(null), 1500);
                          }}
                          className={`p-0.5 rounded-tl-[5px] rounded-br-[5px] rounded-tr-[2px] rounded-bl-[2px] transition-colors cursor-pointer ${
                            copiedSfId === agent.sfId
                              ? 'text-[#0284C7] dark:text-[#38BDF8] bg-[#F0F9FF] dark:bg-[#0C253D]'
                              : 'text-[#94A3B8] hover:text-[#0284C7] dark:hover:text-[#38BDF8] hover:bg-[#F0F9FF] dark:hover:bg-[#1A2538]'
                          }`}
                          title={copiedSfId === agent.sfId ? 'Copied SF ID!' : 'Copy SF ID'}
                        >
                          {copiedSfId === agent.sfId ? (
                            <Check className="w-2.5 h-2.5 text-[#0284C7] dark:text-[#38BDF8]" />
                          ) : (
                            <Copy className="w-2.5 h-2.5" />
                          )}
                        </button>
                      </div>
                    </td>
                    <td
                      className="px-3 py-1.5 font-semibold text-[#0F172A] dark:text-[#F1F5F9] group-hover:text-[#0284C7] dark:group-hover:text-[#7DD3FC] text-[11.5px] transition-colors"
                      title={agent.name}
                    >
                      {formatFirstAndLastName(agent.name)}
                    </td>
                    <td className="px-3 py-1.5 text-center">
                      <span
                        className={`inline-flex items-center justify-center min-w-[62px] h-[22px] px-2 font-mono text-[10.5px] leading-none ${getStatusStyle(
                          status,
                          isDarkMode
                        )}`}
                      >
                        {status}
                      </span>
                    </td>
                    <td className="px-3 py-1.5 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectAgent(agent);
                        }}
                        className="text-[10.5px] text-[#0284C7] dark:text-[#38BDF8] hover:underline font-semibold cursor-pointer"
                      >
                        View Profile
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
});

LeaderView.displayName = 'LeaderView';
