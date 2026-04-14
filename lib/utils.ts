import { formatDistanceToNow, differenceInDays, parseISO, isToday } from "date-fns";

export interface ShowStatus {
  status: "airing-tonight" | "this-week" | "upcoming" | "tba";
  label: string;
  daysUntil: number;
}

/**
 * Calculate status badge and days until airdate
 */
export function getShowStatus(airdateString: string | null): ShowStatus {
  if (!airdateString) {
    return {
      status: "tba",
      label: "TBA / HIATUS",
      daysUntil: Infinity,
    };
  }

  const airdate = parseISO(airdateString);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  airdate.setHours(0, 0, 0, 0);

  // Check if airing tonight (today)
  if (isToday(airdate)) {
    return {
      status: "airing-tonight",
      label: "AIRING TONIGHT",
      daysUntil: 0,
    };
  }

  // Check if this week (within 7 days)
  const daysUntil = differenceInDays(airdate, today);
  if (daysUntil > 0 && daysUntil <= 7) {
    return {
      status: "this-week",
      label: `THIS WEEK (${daysUntil}d)`,
      daysUntil,
    };
  }

  // Upcoming
  if (daysUntil > 7) {
    return {
      status: "upcoming",
      label: `${formatDistanceToNow(airdate, { addSuffix: true }).toUpperCase()}`,
      daysUntil,
    };
  }

  // Past episode
  return {
    status: "tba",
    label: "PAST",
    daysUntil: Infinity,
  };
}

interface ShowWithAirdate {
  id: number;
  nextAirDate: string | null;
  [key: string]: any;
}

/**
 * Sort shows: soonest first, TBA last
 */
export function sortShowsByAirdate<T extends ShowWithAirdate>(shows: T[]): T[] {
  return shows.sort((a, b) => {
    const statusA = getShowStatus(a.nextAirDate);
    const statusB = getShowStatus(b.nextAirDate);

    // TBA goes to end
    if (statusA.daysUntil === Infinity && statusB.daysUntil === Infinity) {
      return a.id - b.id; // Maintain order for TBA
    }
    if (statusA.daysUntil === Infinity) return 1;
    if (statusB.daysUntil === Infinity) return -1;

    // Sort by days until airdate
    return statusA.daysUntil - statusB.daysUntil;
  });
}
