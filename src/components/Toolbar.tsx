import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Search, X, ArrowLeftRight, CalendarDays, SlidersHorizontal } from 'lucide-react';
import { Agent, TeamId, ViewMode } from '../types/roster';
import { DAY_ORDER, getAgentOffPattern, TEAMS } from '../utils/rosterUtils';

interface ToolbarProps {
  agents: Agent[];
  selectedAgentIds: Set<string>;
  onToggleAgent: (sfId: string) => void;
  onClearSelectedAgents: () => void;
  searchTerm: string;
  onSearchChange: (val: string) => void;
  selectedOffPattern: string; // e.g. 'ALL', 'Fri - Sat', 'Sat - Sun', etc.
  onSelectOffPattern: (pattern: string) => void;
  selectedOffDays: Set<string>; // e.g. ['Sunday', 'Monday']
  onToggleOffDay: (day: string) => void;
  onClearOffFilter: () => void;
  totalAgentsCount: number;
  filteredAgentsCount: number;
  viewMode?: ViewMode;
  isDarkMode?: boolean;
  activeTeam?: TeamId;
  onSelectTeam?: (teamId: TeamId) => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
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
  isDarkMode = false,
  activeTeam = 'online',
  onSelectTeam,
}) => {
  const activeTeamObj = TEAMS.find((t) => t.id === activeTeam);
  const [searchDropdownOpen, setSearchDropdownOpen] = useState(false);
  const [offDropdownOpen, setOffDropdownOpen] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const offContainerRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on click outside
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

  // Compute available recurring off patterns across agents with counts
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

  // Single unified search matching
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

    <section className="bg-white dark:bg-[#171E2B] border-b border-slate-200 dark:border-[#293446] px-4 py-2 shrink-0 relative z-30 text-xs transition-colors duration-150">
      <div className="max-w-[99%] mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Left Section: Single Search Bar & Optional Off-Days Filter (Roster Only) */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Swap Label */}
          {viewMode === 'roster' && (
            <span className="text-[11px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5 shrink-0">
              <ArrowLeftRight className="w-3.5 h-3.5 text-indigo-600 dark:text-sky-400" />
              <span>Roster:</span>
            </span>
          )}

          {/* 1. SINGLE UNIFIED SEARCH INPUT (ONLY SHOWN ON OPERATION ROSTER) */}
          {viewMode === 'roster' && (
            <div className="relative w-64 sm:w-72 z-40" ref={searchContainerRef}>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search name or SF ID..."
                  value={searchTerm}
                  onChange={(e) => {
                    onSearchChange(e.target.value);
                    setSearchDropdownOpen(true);
                  }}
                  onFocus={() => setSearchDropdownOpen(true)}
                  className="w-full h-8 text-xs pl-8 pr-7 rounded-lg border border-slate-300 dark:border-[#293446] outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500 bg-slate-50 dark:bg-[#121722] text-slate-900 dark:text-[#E8EDF5] placeholder-slate-400 dark:placeholder-slate-500 transition shadow-2xs font-medium"
                />
                <Search className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-2.5 top-2.5" />
                {searchTerm && (
                  <button
                    onClick={() => onSearchChange('')}
                    className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-bold text-xs p-0.5 cursor-pointer"
                    title="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>


            {/* Dropdown Menu */}
            {searchDropdownOpen && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-[#0b0e17] backdrop-blur-md border border-slate-200 dark:border-[#1b2234] rounded-lg shadow-xl max-h-72 overflow-hidden z-50 flex flex-col">
                <div className="bg-slate-50 dark:bg-[#070a12] px-3 py-1.5 border-b border-slate-200 dark:border-[#1b2234] flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  <span>
                    {searchTerm
                      ? `Matching Agents (${matchingAgents.length})`
                      : `All Agents (${agents.length})`}
                  </span>
                  {selectedAgentIds.size > 0 && (
                    <button
                      onClick={onClearSelectedAgents}
                      className="text-cyan-600 dark:text-[#00d2ff] hover:underline text-[10px] font-bold cursor-pointer"
                    >
                      Clear Selection
                    </button>
                  )}
                </div>

                <div className="overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60 p-1 max-h-60">
                  {matchingAgents.length === 0 ? (
                    <div className="p-4 text-center text-xs text-slate-400 dark:text-slate-500">
                      No matching agents found
                    </div>
                  ) : (
                    matchingAgents.map((a) => {
                      const isChecked = selectedAgentIds.has(a.sfId);
                      return (
                        <label
                          key={a.sfId}
                          className={`flex items-center justify-between px-3 py-1.5 rounded-md cursor-pointer transition text-xs ${
                            isChecked
                              ? 'bg-indigo-50 dark:bg-indigo-950/70 font-bold border-l-2 border-indigo-600 dark:border-indigo-400'
                              : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                          }`}
                        >
                          <div className="flex items-center gap-2 truncate">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => onToggleAgent(a.sfId)}
                              className="w-3.5 h-3.5 rounded text-indigo-600 accent-indigo-600 cursor-pointer shrink-0"
                            />
                            <span className="text-slate-800 dark:text-slate-200 truncate font-medium">
                              {a.name}
                            </span>
                          </div>
                          <span className="font-mono text-[10px] text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded ml-2 shrink-0 border border-slate-200 dark:border-slate-700">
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

          {/* 2. CREATIVE OFF-DAYS & OFF-PATTERN FILTER (ONLY SHOWN ON OPERATION ROSTER) */}
          {viewMode === 'roster' && (
            <>
            <div className="relative" ref={offContainerRef}>

              <button
                onClick={() => setOffDropdownOpen(!offDropdownOpen)}
                className={`flex items-center gap-1.5 px-2.5 h-8 rounded-lg border text-xs font-bold transition cursor-pointer shadow-2xs ${
                  hasOffFilterActive
                    ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700 ring-1 ring-amber-400/40'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700/80'
                }`}
                title="Filter agents by their weekly OFF days (e.g. Sat-Sun, Fri-Sat)"
              >
                <CalendarDays className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>
                  {selectedOffPattern !== 'ALL'
                    ? selectedOffPattern
                    : selectedOffDays.size > 0
                    ? `Off: ${Array.from(selectedOffDays).map((d) => d.substring(0, 3)).join(', ')}`
                    : 'Filter by Off Days'}
                </span>
              </button>

              {/* Off Days Filter Popover */}
              {offDropdownOpen && (
                <div className="absolute top-full left-0 mt-1.5 w-76 sm:w-80 bg-white dark:bg-slate-900 backdrop-blur-md border border-slate-200 dark:border-slate-700 rounded-lg shadow-2xl p-3 z-50">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 dark:border-slate-800">

                    <div className="flex items-center gap-1.5">
                      <CalendarDays className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      <span className="font-black text-slate-800 dark:text-slate-100 text-xs">
                        Filter Agents by OFF Days
                      </span>
                    </div>
                    {hasOffFilterActive && (
                      <button
                        onClick={() => {
                          onClearOffFilter();
                          setOffDropdownOpen(false);
                        }}
                        className="text-[10px] font-bold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer"
                      >
                        Reset
                      </button>
                    )}
                  </div>

                {/* Section A: Quick Toggle Single / Multiple Days of Week */}
                <div className="mb-3">
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-1.5">
                    Off on Day (Click to toggle):
                  </span>
                  <div className="grid grid-cols-7 gap-1">
                    {DAY_ORDER.map((day) => {
                      const short = day.substring(0, 3);
                      const isSelected = selectedOffDays.has(day);
                      return (
                        <button
                          key={day}
                          onClick={() => {
                            onToggleOffDay(day);
                          }}
                          className={`py-1 text-[10px] font-black rounded border transition cursor-pointer text-center ${
                            isSelected
                              ? 'bg-amber-500 text-white border-amber-600 shadow-2xs scale-102'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
                          }`}
                          title={`Toggle ${day} Off`}
                        >
                          {short}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Section B: Predefined Recurring Off Patterns with Live Counts */}
                <div>
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-1.5">
                    Recurring Off Patterns:
                  </span>
                  <div className="space-y-1 max-h-44 overflow-y-auto pr-0.5">
                    <button
                      onClick={() => {
                        onSelectOffPattern('ALL');
                        setOffDropdownOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition cursor-pointer ${
                        selectedOffPattern === 'ALL' && selectedOffDays.size === 0
                          ? 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 font-bold border border-indigo-200 dark:border-indigo-800'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <span>All Off Schedules</span>
                      <span className="font-bold text-[10px] bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-500 dark:text-slate-400">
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
                          className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition cursor-pointer ${
                            isSelected
                              ? 'bg-amber-50 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 font-bold border border-amber-300 dark:border-amber-700'
                              : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px]">🏖️</span>
                            <span>{item.label}</span>
                          </div>
                          <span className="font-bold text-[10px] bg-amber-100/80 dark:bg-amber-950 text-amber-900 dark:text-amber-300 px-1.5 py-0.5 rounded border border-amber-200 dark:border-amber-800">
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


          {/* Active Off Filter Chip Indicator */}
          {hasOffFilterActive && (
            <span className="inline-flex items-center gap-1 bg-amber-100/80 dark:bg-amber-950 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-700 text-[10px] font-bold px-2 py-0.5 rounded shadow-2xs">
              <span>
                🏖️{' '}
                {selectedOffPattern !== 'ALL'
                  ? selectedOffPattern
                  : Array.from(selectedOffDays).map((d) => d.substring(0, 3)).join(' & ')}{' '}
                Off
              </span>
              <button
                onClick={onClearOffFilter}
                className="hover:text-red-500 font-black cursor-pointer ml-1 text-xs"
                title="Clear off filter"
              >
                ×
              </button>
            </span>
          )}
          </>
          )}

          {/* Selected Agent Badges for Swap */}
          <div className="flex flex-wrap items-center gap-1.5">
            {selectedAgentObjects.map((agent) => (
              <span
                key={agent.sfId}
                className="inline-flex items-center gap-1 bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-[10px] font-bold px-2 py-0.5 rounded shadow-2xs"
              >
                <span>{agent.name.split(' ')[0]}</span>
                <span className="font-mono text-[9px] text-indigo-400">({agent.sfId})</span>
                <button
                  onClick={() => onToggleAgent(agent.sfId)}
                  className="hover:text-red-500 font-black cursor-pointer ml-0.5 text-xs"
                  title="Remove agent from swap"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Right Section: Team Switcher Bar & Filtered Agents Count */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
              TEAM:
            </span>
            <div className="inline-flex rounded-lg bg-slate-100/90 dark:bg-[#121722] p-0.5 h-7 items-center border border-slate-200 dark:border-[#293446] text-xs font-semibold shadow-2xs">
              {TEAMS.map((team) => {
                const isActive = activeTeam === team.id;
                return (
                  <button
                    key={team.id}
                    onClick={() => onSelectTeam && onSelectTeam(team.id)}
                    className={`px-2.5 h-6 rounded-md transition cursor-pointer whitespace-nowrap shrink-0 text-xs ${
                      isActive
                        ? 'bg-white dark:bg-[#1C2533] text-indigo-600 dark:text-sky-400 shadow-xs font-black ring-1 ring-slate-200 dark:ring-slate-700'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 font-bold'
                    }`}
                    title={`${team.name} - ${team.description}`}
                  >
                    <span>{team.shortName}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
            Showing <strong className="text-slate-800 dark:text-slate-100">{filteredAgentsCount}</strong> of{' '}
            <span className="text-slate-600 dark:text-slate-400">{totalAgentsCount}</span> agents
          </div>
        </div>
      </div>
    </section>
  );
};
