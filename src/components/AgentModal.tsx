import React, { useEffect, useMemo } from 'react';
import { Agent, ScheduleEntry } from '../types/roster';
import { computeAgentStats, getStatusStyle, DAY_ORDER } from '../utils/rosterUtils';
import { X, Calendar, Clock, UserCheck } from 'lucide-react';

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

  // Group schedule into proper 7-day Sunday to Saturday weeks with leading/trailing padding
  const calendarWeeks = useMemo(() => {
    if (!agent || !agent.schedule || agent.schedule.length === 0) return [];

    const weeks: (ScheduleEntry | null)[][] = [];
    let currentWeek: (ScheduleEntry | null)[] = [];

    // Find the first day of the schedule and pad leading empty days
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

  if (!agent) return null;

  const stats = computeAgentStats(agent);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#171E2B] rounded-xl shadow-2xl max-w-4xl w-full max-h-[92vh] overflow-hidden border border-slate-200 dark:border-[#293446] flex flex-col animate-in fade-in zoom-in-95 duration-150 transition-colors"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-[#293446] px-5 py-3.5 bg-slate-50 dark:bg-[#121722] shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-indigo-800 dark:text-sky-300 bg-indigo-50 dark:bg-[#1C2533] border border-indigo-200 dark:border-[#293446] px-2 py-0.5 rounded font-mono">
                SF ID: {agent.sfId}
              </span>
              <span className="text-xs text-slate-400 dark:text-[#9AA9BB] font-semibold">
                · Agent Profile
              </span>
            </div>
            <h2 className="text-lg font-black text-slate-900 dark:text-[#E8EDF5] mt-0.5 tracking-tight">
              {agent.name}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 bg-white dark:bg-[#171E2B] border border-slate-200 dark:border-[#293446] cursor-pointer shadow-2xs transition"
              title="Close Profile"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          {/* Top Quick Stats */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-[#0E2922] border border-emerald-200 dark:border-[#1B5043] text-center">
              <span className="text-[10px] font-bold text-emerald-800 dark:text-[#3DDAA8] uppercase tracking-wider">
                Working Days
              </span>
              <div className="text-2xl font-black text-emerald-900 dark:text-[#3DDAA8] mt-0.5">
                {stats.workingDays}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#121722] border border-slate-200 dark:border-[#293446] text-center">
              <span className="text-[10px] font-bold text-slate-500 dark:text-[#9AA9BB] uppercase tracking-wider">
                Rest / Off Days
              </span>
              <div className="text-2xl font-black text-slate-800 dark:text-[#E8EDF5] mt-0.5">
                {stats.offDays}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-purple-50 dark:bg-[#291A45] border border-purple-200 dark:border-[#482D78] text-center">
              <span className="text-[10px] font-bold text-purple-800 dark:text-[#C084FC] uppercase tracking-wider">
                Leaves
              </span>
              <div className="text-2xl font-black text-purple-900 dark:text-[#C084FC] mt-0.5">
                {stats.leaveDays}
              </div>
            </div>
          </div>


          {/* Shift Counts Summary */}
          <div>
            <h3 className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-cyan-600 dark:text-[#00d2ff]" />
              <span>Shift Distribution</span>
            </h3>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {Object.keys(stats.statusCounts).map((k) => (
                <div
                  key={k}
                  className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#0e1424] border border-slate-200 dark:border-[#1b2234] text-center"
                >
                  <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase truncate">
                    {k}
                  </div>
                  <div className="text-base font-black text-slate-900 dark:text-white mt-0.5">
                    {stats.statusCounts[k]}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Real 7-Day Weekly Calendar View: Sunday to Saturday */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-cyan-600 dark:text-[#00d2ff]" />
                <span>Monthly Schedule Calendar (Sunday - Saturday)</span>
              </h3>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                7 Days per Week
              </span>
            </div>

            <div className="border border-slate-200 dark:border-[#1b2234] rounded-lg overflow-hidden bg-white dark:bg-[#0b0e17] shadow-2xs">
              {/* Day of Week Header (SUN - SAT) */}
              <div className="grid grid-cols-7 bg-slate-900 dark:bg-[#070a12] text-white text-center py-2 text-[10px] font-black uppercase tracking-wider divide-x divide-slate-800 dark:divide-[#1b2234]">
                {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((d, i) => (
                  <div
                    key={d}
                    className={`${i === 0 ? 'text-amber-400 dark:text-amber-300' : ''}`}
                  >
                    {d}
                  </div>
                ))}
              </div>

              {/* Weekly Calendar Rows */}
              <div className="divide-y divide-slate-100 dark:divide-[#182033]/60">
                {calendarWeeks.map((week, weekIdx) => (
                  <div
                    key={`week-${weekIdx}`}
                    className="grid grid-cols-7 divide-x divide-slate-100 dark:divide-[#182033]/60 bg-white dark:bg-[#0b0e17]"
                  >
                    {week.map((entry, dayIdx) => {
                      if (!entry) {
                        return (
                          <div
                            key={`empty-${weekIdx}-${dayIdx}`}
                            className="p-2 min-h-[64px] bg-slate-50/50 dark:bg-[#070a12]/50"
                          />
                        );
                      }
                      return (
                        <div
                          key={`${entry.date}-${entry.day}`}
                          className="p-2 sm:p-2.5 flex flex-col justify-between min-h-[64px] hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition"
                        >
                          <div className="flex items-center justify-between text-[10px] mb-1">
                            <span className="font-bold text-slate-500 dark:text-slate-400 text-[10px]">
                              {entry.date}
                            </span>
                          </div>
                          <div className="text-center">
                            <span
                              className={`inline-block w-full py-1 px-1 text-[10px] sm:text-[11px] font-bold rounded-md leading-tight ${getStatusStyle(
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
        <div className="px-5 py-3 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-800 text-right shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 text-xs font-bold rounded-md transition cursor-pointer shadow-xs"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

