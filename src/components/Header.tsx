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
import { ViewMode } from '../types/roster';

interface HeaderProps {
  tabs: string[];
  activeTab: string;
  onSelectTab: (tab: string) => void;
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
  viewMode,
  onSelectViewMode,
  onRefresh,
  isRefreshing,
  isDarkMode,
  onToggleDarkMode,
}) => {
  return (
    <header className="bg-white/95 dark:bg-[#171E2B]/95 backdrop-blur-md border-b border-slate-200 dark:border-[#293446] px-4 py-2 shrink-0 z-30 shadow-2xs transition-colors duration-200">
      <div className="max-w-[99%] mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Title & Brand */}
        <div className="flex items-center space-x-2.5">
          <div className="p-1.5 bg-indigo-600 dark:bg-sky-500 rounded-lg text-white shadow-xs flex items-center justify-center">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-xs sm:text-sm font-black tracking-tight text-slate-900 dark:text-white leading-none uppercase">
              FFT SCHEDULE
            </h1>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold tracking-wide mt-0.5">
              FFT Operation Roster
            </p>
          </div>
        </div>

        {/* Controls: Refresh, Month, View Switcher & Dark Mode */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Live Instant Refresh Button */}
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-[#1C2533] hover:bg-slate-50 dark:hover:bg-[#232E40] text-slate-800 dark:text-[#E8EDF5] border border-slate-200 dark:border-[#293446] text-xs font-bold transition active:scale-95 shadow-2xs cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
            title="Pull live changes from Google Sheet immediately"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-indigo-600 dark:text-sky-400 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Syncing...' : 'Refresh Sync'}</span>
          </button>

          {/* Month Selector */}
          <div className="flex items-center bg-slate-50 dark:bg-[#1C2533] rounded-lg px-2.5 py-1.5 border border-slate-200 dark:border-[#293446] text-xs">
            <span className="text-[10px] font-black text-slate-400 dark:text-slate-400 mr-1.5 uppercase">Month:</span>
            <select
              value={activeTab}
              onChange={(e) => onSelectTab(e.target.value)}
              className="bg-transparent font-black text-slate-800 dark:text-white outline-none cursor-pointer text-xs"
            >
              {tabs.map((t) => (
                <option key={t} value={t} className="bg-white dark:bg-[#171E2B] text-slate-900 dark:text-white">
                  {t}
                </option>
              ))}
            </select>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="inline-flex rounded-lg bg-slate-100/90 dark:bg-[#121722] p-0.5 border border-slate-200 dark:border-[#293446] text-xs font-semibold">
            <button
              onClick={() => onSelectViewMode('roster')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition cursor-pointer whitespace-nowrap shrink-0 ${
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
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition cursor-pointer whitespace-nowrap shrink-0 ${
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
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition cursor-pointer whitespace-nowrap shrink-0 ${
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

