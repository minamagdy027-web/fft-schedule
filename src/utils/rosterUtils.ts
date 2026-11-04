import { Agent, AgentStats, DateColumn, ShiftStatCount } from '../types/roster';

export const DEFAULT_API_URL = "https://script.google.com/macros/s/AKfycbzZ3kLxy4hoRqacbuZXWhlJipHBssAboaUngFi_zNBul-T0rGnBlaaNEDkVsZENTIaxIw/exec";

/**
 * Comfortable, eye-friendly shift palette with high-luster glass transparent styling.
 * Square/clean rectangular containers with distinct hues for each shift in both dark and light modes.
 */
export function getStatusStyle(status: string, isDark: boolean = false): string {
  const s = String(status || '').trim().toUpperCase();

  if (isDark) {
    // DARK MODE: ALL SHIFT TEXT IS PURE WHITE (text-white) WITH GLASS BACKDROP & HOVER GLOW
    if (s === 'OFF' || s === '') {
      return 'bg-[#1E293B]/80 text-white border border-[#334155]/80 backdrop-blur-xs font-semibold hover:border-[#475569] hover:shadow-[0_0_8px_rgba(71,85,105,0.4)]';
    }
    if (s === '07:00' || s === '7:00') {
      return 'bg-[#1E3A8A]/80 text-white border border-[#3B82F6]/70 backdrop-blur-xs font-semibold hover:border-[#3B82F6] hover:shadow-[0_0_10px_rgba(59,130,246,0.4)]';
    }
    if (s === '08:00' || s === '8:00') {
      return 'bg-[#065F46]/80 text-white border border-[#10B981]/70 backdrop-blur-xs font-semibold hover:border-[#10B981] hover:shadow-[0_0_10px_rgba(16,185,129,0.4)]';
    }
    if (s === '10:00') {
      return 'bg-[#085973]/80 text-white border border-[#0EA5E9]/70 backdrop-blur-xs font-semibold hover:border-[#0EA5E9] hover:shadow-[0_0_10px_rgba(14,165,233,0.4)]';
    }
    if (s === '12:00') {
      return 'bg-[#3730A3]/80 text-white border border-[#6366F1]/70 backdrop-blur-xs font-semibold hover:border-[#6366F1] hover:shadow-[0_0_10px_rgba(99,102,241,0.4)]';
    }
    if (s === '15:00') {
      return 'bg-[#5A450A]/85 text-white border border-[#92700E]/80 backdrop-blur-xs font-semibold hover:border-[#D97706] hover:shadow-[0_0_10px_rgba(217,119,6,0.4)]';
    }
    if (s === '23:00') {
      return 'bg-[#831843]/80 text-white border border-[#EC4899]/70 backdrop-blur-xs font-semibold hover:border-[#EC4899] hover:shadow-[0_0_10px_rgba(236,72,153,0.4)]';
    }
    if (s === '14:00' || s === '16:00' || s === '17:00') {
      return 'bg-[#312E81]/80 text-white border border-[#818CF8]/70 backdrop-blur-xs font-semibold hover:border-[#818CF8] hover:shadow-[0_0_10px_rgba(129,140,248,0.4)]';
    }
    if (s.includes('PH')) {
      return 'bg-[#701A75]/80 text-white border border-[#D946EF]/70 backdrop-blur-xs font-semibold hover:border-[#D946EF] hover:shadow-[0_0_10px_rgba(217,70,239,0.4)]';
    }
    if (s.includes('CASUAL')) {
      return 'bg-[#581C87]/80 text-white border border-[#A855F7]/70 backdrop-blur-xs font-semibold hover:border-[#A855F7] hover:shadow-[0_0_10px_rgba(168,85,247,0.4)]';
    }
    if (s.includes('SICK')) {
      return 'bg-[#1E3A8A]/80 text-white border border-[#3B82F6]/70 backdrop-blur-xs font-semibold hover:border-[#3B82F6] hover:shadow-[0_0_10px_rgba(59,130,246,0.4)]';
    }
    if (s.includes('ANNUAL')) {
      return 'bg-[#581C87]/80 text-white border border-[#A855F7]/70 backdrop-blur-xs font-semibold hover:border-[#A855F7] hover:shadow-[0_0_10px_rgba(168,85,247,0.4)]';
    }
    if (s.includes('UPL')) {
      return 'bg-[#7F1D1D]/80 text-white border border-[#EF4444]/70 backdrop-blur-xs font-semibold hover:border-[#EF4444] hover:shadow-[0_0_10px_rgba(239,68,68,0.4)]';
    }
    return 'bg-[#1E293B]/80 text-white border border-[#334155]/80 backdrop-blur-xs font-semibold hover:border-[#475569] hover:shadow-[0_0_8px_rgba(71,85,105,0.4)]';
  }

  // LIGHT MODE: ALL SHIFT TEXT IS PURE BLACK (text-black) WITH GLASS BACKDROP & HOVER GLOW
  if (s === 'OFF' || s === '') {
    return 'bg-[#EDF0F4]/80 text-black border border-[#CBD5E1] backdrop-blur-xs font-semibold hover:border-[#94A3B8] hover:shadow-[0_0_8px_rgba(203,213,225,0.6)]';
  }
  if (s === '07:00' || s === '7:00') {
    return 'bg-[#DBEAFE]/80 text-black border border-[#93C5FD] backdrop-blur-xs font-semibold hover:border-[#3B82F6] hover:shadow-[0_0_8px_rgba(147,197,253,0.6)]';
  }
  if (s === '08:00' || s === '8:00') {
    return 'bg-[#D1FAE5]/80 text-black border border-[#6EE7B7] backdrop-blur-xs font-semibold hover:border-[#10B981] hover:shadow-[0_0_8px_rgba(110,231,183,0.6)]';
  }
  if (s === '10:00') {
    return 'bg-[#E0F2FE]/80 text-black border border-[#7DD3FC] backdrop-blur-xs font-semibold hover:border-[#0EA5E9] hover:shadow-[0_0_8px_rgba(125,211,252,0.6)]';
  }
  if (s === '12:00') {
    return 'bg-[#E0E7FF]/80 text-black border border-[#A5B4FC] backdrop-blur-xs font-semibold hover:border-[#6366F1] hover:shadow-[0_0_8px_rgba(165,180,252,0.6)]';
  }
  if (s === '15:00') {
    return 'bg-[#FEF3C7]/80 text-black border border-[#FDE047] backdrop-blur-xs font-semibold hover:border-[#D97706] hover:shadow-[0_0_8px_rgba(253,224,71,0.6)]';
  }
  if (s === '23:00') {
    return 'bg-[#FFE4E6]/80 text-black border border-[#FDA4AF] backdrop-blur-xs font-semibold hover:border-[#EC4899] hover:shadow-[0_0_8px_rgba(253,164,175,0.6)]';
  }
  if (s === '14:00' || s === '16:00' || s === '17:00') {
    return 'bg-[#EEF2FF]/80 text-black border border-[#C7D2FE] backdrop-blur-xs font-semibold hover:border-[#818CF8] hover:shadow-[0_0_8px_rgba(199,210,254,0.6)]';
  }
  if (s.includes('PH')) {
    return 'bg-[#FCE7F3]/80 text-black border border-[#FBCFE8] backdrop-blur-xs font-semibold hover:border-[#D946EF] hover:shadow-[0_0_8px_rgba(251,207,232,0.6)]';
  }
  if (s.includes('CASUAL')) {
    return 'bg-[#F3E8FF]/80 text-black border border-[#E9D5FF] backdrop-blur-xs font-semibold hover:border-[#A855F7] hover:shadow-[0_0_8px_rgba(233,213,255,0.6)]';
  }
  if (s.includes('SICK')) {
    return 'bg-[#DBEAFE]/80 text-black border border-[#93C5FD] backdrop-blur-xs font-semibold hover:border-[#3B82F6] hover:shadow-[0_0_8px_rgba(147,197,253,0.6)]';
  }
  if (s.includes('ANNUAL')) {
    return 'bg-[#F3E8FF]/80 text-black border border-[#E9D5FF] backdrop-blur-xs font-semibold hover:border-[#A855F7] hover:shadow-[0_0_8px_rgba(233,213,255,0.6)]';
  }
  if (s.includes('UPL')) {
    return 'bg-[#FEE2E2]/80 text-black border border-[#FCA5A5] backdrop-blur-xs font-semibold hover:border-[#EF4444] hover:shadow-[0_0_8px_rgba(252,165,165,0.6)]';
  }

  return 'bg-[#F1F5F9]/80 text-black border border-[#CBD5E1] backdrop-blur-xs font-semibold hover:border-[#94A3B8] hover:shadow-[0_0_8px_rgba(203,213,225,0.6)]';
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

