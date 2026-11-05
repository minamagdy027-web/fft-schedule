/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Agent, RosterResponse, TeamId, ViewMode } from './types/roster';
import { mockRosterData } from './data/mockRoster';
import { DEFAULT_API_URL, findTodayDateString, getAgentOffPattern, getTabForTeam, getTeamFromTab } from './utils/rosterUtils';
import { Header } from './components/Header';
import { Toolbar } from './components/Toolbar';
import { RosterTable } from './components/RosterTable';
import { LeaderView } from './components/LeaderView';
import { StatisticsView } from './components/StatisticsView';
import { AgentModal } from './components/AgentModal';
import { useSecurityProtection } from './hooks/useSecurityProtection';

export default function App() {
  useSecurityProtection();

  const [apiUrl] = useState<string>(DEFAULT_API_URL);

  const [data, setData] = useState<RosterResponse>(mockRosterData);
  const [activeTab, setActiveTab] = useState<string>(mockRosterData.activeTab);
  const [activeTeam, setActiveTeam] = useState<TeamId>(() => getTeamFromTab(mockRosterData.activeTab));
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const [viewMode, setViewMode] = useState<ViewMode>('roster');
  const [selectedAgentIds, setSelectedAgentIds] = useState<Set<string>>(new Set());
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedLeaderDate, setSelectedLeaderDate] = useState<string>('1');
  const [modalAgent, setModalAgent] = useState<Agent | null>(null);

  // Dark Mode State
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('fft_theme_mode');
      if (saved) return saved === 'dark';
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      if (isDarkMode) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('fft_theme_mode', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('fft_theme_mode', 'light');
      }
    } catch (e) {
      console.warn('Storage theme sync notice:', e);
    }
  }, [isDarkMode]);

  const handleToggleDarkMode = () => {
    setIsDarkMode((prev) => !prev);
  };

  // Off Pattern & Days Filter States
  const [selectedOffPattern, setSelectedOffPattern] = useState<string>('ALL');
  const [selectedOffDays, setSelectedOffDays] = useState<Set<string>>(new Set());

  const handleToggleOffDay = (day: string) => {
    setSelectedOffPattern('ALL');
    setSelectedOffDays((prev) => {
      const next = new Set(prev);
      if (next.has(day)) next.delete(day);
      else next.add(day);
      return next;
    });
  };

  const handleSelectOffPattern = (pattern: string) => {
    setSelectedOffPattern(pattern);
    setSelectedOffDays(new Set());
  };

  const handleClearOffFilter = () => {
    setSelectedOffPattern('ALL');
    setSelectedOffDays(new Set());
  };

  // Core Data Fetcher from Google Apps Script Web App
  const loadData = useCallback(
    async (tabName: string = '', isRefresh: boolean = false) => {
      if (isRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      try {
        const uniqueKey = `live_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
        let url = apiUrl;
        const targetTab = tabName || activeTab;

        if (targetTab && targetTab !== 'Loading...') {
          url += (url.includes('?') ? '&' : '?') + `tab=${encodeURIComponent(targetTab)}&nocache=${uniqueKey}`;
        } else {
          url += (url.includes('?') ? '&' : '?') + `nocache=${uniqueKey}`;
        }

        const res = await fetch(url, { cache: 'no-store' });
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }

        const fetchedData = await res.json();

        if (fetchedData && fetchedData.agents && Array.isArray(fetchedData.agents) && fetchedData.agents.length > 0) {
          setData(fetchedData);
          if (fetchedData.activeTab) {
            setActiveTab(fetchedData.activeTab);
            setActiveTeam(getTeamFromTab(fetchedData.activeTab));
          }
          if (fetchedData.dates && fetchedData.dates.length > 0) {
            setSelectedLeaderDate(findTodayDateString(fetchedData.dates));
          }
        } else {
          console.warn('Fetched data structure incomplete, using current data state');
        }
      } catch (err) {
        console.warn('Live Google Apps Script fetch notice (using baseline/cached roster):', err);
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [apiUrl, activeTab]
  );

  // Initial load
  useEffect(() => {
    loadData();
    if (mockRosterData.dates && mockRosterData.dates.length > 0) {
      setSelectedLeaderDate(findTodayDateString(mockRosterData.dates));
    }
  }, []);

  // Tab change
  const handleSelectTab = (newTab: string) => {
    setActiveTab(newTab);
    setActiveTeam(getTeamFromTab(newTab));
    loadData(newTab, false);
  };

  // Team change (creative switcher)
  const handleSelectTeam = (teamId: TeamId) => {
    setActiveTeam(teamId);
    const targetTab = getTabForTeam(teamId, data.tabs);
    setActiveTab(targetTab);
    setSelectedAgentIds(new Set());
    setSearchTerm('');
    setSelectedOffPattern('ALL');
    setSelectedOffDays(new Set());
    loadData(targetTab, false);
  };

  // Toggle agent in swap filter
  const handleToggleAgent = (sfId: string) => {
    setSelectedAgentIds((prev) => {
      const next = new Set(prev);
      if (next.has(sfId)) {
        next.delete(sfId);
      } else {
        next.add(sfId);
      }
      return next;
    });
  };

  const handleClearSelectedAgents = () => {
    setSelectedAgentIds(new Set());
  };

  const handleResetFilters = () => {
    setSelectedAgentIds(new Set());
    setSearchTerm('');
    setSelectedOffPattern('ALL');
    setSelectedOffDays(new Set());
  };

  // Filter agents for display
  const agentsToDisplay = data.agents.filter((a) => {
    // 1. If agents selected in swap filter, restrict roster table to selected agents
    if (selectedAgentIds.size > 0 && !selectedAgentIds.has(a.sfId)) {
      return false;
    }

    // 2. Search query filter (matches name or SFID)
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase().trim();
      const matchName = a.name.toLowerCase().includes(q);
      const matchId = a.sfId.toLowerCase().includes(q);
      if (!matchName && !matchId) return false;
    }

    // 3. Predefined Off Pattern filter (e.g. "Fri - Sat", "Sat - Sun", "Sun - Mon")
    if (selectedOffPattern !== 'ALL') {
      const { patternKey } = getAgentOffPattern(a);
      if (patternKey !== selectedOffPattern) return false;
    }

    // 4. Custom Off Days filter (must have status 'OFF' on all selected days)
    if (selectedOffDays.size > 0) {
      const offDaysInSchedule = new Set(
        a.schedule
          .filter((s) => (s.status || '').trim().toUpperCase() === 'OFF')
          .map((s) => s.day)
      );
      for (const reqDay of selectedOffDays) {
        if (!offDaysInSchedule.has(reqDay)) return false;
      }
    }

    return true;
  });

  return (
    <div className="h-screen flex flex-col bg-[#F5F7FA] dark:bg-[#10141D] text-[#182338] dark:text-[#E8EDF5] overflow-hidden font-sans select-none transition-colors duration-200">

      {/* 1. Header Bar with Mode & Dark Toggle */}
      <Header
        tabs={data.tabs}
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        activeTeam={activeTeam}
        onSelectTeam={handleSelectTeam}
        viewMode={viewMode}
        onSelectViewMode={setViewMode}
        onRefresh={() => loadData(activeTab, true)}
        isRefreshing={isRefreshing}
        isDarkMode={isDarkMode}
        onToggleDarkMode={handleToggleDarkMode}
      />

      {/* 2. Structured Single Search & Off-Days Filter Toolbar */}
      <Toolbar
        agents={data.agents}
        selectedAgentIds={selectedAgentIds}
        onToggleAgent={handleToggleAgent}
        onClearSelectedAgents={handleClearSelectedAgents}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        selectedOffPattern={selectedOffPattern}
        onSelectOffPattern={handleSelectOffPattern}
        selectedOffDays={selectedOffDays}
        onToggleOffDay={handleToggleOffDay}
        onClearOffFilter={handleClearOffFilter}
        totalAgentsCount={data.agents.length}
        filteredAgentsCount={agentsToDisplay.length}
        viewMode={viewMode}
        isDarkMode={isDarkMode}
        activeTeam={activeTeam}
        onSelectTeam={handleSelectTeam}
      />

      {/* 3. Main Workspace Area */}
      <main className="flex-1 p-2 sm:p-3 overflow-hidden flex flex-col">
        {isLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 transition-colors">
            <div className="w-9 h-9 border-3 border-indigo-600 dark:border-indigo-400 border-t-transparent rounded-full animate-spin mb-3"></div>
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
              Loading FFT Schedule...
            </p>
          </div>
        ) : data.agents.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-8 text-center transition-colors">
            <p className="text-xs text-slate-600 dark:text-slate-400 font-semibold mb-3">
              Unable to reach Google Apps Script or no active agents found in tab &ldquo;{activeTab}&rdquo;.
            </p>
            <button
              onClick={() => loadData(activeTab, true)}
              className="px-3 py-1.5 bg-indigo-600 dark:bg-indigo-500 text-white rounded text-xs font-bold hover:bg-indigo-700 cursor-pointer shadow-xs"
            >
              Retry Sync
            </button>
          </div>
        ) : (
          <>
            {/* VIEW 1: MASTER OPERATIONS ROSTER */}
            {viewMode === 'roster' && (
              <RosterTable
                dates={data.dates}
                agents={agentsToDisplay}
                selectedAgentIds={selectedAgentIds}
                onSelectAgent={setModalAgent}
                onToggleAgentSwap={handleToggleAgent}
                onClearFilters={handleResetFilters}
                isDarkMode={isDarkMode}
              />
            )}

            {/* VIEW 2: TEAM LEADER VIEW */}
            {viewMode === 'leader' && (
              <LeaderView
                dates={data.dates}
                agents={data.agents}
                selectedDate={selectedLeaderDate}
                onSelectDate={setSelectedLeaderDate}
                onSelectAgent={setModalAgent}
                isDarkMode={isDarkMode}
              />
            )}

            {/* VIEW 3: STATISTICS VIEW */}
            {viewMode === 'stats' && (
              <StatisticsView
                dates={data.dates}
                agents={data.agents}
                onSelectAgent={setModalAgent}
                isDarkMode={isDarkMode}
                activeTeam={activeTeam}
              />
            )}
          </>
        )}
      </main>

      {/* Agent Profile Details Modal */}
      {modalAgent && (
        <AgentModal
          agent={modalAgent}
          onClose={() => setModalAgent(null)}
          isDarkMode={isDarkMode}
        />
      )}
    </div>
  );
}

