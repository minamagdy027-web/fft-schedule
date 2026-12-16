import React from 'react';
import {
  Calendar,
  RefreshCw,
  Users,
  Grid3X3,
  BarChart3,
  Moon,
  Sun,
  Info,
} from 'lucide-react';
import { TeamId, ViewMode } from '../types/roster';
import { TEAMS } from '../utils/rosterUtils';

interface HeaderProps {
  tabs: string[];
  activeTab: string;
  onSelectTab: (tab: string) => void;
  activeTeam: TeamId;
  onSelectTeam: (teamId: TeamId) => void;
  viewMode: ViewMode;
  onSelectViewMode: (mode: ViewMode) => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
}

export const Header: React.FC<HeaderProps> = React.memo(({
  activeTab,
  activeTeam,
  viewMode,
  onSelectViewMode,
  onRefresh,
  isRefreshing,
  isDarkMode,
  onToggleDarkMode,
}) => {
  const activeTeamObj = TEAMS.find((t) => t.id === activeTeam) || TEAMS[0];
  const activeViewLabel =
    viewMode === 'leader'
      ? 'Team Leader View'
      : viewMode === 'stats'
      ? 'Statistics'
      : 'Operation Roster';

  const currentMonthDisplay = activeTab.split(' ')[0] || 'Nov-26';

  return (
    <header className="bg-white dark:bg-[#0F1624] border-b border-[#E2E8F0] dark:border-[#1E293B] px-3 sm:px-4 py-1.5 shrink-0 z-40">
      <div className="max-w-[99%] mx-auto flex flex-wrap items-center justify-between gap-2">
        {/* Title & Brand with Calm Mint Leaf Emblem */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-tl-[9px] rounded-br-[9px] rounded-tr-[3px] rounded-bl-[3px] bg-[#F0F9FF] dark:bg-[#0C253D] text-[#0284C7] dark:text-[#38BDF8] border border-[#BAE6FD] dark:border-[#0284C7]/45 flex items-center justify-center shrink-0">
              <Calendar className="w-3.5 h-3.5" />
            </div>
            <div>
              <h1 className="font-display text-[13.5px] font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] leading-none">
                FFT Schedule
              </h1>
              <p className="text-[10px] text-[#64748B] dark:text-[#94A3B8] font-medium mt-0.5 flex items-center gap-1">
                <span className="text-[#0284C7] dark:text-[#38BDF8] font-semibold">{activeTeamObj.name}</span>
                <span aria-hidden="true" className="text-[#CBD5E1] dark:text-[#334155]">·</span>
                <span>{activeViewLabel}</span>
              </p>
            </div>
          </div>

          {/* Genesys Schedule Notice: Matches unified UI surface & font */}
          <div className="hidden lg:flex items-center gap-1.5 px-2.5 h-7 rounded-tl-[7px] rounded-br-[7px] rounded-tr-[2px] rounded-bl-[2px] bg-[#F8FAFC] dark:bg-[#141D2E] text-[#334155] dark:text-[#CBD5E1] border border-[#E2E8F0] dark:border-[#1E293B] text-[10.5px] font-semibold shrink-0">
            <Info className="w-3 h-3 text-[#0284C7] dark:text-[#38BDF8] shrink-0" />
            <span>You must always check your Genesys app for your latest updated schedule</span>
          </div>
        </div>

        {/* Mobile Warning Notice */}
        <div className="flex lg:hidden w-full items-center gap-1.5 px-2.5 py-1 rounded-tl-[7px] rounded-br-[7px] rounded-tr-[2px] rounded-bl-[2px] bg-[#F8FAFC] dark:bg-[#141D2E] text-[#334155] dark:text-[#CBD5E1] border border-[#E2E8F0] dark:border-[#1E293B] text-[10.5px] font-semibold">
          <Info className="w-3 h-3 text-[#0284C7] dark:text-[#38BDF8] shrink-0" />
          <span>You must always check your Genesys app for your latest updated schedule</span>
        </div>

        {/* Unified Controls */}
        <div className="flex items-center gap-1.5 flex-wrap justify-end shrink-0">
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-1 px-2.5 h-7 rounded-tl-[7px] rounded-br-[7px] rounded-tr-[2px] rounded-bl-[2px] bg-[#F8FAFC] dark:bg-[#141D2E] hover:bg-[#F0F9FF] dark:hover:bg-[#0C253D] text-[#334155] hover:text-[#0284C7] dark:text-[#CBD5E1] dark:hover:text-[#7DD3FC] border border-[#E2E8F0] hover:border-[#BAE6FD] dark:border-[#1E293B] dark:hover:border-[#0284C7]/50 text-[11px] font-semibold transition-colors duration-150 active:scale-[0.98] cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
            title={`Refresh ${activeTeamObj.name} data from Google Sheet`}
          >
            <RefreshCw className={`w-3 h-3 text-[#0284C7] dark:text-[#38BDF8] ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Syncing...' : 'Refresh Sync'}</span>
          </button>

          {/* Month Indicator */}
          <div className="flex items-center bg-[#F8FAFC] dark:bg-[#141D2E] rounded-tl-[7px] rounded-br-[7px] rounded-tr-[2px] rounded-bl-[2px] px-2 h-7 border border-[#E2E8F0] dark:border-[#1E293B] text-[11px] gap-1 whitespace-nowrap shrink-0">
            <span className="text-[10px] font-medium text-[#64748B] dark:text-[#94A3B8]">Month</span>
            <span className="font-bold text-[#0F172A] dark:text-[#F8FAFC] text-[11px] font-mono">
              {currentMonthDisplay}
            </span>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="inline-flex rounded-tl-[8px] rounded-br-[8px] rounded-tr-[3px] rounded-bl-[3px] bg-[#F1F5F9] dark:bg-[#0B111D] p-0.5 h-7 items-center border border-[#E2E8F0] dark:border-[#1E293B] text-[11px] font-medium">
            <button
              onClick={() => onSelectViewMode('roster')}
              className={`flex items-center gap-1 px-2 h-6 rounded-tl-[6px] rounded-br-[6px] rounded-tr-[2px] rounded-bl-[2px] transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                viewMode === 'roster'
                  ? 'bg-white dark:bg-[#141D2E] text-[#0284C7] dark:text-[#7DD3FC] shadow-2xs font-semibold'
                  : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]'
              }`}
            >
              <Grid3X3 className="w-3 h-3" />
              <span>Operation Roster</span>
            </button>
            <button
              onClick={() => onSelectViewMode('leader')}
              className={`flex items-center gap-1 px-2 h-6 rounded-tl-[6px] rounded-br-[6px] rounded-tr-[2px] rounded-bl-[2px] transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                viewMode === 'leader'
                  ? 'bg-white dark:bg-[#141D2E] text-[#0284C7] dark:text-[#7DD3FC] shadow-2xs font-semibold'
                  : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]'
              }`}
            >
              <Users className="w-3 h-3" />
              <span>Team Leader View</span>
            </button>
            <button
              onClick={() => onSelectViewMode('stats')}
              className={`flex items-center gap-1 px-2 h-6 rounded-tl-[6px] rounded-br-[6px] rounded-tr-[2px] rounded-bl-[2px] transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                viewMode === 'stats'
                  ? 'bg-white dark:bg-[#141D2E] text-[#0284C7] dark:text-[#7DD3FC] shadow-2xs font-semibold'
                  : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]'
              }`}
            >
              <BarChart3 className="w-3 h-3" />
              <span>Statistics</span>
            </button>
          </div>

          {/* Dark / Light Theme Toggle */}
          <button
            onClick={onToggleDarkMode}
            className="flex items-center justify-center w-7 h-7 rounded-tl-[7px] rounded-br-[7px] rounded-tr-[2px] rounded-bl-[2px] border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FAFC] dark:bg-[#141D2E] hover:bg-[#F0F9FF] dark:hover:bg-[#1C273C] text-[#475569] dark:text-[#F1F5F9] cursor-pointer transition-colors duration-150 active:scale-[0.98] shrink-0"
            title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDarkMode ? (
              <Sun className="w-3.5 h-3.5 text-[#FBBF24]" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-[#0284C7]" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
});

Header.displayName = 'Header';
