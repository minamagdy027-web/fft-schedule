import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Search, X, ArrowLeftRight, CalendarDays } from 'lucide-react';
import { Agent, TeamId, ViewMode } from '../types/roster';
import { DAY_ORDER, getAgentOffPattern, TEAMS } from '../utils/rosterUtils';

interface ToolbarProps {
  agents: Agent[];
  selectedAgentIds: Set<string>;
  onToggleAgent: (sfId: string) => void;
  onClearSelectedAgents: () => void;
  searchTerm: string;
  onSearchChange: (val: string) => void;
  selectedOffPattern: string;
  onSelectOffPattern: (pattern: string) => void;
  selectedOffDays: Set<string>;
  onToggleOffDay: (day: string) => void;
  onClearOffFilter: () => void;
  totalAgentsCount: number;
  filteredAgentsCount: number;
  viewMode?: ViewMode;
  isDarkMode?: boolean;
  activeTeam?: TeamId;
  onSelectTeam?: (teamId: TeamId) => void;
}

export const Toolbar: React.FC<ToolbarProps> = React.memo(({
  agents,
  selectedAgentIds,
  onToggleAgent,
  onClearSelectedAgents,
  searchTerm,
  onSearchChange,
  selectedOffPattern,
  onSelectOffPattern,
  selectedOffDays,
  onToggleOffDay,
  onClearOffFilter,
  totalAgentsCount,
  filteredAgentsCount,
  viewMode = 'roster',
  activeTeam = 'online',
  onSelectTeam,
}) => {
  const [searchDropdownOpen, setSearchDropdownOpen] = useState(false);
  const [offDropdownOpen, setOffDropdownOpen] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const offContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setSearchDropdownOpen(false);
      }
      if (
        offContainerRef.current &&
        !offContainerRef.current.contains(event.target as Node)
      ) {
        setOffDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const offPatternsWithCounts = useMemo(() => {
    const counts: Record<string, { label: string; count: number; days: string[] }> = {};
    agents.forEach((a) => {
      const { patternKey, patternLabel, recurringDays } = getAgentOffPattern(a);
      if (patternKey && patternKey !== 'custom') {
        if (!counts[patternKey]) {
          counts[patternKey] = { label: patternLabel, count: 0, days: recurringDays };
        }
        counts[patternKey].count++;
      }
    });
    return Object.entries(counts).sort((a, b) => b[1].count - a[1].count);
  }, [agents]);

  const matchingAgents = useMemo(() => {
    if (!searchTerm.trim()) return agents;
    const q = searchTerm.toLowerCase().trim();
    return agents.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.sfId.toLowerCase().includes(q)
    );
  }, [agents, searchTerm]);

  const selectedAgentObjects = agents.filter((a) => selectedAgentIds.has(a.sfId));
  const hasOffFilterActive = selectedOffPattern !== 'ALL' || selectedOffDays.size > 0;

  return (
    <section className="bg-white dark:bg-[#0F1624] border-b border-[#E2E8F0] dark:border-[#1E293B] px-3 sm:px-4 py-1.5 shrink-0 relative z-30 text-[11px]">
      <div className="max-w-[99%] mx-auto flex flex-wrap items-center justify-between gap-2">
        {/* Left Section: Calm Search Bar & Off-Days Filter */}
        <div className="flex flex-wrap items-center gap-2">
          {viewMode === 'roster' && (
            <span className="text-[10.5px] font-medium text-[#64748B] dark:text-[#94A3B8] flex items-center gap-1 shrink-0">
              <ArrowLeftRight className="w-3 h-3 text-[#0284C7] dark:text-[#38BDF8]" />
              <span>Filter</span>
            </span>
          )}

          {viewMode === 'roster' && (
            <div className="relative w-56 sm:w-64 z-40" ref={searchContainerRef}>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search agent name or SF ID..."
                  value={searchTerm}
                  onChange={(e) => {
                    onSearchChange(e.target.value);
                    setSearchDropdownOpen(true);
                  }}
                  onFocus={() => setSearchDropdownOpen(true)}
                  className="w-full h-7 text-[11px] pl-7 pr-6 rounded-tl-[7px] rounded-br-[7px] rounded-tr-[2px] rounded-bl-[2px] border border-[#E2E8F0] dark:border-[#1E293B] outline-none focus:ring-2 focus:ring-[#0284C7]/15 dark:focus:ring-[#38BDF8]/15 focus:border-[#0284C7] dark:focus:border-[#38BDF8] bg-[#F8FAFC] dark:bg-[#0B111D] text-[#0F172A] dark:text-[#F8FAFC] placeholder-[#94A3B8] dark:placeholder-[#64748B] transition-colors font-medium"
                />
                <Search className="w-3 h-3 text-[#94A3B8] dark:text-[#64748B] absolute left-2.5 top-2" />
                {searchTerm && (
                  <button
                    onClick={() => onSearchChange('')}
                    className="absolute right-1.5 top-1.5 text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] p-0.5 cursor-pointer transition-colors"
                    title="Clear search"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {searchDropdownOpen && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-[#0F1624] border border-[#E2E8F0] dark:border-[#1E293B] rounded-tl-[10px] rounded-br-[10px] rounded-tr-[3px] rounded-bl-[3px] shadow-lg max-h-64 overflow-hidden z-50 flex flex-col">
                  <div className="bg-[#F8FAFC] dark:bg-[#0B111D] px-2.5 py-1.5 border-b border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-between text-[10px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
                    <span>
                      {searchTerm
                        ? `Matching Agents (${matchingAgents.length})`
                        : `All Agents (${agents.length})`}
                    </span>
                    {selectedAgentIds.size > 0 && (
                      <button
                        onClick={onClearSelectedAgents}
                        className="text-[#0284C7] dark:text-[#38BDF8] hover:underline text-[10px] font-semibold cursor-pointer"
                      >
                        Clear Selection
                      </button>
                    )}
                  </div>

                  <div className="overflow-y-auto divide-y divide-[#F1F5F9] dark:divide-[#162030] p-1 max-h-56">
                    {matchingAgents.length === 0 ? (
                      <div className="p-3 text-center text-[11px] text-[#64748B]">
                        No matching agents found
                      </div>
                    ) : (
                      matchingAgents.map((a) => {
                        const isChecked = selectedAgentIds.has(a.sfId);
                        return (
                          <label
                            key={a.sfId}
                            className={`flex items-center justify-between px-2 py-1 rounded-tl-[6px] rounded-br-[6px] rounded-tr-[2px] rounded-bl-[2px] cursor-pointer transition-colors text-[11px] ${
                              isChecked
                                ? 'bg-[#F0F9FF] dark:bg-[#0C253D] text-[#0369A1] dark:text-[#BAE6FD] font-semibold'
                                : 'hover:bg-[#F8FAFC] dark:hover:bg-[#141D2E]'
                            }`}
                          >
                            <div className="flex items-center gap-1.5 truncate">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => onToggleAgent(a.sfId)}
                                className="w-3 h-3 rounded accent-[#0284C7] cursor-pointer shrink-0"
                              />
                              <span className="text-[#0F172A] dark:text-[#F8FAFC] truncate font-medium">
                                {a.name}
                              </span>
                            </div>
                            <span className="font-mono text-[9.5px] text-[#64748B] dark:text-[#94A3B8] ml-2 shrink-0">
                              {a.sfId}
                            </span>
                          </label>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {viewMode === 'roster' && (
            <>
              <div className="relative" ref={offContainerRef}>
                <button
                  onClick={() => setOffDropdownOpen(!offDropdownOpen)}
                  className={`flex items-center gap-1.5 px-2.5 h-7 rounded-tl-[7px] rounded-br-[7px] rounded-tr-[2px] rounded-bl-[2px] border text-[11px] font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                    hasOffFilterActive
                      ? 'bg-[#F0F9FF] dark:bg-[#0C253D] text-[#0369A1] dark:text-[#BAE6FD] border-[#BAE6FD] dark:border-[#0284C7]/50'
                      : 'bg-[#F8FAFC] dark:bg-[#141D2E] text-[#475569] dark:text-[#CBD5E1] border-[#E2E8F0] dark:border-[#1E293B] hover:bg-[#F0F9FF] dark:hover:bg-[#1A2538]'
                  }`}
                  title="Filter agents by their weekly OFF days (e.g. Sat-Sun, Fri-Sat)"
                >
                  <CalendarDays className={`w-3 h-3 ${hasOffFilterActive ? 'text-[#0284C7] dark:text-[#38BDF8]' : 'text-[#64748B] dark:text-[#94A3B8]'}`} />
                  <span>
                    {selectedOffPattern !== 'ALL'
                      ? selectedOffPattern
                      : selectedOffDays.size > 0
                      ? `Off: ${Array.from(selectedOffDays).map((d) => d.substring(0, 3)).join(', ')}`
                      : 'Filter by Off Days'}
                  </span>
                </button>

                {offDropdownOpen && (
                  <div className="absolute top-full left-0 mt-1 w-72 bg-white dark:bg-[#0F1624] border border-[#E2E8F0] dark:border-[#1E293B] rounded-tl-[10px] rounded-br-[10px] rounded-tr-[3px] rounded-bl-[3px] shadow-xl p-3 z-50">
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#F1F5F9] dark:border-[#1E293B]">
                      <div className="flex items-center gap-1.5">
                        <CalendarDays className="w-3 h-3 text-[#0284C7] dark:text-[#38BDF8]" />
                        <span className="font-semibold text-[#0F172A] dark:text-[#F8FAFC] text-[11px]">
                          Filter Agents by Off Days
                        </span>
                      </div>
                      {hasOffFilterActive && (
                        <button
                          onClick={() => {
                            onClearOffFilter();
                            setOffDropdownOpen(false);
                          }}
                          className="text-[10px] font-semibold text-[#0284C7] dark:text-[#38BDF8] hover:underline cursor-pointer"
                        >
                          Reset
                        </button>
                      )}
                    </div>

                    <div className="mb-3">
                      <span className="text-[10px] font-medium text-[#64748B] dark:text-[#94A3B8] block mb-1">
                        Off on specific days
                      </span>
                      <div className="grid grid-cols-7 gap-1">
                        {DAY_ORDER.map((day) => {
                          const short = day.substring(0, 3);
                          const isSelected = selectedOffDays.has(day);
                          return (
                            <button
                              key={day}
                              onClick={() => onToggleOffDay(day)}
                              className={`py-1 text-[9.5px] font-semibold rounded-tl-[5px] rounded-br-[5px] rounded-tr-[2px] rounded-bl-[2px] border transition-colors cursor-pointer text-center ${
                                isSelected
                                  ? 'bg-[#0284C7] dark:bg-[#0369A1] text-white border-[#0284C7] dark:border-[#38BDF8]/60'
                                  : 'bg-[#F8FAFC] dark:bg-[#141D2E] text-[#475569] dark:text-[#CBD5E1] border-[#E2E8F0] dark:border-[#1E293B] hover:bg-[#F0F9FF] dark:hover:bg-[#1B263B]'
                              }`}
                              title={`Toggle ${day} Off`}
                            >
                              {short}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <span className="text-[10px] font-medium text-[#64748B] dark:text-[#94A3B8] block mb-1">
                        Recurring off patterns
                      </span>
                      <div className="space-y-1 max-h-40 overflow-y-auto pr-0.5">
                        <button
                          onClick={() => {
                            onSelectOffPattern('ALL');
                            setOffDropdownOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-2 py-1 rounded-tl-[6px] rounded-br-[6px] rounded-tr-[2px] rounded-bl-[2px] text-[11px] transition-colors cursor-pointer ${
                            selectedOffPattern === 'ALL' && selectedOffDays.size === 0
                              ? 'bg-[#F0F9FF] dark:bg-[#0C253D] text-[#0369A1] dark:text-[#BAE6FD] font-semibold border border-[#BAE6FD] dark:border-[#0284C7]/50'
                              : 'hover:bg-[#F8FAFC] dark:hover:bg-[#141D2E] text-[#475569] dark:text-[#CBD5E1]'
                          }`}
                        >
                          <span>All Off Schedules</span>
                          <span className="font-mono text-[10px] text-[#64748B] dark:text-[#94A3B8]">
                            {agents.length}
                          </span>
                        </button>

                        {offPatternsWithCounts.map(([key, item]) => {
                          const isSelected = selectedOffPattern === key;
                          return (
                            <button
                              key={key}
                              onClick={() => {
                                onSelectOffPattern(key);
                                setOffDropdownOpen(false);
                              }}
                              className={`w-full flex items-center justify-between px-2 py-1 rounded-tl-[6px] rounded-br-[6px] rounded-tr-[2px] rounded-bl-[2px] text-[11px] transition-colors cursor-pointer ${
                                isSelected
                                  ? 'bg-[#F0F9FF] dark:bg-[#0C253D] text-[#0369A1] dark:text-[#BAE6FD] font-semibold border border-[#BAE6FD] dark:border-[#0284C7]/50'
                                  : 'hover:bg-[#F8FAFC] dark:hover:bg-[#141D2E] text-[#475569] dark:text-[#CBD5E1]'
                              }`}
                            >
                              <span>{item.label}</span>
                              <span className="font-mono text-[10px] text-[#64748B] dark:text-[#94A3B8]">
                                {item.count} agents
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {hasOffFilterActive && (
                <span className="inline-flex items-center gap-1 bg-[#F0F9FF] dark:bg-[#0C253D] text-[#0369A1] dark:text-[#BAE6FD] border border-[#BAE6FD] dark:border-[#0284C7]/50 text-[10px] font-semibold px-2 py-0.5 rounded-tl-[6px] rounded-br-[6px] rounded-tr-[2px] rounded-bl-[2px]">
                  <span>
                    {selectedOffPattern !== 'ALL'
                      ? selectedOffPattern
                      : Array.from(selectedOffDays).map((d) => d.substring(0, 3)).join(' & ')}{' '}
                    Off
                  </span>
                  <button
                    onClick={onClearOffFilter}
                    className="hover:text-[#0284C7] dark:hover:text-white cursor-pointer flex items-center"
                    title="Clear off filter"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                </span>
              )}
            </>
          )}

          {/* Selected Agent Chips for Swap */}
          <div className="flex flex-wrap items-center gap-1">
            {selectedAgentObjects.map((agent) => (
              <span
                key={agent.sfId}
                className="inline-flex items-center gap-1 bg-[#F0F9FF] dark:bg-[#0C253D] text-[#0369A1] dark:text-[#BAE6FD] border border-[#BAE6FD] dark:border-[#0284C7]/50 text-[10px] font-semibold px-2 py-0.5 rounded-tl-[6px] rounded-br-[6px] rounded-tr-[2px] rounded-bl-[2px]"
              >
                <span>{agent.name.split(' ')[0]}</span>
                <span className="font-mono text-[9.5px] opacity-80">{agent.sfId}</span>
                <button
                  onClick={() => onToggleAgent(agent.sfId)}
                  className="hover:text-[#0284C7] dark:hover:text-white cursor-pointer flex items-center"
                  title="Remove agent from swap"
                >
                  <X className="w-2.5 h-2.5" />
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Right Section: Unified Team Switcher & Agent Count */}
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5">
            <span className="text-[10.5px] font-medium text-[#64748B] dark:text-[#94A3B8]">
              Team
            </span>
            <div className="inline-flex rounded-tl-[8px] rounded-br-[8px] rounded-tr-[3px] rounded-bl-[3px] bg-[#F1F5F9] dark:bg-[#0B111D] p-0.5 h-7 items-center border border-[#E2E8F0] dark:border-[#1E293B] text-[11px] font-medium">
              {TEAMS.map((team) => {
                const isActive = activeTeam === team.id;
                return (
                  <button
                    key={team.id}
                    onClick={() => onSelectTeam && onSelectTeam(team.id)}
                    className={`px-2 h-6 rounded-tl-[6px] rounded-br-[6px] rounded-tr-[2px] rounded-bl-[2px] transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 text-[11px] ${
                      isActive
                        ? 'bg-white dark:bg-[#141D2E] text-[#0284C7] dark:text-[#7DD3FC] shadow-2xs font-semibold'
                        : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]'
                    }`}
                    title={`${team.name} - ${team.description}`}
                  >
                    <span>{team.shortName}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="text-[10.5px] text-[#64748B] dark:text-[#94A3B8] font-medium font-mono whitespace-nowrap">
            <span className="text-[#0F172A] dark:text-[#F8FAFC] font-bold">{filteredAgentsCount}</span>
            <span className="mx-1 text-[#CBD5E1] dark:text-[#334155]">/</span>
            <span>{totalAgentsCount} agents</span>
          </div>
        </div>
      </div>
    </section>
  );
});

Toolbar.displayName = 'Toolbar';
