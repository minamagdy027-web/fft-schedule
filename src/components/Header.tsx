import React from 'react';
import {
  Calendar,
  RefreshCw,
  Users,
  Grid3X3,
  BarChart3,
  Moon,
  Sun,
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

export const Header: React.FC<HeaderProps> = ({
  tabs,
  activeTab,
  onSelectTab,
  activeTeam,
  onSelectTeam,
  viewMode,
  onSelectViewMode,
  onRefresh,
  isRefreshing,
  isDarkMode,
  onToggleDarkMode,
}) => {
  const activeTeamObj = TEAMS.find((t) => t.id === activeTeam) || TEAMS[0];

  // Extract display month cleanly (e.g. "Nov-26 (1)" -> "Nov-26")
  const currentMonthDisplay = activeTab.split(' ')[0] || 'Nov-26';

  return (
    <header className="bg-white dark:bg-[#171E2B] border-b border-slate-200 dark:border-[#293446] px-4 py-2 shrink-0 z-40 shadow-xs transition-colors duration-150">
      <div className="max-w-[99%] mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Title & Brand (Reflects current team dynamically) */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-linear-to-br from-indigo-600 to-indigo-700 dark:from-sky-500 dark:to-indigo-600 text-white shadow-xs flex items-center justify-center shrink-0">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h1 className="text-xs sm:text-sm font-black tracking-tight text-slate-900 dark:text-white leading-none uppercase">
                FFT SCHEDULE
              </h1>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold tracking-wide mt-0.5">
                {activeTeamObj.name} • Operation Roster
              </p>
            </div>
          </div>

          {/* Genesys Schedule Notice Banner (Compact Alert Pill) */}
          <div className="hidden md:flex items-center gap-1.5 px-2.5 h-7 rounded-md bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-500/25 text-[10px] font-semibold shrink-0">
            <span className="text-amber-500 text-[10px]">⚠️</span>
            <span>You must always check your Genesys app for your latest updated schedule</span>
          </div>
        </div>

        {/* Mobile Warning Notice (Shows when screen is narrow) */}
        <div className="flex md:hidden w-full items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-500/25 text-[10px] font-semibold">
          <span className="text-amber-500 text-[10px]">⚠️</span>
          <span>You must always check your Genesys app for your latest updated schedule</span>
        </div>

        {/* Controls: Refresh, Month, View Switcher & Theme */}
        <div className="flex items-center gap-2 flex-wrap justify-end shrink-0">
          {/* Live Instant Refresh Button */}
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-1.5 px-3 h-8 rounded-lg bg-white dark:bg-[#1C2533] hover:bg-slate-50 dark:hover:bg-[#232E40] text-slate-800 dark:text-[#E8EDF5] border border-slate-200 dark:border-[#293446] text-xs font-bold transition active:scale-95 shadow-2xs cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
            title={`Refresh ${activeTeamObj.name} data from Google Sheet`}
          >
            <RefreshCw className={`w-3.5 h-3.5 text-indigo-600 dark:text-sky-400 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Syncing...' : 'Refresh Sync'}</span>
          </button>

          {/* Month Indicator */}
          <div className="flex items-center bg-slate-50 dark:bg-[#1C2533] rounded-lg px-2.5 h-8 border border-slate-200 dark:border-[#293446] text-xs">
            <span className="text-[10px] font-black text-slate-400 dark:text-slate-400 mr-1.5 uppercase">Month:</span>
            <span className="font-black text-slate-800 dark:text-white text-xs font-mono">
              {currentMonthDisplay}
            </span>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="inline-flex rounded-lg bg-slate-100/90 dark:bg-[#121722] p-0.5 h-8 items-center border border-slate-200 dark:border-[#293446] text-xs font-semibold">
            <button
              onClick={() => onSelectViewMode('roster')}
              className={`flex items-center gap-1 px-2.5 h-7 rounded-md transition cursor-pointer whitespace-nowrap shrink-0 ${
                viewMode === 'roster'
                  ? 'bg-white dark:bg-[#1C2533] text-indigo-600 dark:text-sky-400 shadow-xs font-black'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Grid3X3 className="w-3.5 h-3.5" />
              <span>Operation Roster</span>
            </button>
            <button
              onClick={() => onSelectViewMode('leader')}
              className={`flex items-center gap-1 px-2.5 h-7 rounded-md transition cursor-pointer whitespace-nowrap shrink-0 ${
                viewMode === 'leader'
                  ? 'bg-white dark:bg-[#1C2533] text-indigo-600 dark:text-sky-400 shadow-xs font-black'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Team Leader View</span>
            </button>
            <button
              onClick={() => onSelectViewMode('stats')}
              className={`flex items-center gap-1 px-2.5 h-7 rounded-md transition cursor-pointer whitespace-nowrap shrink-0 ${
                viewMode === 'stats'
                  ? 'bg-white dark:bg-[#1C2533] text-indigo-600 dark:text-sky-400 shadow-xs font-black'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Statistics</span>
            </button>
          </div>

          {/* Dark / Light Theme Toggle Button */}
          <button
            onClick={onToggleDarkMode}
            className="flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 dark:border-[#293446] bg-white dark:bg-[#1C2533] hover:bg-slate-50 dark:hover:bg-[#232E40] text-slate-700 dark:text-slate-200 cursor-pointer shadow-2xs transition active:scale-95 shrink-0"
            title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDarkMode ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-600" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};

