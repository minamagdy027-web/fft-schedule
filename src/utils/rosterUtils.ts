import { Agent, AgentStats, DateColumn, ShiftStatCount, TeamId, TeamOption } from '../types/roster';

export const DEFAULT_API_URL = "https://script.google.com/macros/s/AKfycbzZ3kLxy4hoRqacbuZXWhlJipHBssAboaUngFi_zNBul-T0rGnBlaaNEDkVsZENTIaxIw/exec";

/**
 * Comfortable, eye-friendly shift palette with high-luster glass transparent styling.
 * Square/clean rectangular containers with distinct hues for each shift in both dark and light modes.
 */
export function getStatusStyle(status: string, isDark: boolean = false): string {
  const s = String(status || '').trim().toUpperCase();

  if (isDark) {
    // DARK MODE: CRISP TEXT WITH DEEP SATURATED CONTAINERS & BALANCED BORDERS
    if (s === 'OFF' || s === '') {
      return 'bg-[#1E293B] text-slate-200 border border-[#334155] font-bold';
    }
    if (s === '07:00' || s === '7:00') {
      return 'bg-[#1E3A8A] text-slate-100 border border-[#3B82F6] font-bold';
    }
    if (s === '08:00' || s === '8:00') {
      return 'bg-[#064E3B] text-slate-100 border border-[#10B981] font-bold';
    }
    if (s === '10:00') {
      return 'bg-[#0C4A6E] text-slate-100 border border-[#0EA5E9] font-bold';
    }
    if (s === '12:00') {
      return 'bg-[#312E81] text-slate-100 border border-[#6366F1] font-bold';
    }
    if (s === '15:00') {
      return 'bg-[#78350F] text-slate-100 border border-[#F59E0B] font-bold';
    }
    if (s === '23:00') {
      return 'bg-[#881337] text-slate-100 border border-[#F43F5E] font-bold';
    }
    if (s === '14:00' || s === '16:00' || s === '17:00') {
      return 'bg-[#312E81] text-slate-100 border border-[#818CF8] font-bold';
    }
    if (s.includes('PH')) {
      return 'bg-[#701A75] text-slate-100 border border-[#E879F9] font-bold';
    }
    if (s.includes('CASUAL')) {
      return 'bg-[#581C87] text-slate-100 border border-[#A855F7] font-bold';
    }
    if (s.includes('SICK')) {
      return 'bg-[#1E3A8A] text-slate-100 border border-[#3B82F6] font-bold';
    }
    if (s.includes('ANNUAL')) {
      return 'bg-[#581C87] text-slate-100 border border-[#A855F7] font-bold';
    }
    if (s.includes('UPL')) {
      return 'bg-[#7F1D1D] text-slate-100 border border-[#EF4444] font-bold';
    }
    return 'bg-[#1E293B] text-slate-200 border border-[#334155] font-bold';
  }

  // WHITE MODE: SLATE-900 BOLD TEXT WITH DEEP SATURATED CONTAINERS & BALANCED BORDERS (SLIGHTLY SOFTER CONTRAST)
  if (s === 'OFF' || s === '') {
    return 'bg-[#E2E8F0] text-slate-800 border border-[#CBD5E1] font-bold';
  }
  if (s === '07:00' || s === '7:00') {
    return 'bg-[#BFDBFE] text-slate-900 border border-[#3B82F6] font-bold';
  }
  if (s === '08:00' || s === '8:00') {
    return 'bg-[#A7F3D0] text-slate-900 border border-[#10B981] font-bold';
  }
  if (s === '10:00') {
    return 'bg-[#BAE6FD] text-slate-900 border border-[#0EA5E9] font-bold';
  }
  if (s === '12:00') {
    return 'bg-[#C7D2FE] text-slate-900 border border-[#6366F1] font-bold';
  }
  if (s === '15:00') {
    return 'bg-[#FDE68A] text-slate-900 border border-[#F59E0B] font-bold';
  }
  if (s === '23:00') {
    return 'bg-[#FECDD3] text-slate-900 border border-[#F43F5E] font-bold';
  }
  if (s === '14:00' || s === '16:00' || s === '17:00') {
    return 'bg-[#C7D2FE] text-slate-900 border border-[#6366F1] font-bold';
  }
  if (s.includes('PH')) {
    return 'bg-[#FBCFE8] text-slate-900 border border-[#EC4899] font-bold';
  }
  if (s.includes('CASUAL')) {
    return 'bg-[#E9D5FF] text-slate-900 border border-[#A855F7] font-bold';
  }
  if (s.includes('SICK')) {
    return 'bg-[#BFDBFE] text-slate-900 border border-[#3B82F6] font-bold';
  }
  if (s.includes('ANNUAL')) {
    return 'bg-[#E9D5FF] text-slate-900 border border-[#A855F7] font-bold';
  }
  if (s.includes('UPL')) {
    return 'bg-[#FECACA] text-slate-900 border border-[#EF4444] font-bold';
  }

  return 'bg-[#E2E8F0] text-slate-800 border border-[#CBD5E1] font-bold';
}



/**
 * Determine shift category for high-level summaries
 */
export function getShiftCategory(status: string): 'off' | 'leave' | 'shift' {
  const s = String(status || '').trim().toUpperCase();
  if (s === 'OFF' || !s) return 'off';
  if (
    s.includes('PH') ||
    s.includes('CASUAL') ||
    s.includes('SICK') ||
    s.includes('ANNUAL') ||
    s.includes('UPL') ||
    s.includes('LEAVE')
  ) {
    return 'leave';
  }
  return 'shift';
}

/**
 * Compute aggregate statistics for an agent
 */
export function computeAgentStats(agent: Agent): AgentStats {
  const counts: ShiftStatCount = {};
  let workingDays = 0;
  let offDays = 0;
  let leaveDays = 0;

  agent.schedule.forEach((s) => {
    const rawStatus = (s.status || 'OFF').trim().toUpperCase();
    counts[rawStatus] = (counts[rawStatus] || 0) + 1;

    const cat = getShiftCategory(rawStatus);
    if (cat === 'shift') workingDays++;
    else if (cat === 'off') offDays++;
    else if (cat === 'leave') leaveDays++;
  });

  return {
    totalDays: agent.schedule.length,
    workingDays,
    offDays,
    leaveDays,
    statusCounts: counts,
  };
}

export const DAY_ORDER = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/**
 * Formats full agent name to show only the first three names as requested
 * (e.g. "Osama Mohamed Sief Eleslam Abdelaziz" -> "Osama Mohamed Sief")
 */
export function formatThreeNames(fullName: string): string {
  if (!fullName) return '';
  const parts = fullName.trim().split(/\s+/);
  return parts.slice(0, 3).join(' ');
}

/**
 * Calculate recurring weekly off pattern for an agent (e.g. "Fri - Sat", "Sat - Sun", "Sun - Mon")
 */
export function getAgentOffPattern(agent: Agent): {
  recurringDays: string[];
  allOffDays: string[];
  patternKey: string;
  patternLabel: string;
} {
  const dayCounts: Record<string, number> = {};
  const allDays = new Set<string>();

  agent.schedule.forEach((s) => {
    const st = (s.status || '').trim().toUpperCase();
    if (st === 'OFF') {
      const day = s.day;
      dayCounts[day] = (dayCounts[day] || 0) + 1;
      allDays.add(day);
    }
  });

  // Recurring days off (off at least 2 times in the month)
  const recurring = Object.keys(dayCounts)
    .filter((d) => dayCounts[d] >= 2)
    .sort((a, b) => DAY_ORDER.indexOf(a) - DAY_ORDER.indexOf(b));

  let label = 'Custom Off';
  let key = 'custom';

  if (recurring.length >= 2) {
    const shortNames = recurring.map((d) => d.substring(0, 3));
    key = shortNames.join(' - ');
    label = `${shortNames.join(' & ')} Off`;
  } else if (recurring.length === 1) {
    const short = recurring[0].substring(0, 3);
    key = short;
    label = `${short} Off`;
  }

  return {
    recurringDays: recurring,
    allOffDays: Array.from(allDays),
    patternKey: key,
    patternLabel: label,
  };
}

/**
 * Intelligently find today's date string matching the DateColumn array.
 */
export function findTodayDateString(dates: DateColumn[]): string {
  if (!dates || dates.length === 0) return '1';

  const today = new Date();
  const dayNum = today.getDate().toString();
  const dayNumPadded = today.getDate() < 10 ? `0${today.getDate()}` : `${today.getDate()}`;

  // 1. Exact numeric match ("4", "04")
  const exact = dates.find((d) => d.date === dayNum || d.date === dayNumPadded);
  if (exact) return exact.date;

  // 2. Prefix match ("4-Nov", "04-Nov", "4-Nov-26")
  const prefix = dates.find((d) => {
    const s = String(d.date || '').trim();
    return s.startsWith(`${dayNum}-`) || s.startsWith(`${dayNumPadded}-`) || s === dayNum;
  });
  if (prefix) return prefix.date;

  // 3. Compare numeric day extracted from date string (e.g. "4-Nov" -> 4)
  const parsed = dates.find((d) => {
    const firstPart = String(d.date || '').split('-')[0].trim();
    return parseInt(firstPart, 10) === today.getDate();
  });
  if (parsed) return parsed.date;

  // Fallback to first date available
  return dates[0].date;
}

export const TEAMS: TeamOption[] = [
  { id: 'online', name: 'Online Team', shortName: 'Online', icon: '', description: 'Main Operation Roster' },
  { id: 'adm', name: 'ADM Team', shortName: 'ADM', icon: '', description: 'Administration Roster' },
  { id: 'qm', name: 'QM Team', shortName: 'QM', icon: '', description: 'Quality Management Roster' },
  { id: 'ac', name: 'AC Team', shortName: 'AC', icon: '', description: 'AC Operation Roster' },
];

export function getTabForTeam(teamId: TeamId, availableTabs: string[]): string {
  if (!availableTabs || availableTabs.length === 0) return 'Nov-26';

  if (teamId === 'adm') {
    const match = availableTabs.find(
      (t) => t.toLowerCase().includes('adm') || t.includes('(1)')
    );
    if (match) return match;
    return availableTabs[1] || availableTabs[0];
  }
  if (teamId === 'qm') {
    const match = availableTabs.find(
      (t) => t.toLowerCase().includes('qm') || t.includes('(2)')
    );
    if (match) return match;
    return availableTabs[2] || availableTabs[0];
  }
  if (teamId === 'ac') {
    const match = availableTabs.find(
      (t) => t.toLowerCase().includes('ac') || t.includes('(3)')
    );
    if (match) return match;
    return availableTabs[3] || availableTabs[0];
  }
  // Online Team (Main)
  const main = availableTabs.find(
    (t) =>
      t.toLowerCase().includes('online') ||
      (!t.includes('(') &&
        !t.toLowerCase().includes('adm') &&
        !t.toLowerCase().includes('qm') &&
        !t.toLowerCase().includes('ac'))
  );
  return main || availableTabs[0];
}

export function getTeamFromTab(tabName: string): TeamId {
  const lower = String(tabName || '').toLowerCase();
  if (lower.includes('adm') || tabName.includes('(1)')) return 'adm';
  if (lower.includes('qm') || tabName.includes('(2)')) return 'qm';
  if (lower.includes('ac') || tabName.includes('(3)')) return 'ac';
  return 'online';
}

