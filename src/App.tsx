/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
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

const CACHE_KEY_PREFIX = 'fft_roster_cache_v1_';

function readCachedRoster(tabKey: string): RosterResponse | null {
  try {
    const raw = localStorage.getItem(`${CACHE_KEY_PREFIX}${tabKey || 'default'}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as RosterResponse;
    if (parsed && Array.isArray(parsed.agents) && parsed.agents.length > 0) {
      return parsed;
    }
  } catch {
    // ignore storage read error
  }
  return null;
}

function writeCachedRoster(tabKey: string, payload: RosterResponse) {
  try {
    localStorage.setItem(`${CACHE_KEY_PREFIX}${tabKey || 'default'}`, JSON.stringify(payload));
  } catch {
    // ignore storage quota error
  }
}

export default function App() {
  useSecurityProtection();

  const [apiUrl] = useState<string>(DEFAULT_API_URL);

  const initialCache = useMemo(() => readCachedRoster('default'), []);
  const [data, setData] = useState<RosterResponse>(() => initialCache || mockRosterData);
  const [activeTab, setActiveTab] = useState<string>(() => (initialCache || mockRosterData).activeTab);
  const [activeTeam, setActiveTeam] = useState<TeamId>(() => getTeamFromTab((initialCache || mockRosterData).activeTab));
  const [isLoading, setIsLoading] = useState<boolean>(() => !initialCache);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const [viewMode, setViewMode] = useState<ViewMode>('roster');
  const [selectedAgentIds, setSelectedAgentIds] = useState<Set<string>>(new Set());
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedLeaderDate, setSelectedLeaderDate] = useState<string>(() =>
    findTodayDateString((initialCache || mockRosterData).dates)
  );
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

  const handleToggleDarkMode = useCallback(() => {
    setIsDarkMode((prev) => !prev);
  }, []);

  // Off Pattern & Days Filter States
  const [selectedOffPattern, setSelectedOffPattern] = useState<string>('ALL');
  const [selectedOffDays, setSelectedOffDays] = useState<Set<string>>(new Set());

  const handleToggleOffDay = useCallback((day: string) => {
    setSelectedOffPattern('ALL');
    setSelectedOffDays((prev) => {
      const next = new Set(prev);
      if (next.has(day)) next.delete(day);
      else next.add(day);
      return next;
    });
  }, []);

  const handleSelectOffPattern = useCallback((pattern: string) => {
    setSelectedOffPattern(pattern);
    setSelectedOffDays(new Set());
  }, []);

  const handleClearOffFilter = useCallback(() => {
    setSelectedOffPattern('ALL');
    setSelectedOffDays(new Set());
  }, []);

  // Core Data Fetcher from Google Apps Script Web App
  const loadData = useCallback(
    async (tabName: string = '', isRefresh: boolean = false) => {
      const targetTab = tabName || activeTab;
      const cachedForTab = !isRefresh && targetTab ? readCachedRoster(targetTab) : null;

      if (cachedForTab) {
        setData(cachedForTab);
        setSelectedLeaderDate(findTodayDateString(cachedForTab.dates));
        setIsLoading(false);
        setIsRefreshing(true);
      } else if (isRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      try {
        const uniqueKey = `live_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
        let url = apiUrl;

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
          const resolvedTab = fetchedData.activeTab || targetTab;
          if (fetchedData.activeTab) {
            setActiveTab(fetchedData.activeTab);
            setActiveTeam(getTeamFromTab(fetchedData.activeTab));
          }
          if (fetchedData.dates && fetchedData.dates.length > 0) {
            setSelectedLeaderDate(findTodayDateString(fetchedData.dates));
          }
          if (resolvedTab) writeCachedRoster(resolvedTab, fetchedData);
          if (!tabName) writeCachedRoster('default', fetchedData);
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

  // Initial load (hydrates from cache immediately if present, then refreshes live)
  useEffect(() => {
    loadData('', Boolean(initialCache));
  }, []);

  const handleSelectTab = useCallback(
    (newTab: string) => {
      setActiveTab(newTab);
      setActiveTeam(getTeamFromTab(newTab));
      loadData(newTab, false);
    },
    [loadData]
  );

  const handleSelectTeam = useCallback(
    (teamId: TeamId) => {
      setActiveTeam(teamId);
      const targetTab = getTabForTeam(teamId, data.tabs);
      setActiveTab(targetTab);
      setSelectedAgentIds(new Set());
      setSearchTerm('');
      setSelectedOffPattern('ALL');
      setSelectedOffDays(new Set());
      loadData(targetTab, false);
    },
    [data.tabs, loadData]
  );

  const handleToggleAgent = useCallback((sfId: string) => {
    setSelectedAgentIds((prev) => {
      const next = new Set(prev);
      if (next.has(sfId)) {
        next.delete(sfId);
      } else {
        next.add(sfId);
      }
      return next;
    });
  }, []);

  const handleClearSelectedAgents = useCallback(() => {
    setSelectedAgentIds(new Set());
  }, []);

  const handleResetFilters = useCallback(() => {
    setSelectedAgentIds(new Set());
    setSearchTerm('');
    setSelectedOffPattern('ALL');
    setSelectedOffDays(new Set());
  }, []);

  const handleRefresh = useCallback(() => {
    loadData(activeTab, true);
  }, [loadData, activeTab]);

  const handleCloseModal = useCallback(() => {
    setModalAgent(null);
  }, []);

  // Memoized filter for instant 0ms response during modal opens, theme flips, and scrolling
  const agentsToDisplay = useMemo(() => {
    const q = searchTerm.toLowerCase().trim();
    const hasSwapSelection = selectedAgentIds.size > 0;
    const hasOffDays = selectedOffDays.size > 0;

    return data.agents.filter((a) => {
      if (hasSwapSelection && !selectedAgentIds.has(a.sfId)) {
        return false;
      }

      if (q) {
        const matchName = a.name.toLowerCase().includes(q);
        const matchId = a.sfId.toLowerCase().includes(q);
        if (!matchName && !matchId) return false;
      }

      if (selectedOffPattern !== 'ALL') {
        const { patternKey } = getAgentOffPattern(a);
        if (patternKey !== selectedOffPattern) return false;
      }

      if (hasOffDays) {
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
  }, [data.agents, selectedAgentIds, searchTerm, selectedOffPattern, selectedOffDays]);

  return (
    <div className="h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#090E1A] text-[#0F172A] dark:text-[#F1F5F9] overflow-hidden font-sans select-none">

      {/* 1. Header Bar with Mode & Dark Toggle */}
      <Header
        tabs={data.tabs}
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        activeTeam={activeTeam}
        onSelectTeam={handleSelectTeam}
        viewMode={viewMode}
        onSelectViewMode={setViewMode}
        onRefresh={handleRefresh}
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
      <main className="flex-1 p-1.5 sm:p-2 overflow-hidden flex flex-col">
        {isLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center bg-white dark:bg-[#0F1624] rounded-tl-[12px] rounded-br-[12px] rounded-tr-[4px] rounded-bl-[4px] border border-[#E2E8F0] dark:border-[#1E293B]">
            <div className="w-6 h-6 border-2 border-[#0284C7] dark:border-[#38BDF8] border-t-transparent rounded-full animate-spin mb-2.5"></div>
            <p className="text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]">
              Loading FFT Schedule...
            </p>
          </div>
        ) : data.agents.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center bg-white dark:bg-[#0F1624] rounded-tl-[12px] rounded-br-[12px] rounded-tr-[4px] rounded-bl-[4px] border border-[#E2E8F0] dark:border-[#1E293B] p-6 text-center">
            <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8] font-medium mb-2.5">
              Unable to reach Google Apps Script or no active agents found in tab &ldquo;{activeTab}&rdquo;.
            </p>
            <button
              onClick={handleRefresh}
              className="px-3.5 py-1.5 bg-[#0284C7] dark:bg-[#0369A1] text-white rounded-tl-[7px] rounded-br-[7px] rounded-tr-[2px] rounded-bl-[2px] text-[11px] font-semibold hover:bg-[#0369A1] dark:hover:bg-[#0284C7] cursor-pointer transition-colors"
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
          onClose={handleCloseModal}
          isDarkMode={isDarkMode}
        />
      )}
    </div>
  );
}
