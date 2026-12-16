import { Agent, AgentStats, DateColumn, ShiftStatCount, TeamId, TeamOption } from '../types/roster';

export const DEFAULT_API_URL = "https://script.google.com/macros/s/AKfycbzZ3kLxy4hoRqacbuZXWhlJipHBssAboaUngFi_zNBul-T0rGnBlaaNEDkVsZENTIaxIw/exec";

const statusStyleCache = new Map<string, string>();

/**
 * Crisp Mint Leaf Shift & Leave System (O(1) cached):
 * - Matches the exact crisp shift, OFF, and leave color clarity & bold font from the reference
 *   while preserving the sculpted Mint Leaf contour across every tile.
 */
export function getStatusStyle(status: string, isDark: boolean = false): string {
  const s = String(status || '').trim().toUpperCase();
  const cacheKey = `${isDark ? '1' : '0'}:${s}`;
  const cached = statusStyleCache.get(cacheKey);
  if (cached) return cached;

  const leafShape = 'rounded-tl-[7px] rounded-br-[7px] rounded-tr-[2px] rounded-bl-[2px] border font-bold';
  let result: string;

  if (isDark) {
    // DARK MODE: Crisp saturated jewel tones with bright high-contrast ink
    if (s === 'OFF' || s === '') {
      result = `${leafShape} bg-[#182338] text-[#CBD5E1] border-[#2C3E5E]`;
    } else if (s === '07:00' || s === '7:00') {
      result = `${leafShape} bg-[#16427A] text-[#EFF6FF] border-[#3B82F6]/70`;
    } else if (s === '08:00' || s === '8:00') {
      result = `${leafShape} bg-[#065F46] text-[#ECFDF5] border-[#10B981]/75`;
    } else if (s === '10:00') {
      result = `${leafShape} bg-[#0F5E74] text-[#ECFEFF] border-[#06B6D4]/75`;
    } else if (s === '12:00') {
      result = `${leafShape} bg-[#3730A3] text-[#EEF2FF] border-[#6366F1]/75`;
    } else if (s === '15:00') {
      result = `${leafShape} bg-[#78350F] text-[#FEF3C7] border-[#D97706]/80`;
    } else if (s === '22:00' || s === '23:00') {
      result = `${leafShape} bg-[#7F1D3A] text-[#FFE4E6] border-[#FB7185]/70`;
    } else if (s === '14:00' || s === '16:00' || s === '17:00') {
      result = `${leafShape} bg-[#7C2D12] text-[#FFEDD5] border-[#FB923C]/75`;
    } else if (s.includes('ANNUAL')) {
      result = `${leafShape} bg-[#5B21B6] text-[#FAF5FF] border-[#A78BFA]/75`;
    } else if (s.includes('CASUAL')) {
      result = `${leafShape} bg-[#6B21A8] text-[#FAF5FF] border-[#C084FC]/75`;
    } else if (s.includes('PH')) {
      result = `${leafShape} bg-[#713F12] text-[#FEF9C3] border-[#FACC15]/75`;
    } else if (s.includes('SICK')) {
      result = `${leafShape} bg-[#1D4ED8] text-[#EFF6FF] border-[#60A5FA]/80`;
    } else if (s.includes('UPL')) {
      result = `${leafShape} bg-[#991B1B] text-[#FEF2F2] border-[#F87171]/75`;
    } else if (s.includes('LEAVE')) {
      result = `${leafShape} bg-[#6D28D9] text-[#F5F3FF] border-[#A78BFA]/75`;
    } else {
      result = `${leafShape} bg-[#1E293B] text-[#F1F5F9] border-[#475569]`;
    }
  } else {
    // WHITE MODE: Clean pastel fills with razor-sharp dark ink
    if (s === 'OFF' || s === '') {
      result = `${leafShape} bg-[#E5ECF4] text-[#334155] border-[#CBD5E1]`;
    } else if (s === '07:00' || s === '7:00') {
      result = `${leafShape} bg-[#BAE6FD] text-[#0C4A6E] border-[#7DD3FC]`;
    } else if (s === '08:00' || s === '8:00') {
      result = `${leafShape} bg-[#A7F3D0] text-[#064E3B] border-[#6EE7B7]`;
    } else if (s === '10:00') {
      result = `${leafShape} bg-[#A5F3FC] text-[#164E63] border-[#67E8F9]`;
    } else if (s === '12:00') {
      result = `${leafShape} bg-[#C7D2FE] text-[#1E1B4B] border-[#A5B4FC]`;
    } else if (s === '15:00') {
      result = `${leafShape} bg-[#FDE68A] text-[#451A03] border-[#FCD34D]`;
    } else if (s === '22:00' || s === '23:00') {
      result = `${leafShape} bg-[#FECDD3] text-[#881337] border-[#FDA4AF]`;
    } else if (s === '14:00' || s === '16:00' || s === '17:00') {
      result = `${leafShape} bg-[#FED7AA] text-[#7C2D12] border-[#FDBA74]`;
    } else if (s.includes('ANNUAL')) {
      result = `${leafShape} bg-[#E9D5FF] text-[#3B0764] border-[#C084FC]`;
    } else if (s.includes('CASUAL')) {
      result = `${leafShape} bg-[#F3E8FF] text-[#581C87] border-[#D8B4FE]`;
    } else if (s.includes('PH')) {
      result = `${leafShape} bg-[#FEF08A] text-[#713F12] border-[#FDE047]`;
    } else if (s.includes('SICK')) {
      result = `${leafShape} bg-[#BFDBFE] text-[#1E3A8A] border-[#60A5FA]`;
    } else if (s.includes('UPL')) {
      result = `${leafShape} bg-[#FECACA] text-[#7F1D1D] border-[#FCA5A5]`;
    } else if (s.includes('LEAVE')) {
      result = `${leafShape} bg-[#DDD6FE] text-[#4C1D95] border-[#C4B5FD]`;
    } else {
      result = `${leafShape} bg-[#E0F2FE] text-[#0C4A6E] border-[#7DD3FC]`;
    }
  }

  statusStyleCache.set(cacheKey, result);
  return result;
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
 * Formats full agent name to show only the first and last name
 * (e.g. "Osama Mohamed Sief Eleslam Abdelaziz" -> "Osama Abdelaziz")
 */
export function formatFirstAndLastName(fullName: string): string {
  if (!fullName) return '';
  const parts = fullName.trim().split(/\s+/);
  if (parts.length <= 2) return parts.join(' ');
  return `${parts[0]} ${parts[parts.length - 1]}`;
}

/**
 * Formats full agent name to show only the first three names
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

