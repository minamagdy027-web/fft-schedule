import React, { useEffect, useMemo } from 'react';
import { Agent, ScheduleEntry } from '../types/roster';
import { computeAgentStats, getStatusStyle, DAY_ORDER } from '../utils/rosterUtils';
import { X, Calendar, Clock } from 'lucide-react';

interface AgentModalProps {
  agent: Agent | null;
  onClose: () => void;
  isDarkMode?: boolean;
}

export const AgentModal: React.FC<AgentModalProps> = ({
  agent,
  onClose,
  isDarkMode = false,
}) => {
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const calendarWeeks = useMemo(() => {
    if (!agent || !agent.schedule || agent.schedule.length === 0) return [];

    const weeks: (ScheduleEntry | null)[][] = [];
    let currentWeek: (ScheduleEntry | null)[] = [];

    const firstDay = agent.schedule[0].day;
    const firstDayIndex = DAY_ORDER.findIndex(
      (d) => d.toLowerCase() === firstDay.toLowerCase()
    );
    const leadingPad = firstDayIndex >= 0 ? firstDayIndex : 0;

    for (let i = 0; i < leadingPad; i++) {
      currentWeek.push(null);
    }

    agent.schedule.forEach((entry) => {
      currentWeek.push(entry);
      if (currentWeek.length === 7) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
    });

    if (currentWeek.length > 0) {
      while (currentWeek.length < 7) {
        currentWeek.push(null);
      }
      weeks.push(currentWeek);
    }

    return weeks;
  }, [agent]);

  const stats = useMemo(
    () => (agent ? computeAgentStats(agent) : null),
    [agent]
  );

  const sortedStatusKeys = useMemo(() => {
    if (!stats) return [];
    return Object.keys(stats.statusCounts).sort((a, b) => {
      if (a === 'OFF') return 1;
      if (b === 'OFF') return -1;
      return a.localeCompare(b);
    });
  }, [stats]);

  if (!agent || !stats) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#090E1A]/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#0F1624] rounded-tl-[14px] rounded-br-[14px] rounded-tr-[4px] rounded-bl-[4px] shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden border border-[#E2E8F0] dark:border-[#1E293B] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E2E8F0] dark:border-[#1E293B] px-4 py-3 bg-[#F8FAFC] dark:bg-[#0B111D] shrink-0">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
              <span className="font-mono font-bold text-[#0284C7] dark:text-[#38BDF8]">
                SF ID {agent.sfId}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-medium">Agent Profile</span>
            </div>
            <h2 className="font-display text-[15px] font-bold text-[#0F172A] dark:text-[#F8FAFC] mt-0.5 tracking-tight">
              {agent.name}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-tl-[7px] rounded-br-[7px] rounded-tr-[2px] rounded-bl-[2px] text-[#64748B] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] bg-white dark:bg-[#141D2E] border border-[#E2E8F0] dark:border-[#1E293B] cursor-pointer transition-colors"
            title="Close Profile"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-4 overflow-y-auto space-y-4">
          {/* Calm Quick Stats */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="p-2.5 rounded-tl-[10px] rounded-br-[10px] rounded-tr-[3px] rounded-bl-[3px] bg-[#F0F9FF] dark:bg-[#0D2137] border border-[#BAE6FD] dark:border-[#1A3B5C] text-center">
              <span className="text-[10px] font-semibold text-[#0369A1] dark:text-[#7DD3FC]">
                Working Days
              </span>
              <div className="font-mono text-xl font-bold text-[#0369A1] dark:text-[#E0F2FE] mt-0.5">
                {stats.workingDays}
              </div>
            </div>
            <div className="p-2.5 rounded-tl-[10px] rounded-br-[10px] rounded-tr-[3px] rounded-bl-[3px] bg-[#F8FAFC] dark:bg-[#141D2E] border border-[#E2E8F0] dark:border-[#1E293B] text-center">
              <span className="text-[10px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
                Rest / Off Days
              </span>
              <div className="font-mono text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC] mt-0.5">
                {stats.offDays}
              </div>
            </div>
            <div className="p-2.5 rounded-tl-[10px] rounded-br-[10px] rounded-tr-[3px] rounded-bl-[3px] bg-[#F5F3FF] dark:bg-[#1D1635] border border-[#DDD6FE] dark:border-[#362961] text-center">
              <span className="text-[10px] font-semibold text-[#6D28D9] dark:text-[#C4B5FD]">
                Leaves
              </span>
              <div className="font-mono text-xl font-bold text-[#6D28D9] dark:text-[#EDE9FE] mt-0.5">
                {stats.leaveDays}
              </div>
            </div>
          </div>

          {/* Shift Counts Summary */}
          <div>
            <h3 className="text-[11px] font-bold text-[#334155] dark:text-[#CBD5E1] mb-2 flex items-center gap-1.5">
              <Clock className="w-3 h-3 text-[#0284C7] dark:text-[#38BDF8]" />
              <span>Shift Distribution</span>
            </h3>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
              {sortedStatusKeys.map((k) => (
                <div
                  key={k}
                  className="p-2 rounded-tl-[9px] rounded-br-[9px] rounded-tr-[3px] rounded-bl-[3px] bg-[#F8FAFC] dark:bg-[#0B111D] border border-[#E2E8F0] dark:border-[#1E293B] text-center flex flex-col items-center justify-center gap-1"
                >
                  <span
                    className={`inline-flex items-center justify-center px-2 h-[20px] text-[10px] font-mono leading-none ${getStatusStyle(
                      k,
                      isDarkMode
                    )}`}
                  >
                    {k}
                  </span>
                  <div className="font-mono text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    {stats.statusCounts[k]}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 7-Day Weekly Calendar View: Sunday to Saturday */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-[11px] font-bold text-[#334155] dark:text-[#CBD5E1] flex items-center gap-1.5">
                <Calendar className="w-3 h-3 text-[#0284C7] dark:text-[#38BDF8]" />
                <span>Monthly Schedule Calendar</span>
              </h3>
              <span className="text-[10px] text-[#64748B] dark:text-[#94A3B8] font-medium">
                Sunday – Saturday
              </span>
            </div>

            <div className="border border-[#E2E8F0] dark:border-[#1E293B] rounded-tl-[10px] rounded-br-[10px] rounded-tr-[3px] rounded-bl-[3px] overflow-hidden bg-white dark:bg-[#0F1624]">
              {/* Day of Week Header */}
              <div className="grid grid-cols-7 bg-[#F8FAFC] dark:bg-[#0B111D] text-[#64748B] dark:text-[#94A3B8] text-center py-1.5 text-[10px] font-bold border-b border-[#E2E8F0] dark:border-[#1E293B] divide-x divide-[#E2E8F0] dark:divide-[#1E293B]">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d, i) => (
                  <div
                    key={d}
                    className={`${i === 0 ? 'text-[#0284C7] dark:text-[#7DD3FC]' : ''}`}
                  >
                    {d}
                  </div>
                ))}
              </div>

              {/* Weekly Calendar Rows */}
              <div className="divide-y divide-[#F1F5F9] dark:divide-[#162030]">
                {calendarWeeks.map((week, weekIdx) => (
                  <div
                    key={`week-${weekIdx}`}
                    className="grid grid-cols-7 divide-x divide-[#F1F5F9] dark:divide-[#162030] bg-white dark:bg-[#0F1624]"
                  >
                    {week.map((entry, dayIdx) => {
                      if (!entry) {
                        return (
                          <div
                            key={`empty-${weekIdx}-${dayIdx}`}
                            className="p-1.5 min-h-[50px] bg-[#F8FAFC] dark:bg-[#0B111D]/60"
                          />
                        );
                      }
                      return (
                        <div
                          key={`${entry.date}-${entry.day}`}
                          className="p-1.5 flex flex-col justify-between min-h-[50px]"
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-mono font-semibold text-[#64748B] dark:text-[#94A3B8] text-[9.5px]">
                              {entry.date}
                            </span>
                          </div>
                          <div className="text-center">
                            <span
                              className={`inline-flex items-center justify-center w-full h-[22px] px-1 font-mono text-[10px] leading-none ${getStatusStyle(
                                entry.status,
                                isDarkMode
                              )}`}
                            >
                              {entry.status}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 bg-[#F8FAFC] dark:bg-[#0B111D] border-t border-[#E2E8F0] dark:border-[#1E293B] text-right shrink-0">
          <button
            onClick={onClose}
            className="px-3.5 py-1 bg-[#0284C7] hover:bg-[#0369A1] text-white text-[11px] font-semibold rounded-tl-[7px] rounded-br-[7px] rounded-tr-[2px] rounded-bl-[2px] transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
