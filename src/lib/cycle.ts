// Rules for the verification cycle. Used by both the server actions and the screens.

const CYCLE_YEARS = 3;

type CycleHolder = {
  distributedYears?: number[];
  verificationCycle?: {
    endDate?: string | Date;
    extraYear?: boolean;
  } | null;
};

const hijriCalendar = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { year: "numeric", month: "numeric", timeZone: "UTC" });
const SHABAN = 8; // The month before Ramzan
const HIJRI_OFFSET = 579; // Ramzan 1447 was in 2026

// The number of the Ramzan a ration given on this date counts for, as stored in distributedYears.
// It is the calendar year, but moves on early when Sha'ban starts before 1 January. From December
// 2030 Ramzan runs across New Year, and the calendar year alone would split it in two.
// Ramzan of 26 Dec 2030 to 23 Jan 2031 is 2031. UTC, so it changes together with the queue day.
export function getRationYear(date = new Date()) {
  const parts = hijriCalendar.formatToParts(date);
  const read = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  const ramzan = read("year") + HIJRI_OFFSET - (read("month") >= SHABAN ? 0 : 1);
  return Math.max(date.getUTCFullYear(), ramzan);
}

// Ramzan moves about 11 days earlier each year. Taking off 15 days per year (45 for a
// full cycle) ends the cycle just before the Ramzan that follows the last allowed one.
function addRamzanYears(date: string | Date, years: number) {
  const result = new Date(date);
  result.setFullYear(result.getFullYear() + years);
  result.setDate(result.getDate() - 15 * years);
  return result;
}

export const getCycleEnd = (start: string | Date) => addRamzanYears(start, CYCLE_YEARS);
export const getExtraYearEnd = (end: string | Date) => addRamzanYears(end, 1);

// 3 rations per verification, or 4 when a super admin allowed one more year
export const getRationLimit = (b: CycleHolder) => CYCLE_YEARS + (b.verificationCycle?.extraYear ? 1 : 0);

// One extra year only helps a family that has taken 3 rations or fewer
export const canUseExtraYear = (b: CycleHolder) => (b.distributedYears || []).length <= CYCLE_YEARS;

// The end date alone is not enough: a family registered late in Ramzan is still inside
// its dates when the 4th one begins. Years imported from the old Excel records count too.
// distributedYears is emptied at each re-verification, so it holds only the current cycle.
export function needsReverification(b: CycleHolder) {
  const endDate = b.verificationCycle?.endDate;
  if (endDate && new Date() > new Date(endDate)) return true;
  return (b.distributedYears || []).length >= getRationLimit(b);
}

// The same rule as needsReverification, as a database filter.
// "distributedYears.2 exists" means at least 3 rations were taken.
export const reverificationDueFilter = () => ({
  $or: [
    { "verificationCycle.endDate": { $lt: new Date() } },
    { "verificationCycle.extraYear": { $ne: true }, [`distributedYears.${CYCLE_YEARS - 1}`]: { $exists: true } },
    { [`distributedYears.${CYCLE_YEARS}`]: { $exists: true } },
  ],
});
