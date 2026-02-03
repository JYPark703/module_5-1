// Date utility functions with Korean localization

import { Schedule } from '@/types/schedule';

// Korean day names
const KOREAN_DAYS = ['일', '월', '화', '수', '목', '금', '토'];
const KOREAN_FULL_DAYS = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];

/**
 * Format date as "2024년 1월 15일"
 */
export function formatDateKorean(date: Date): string {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  return `${year}년 ${month}월 ${day}일`;
}

/**
 * Format date as "2024년 1월 15일 (월)"
 */
export function formatDateWithDay(date: Date): string {
  const dayOfWeek = KOREAN_DAYS[date.getDay()];
  return `${formatDateKorean(date)} (${dayOfWeek})`;
}

/**
 * Format day of week as "월요일"
 */
export function formatDayOfWeek(date: Date): string {
  return KOREAN_FULL_DAYS[date.getDay()];
}

/**
 * Check if date is today
 */
export function isToday(date: Date): boolean {
  const today = new Date();
  return isSameDay(date, today);
}

/**
 * Compare if two dates are the same day
 */
export function isSameDay(date1: Date, date2: Date): boolean {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
}

/**
 * Check if date is a Sunday
 */
export function isSunday(date: Date): boolean {
  return date.getDay() === 0;
}

/**
 * Check if date is a Saturday
 */
export function isSaturday(date: Date): boolean {
  return date.getDay() === 6;
}

/**
 * Get the color class for a date based on day of week
 * Sunday: red, Saturday: blue, others: default
 */
export function getDateColorClass(date: Date): string {
  if (isSunday(date)) return 'text-red-600';
  if (isSaturday(date)) return 'text-blue-600';
  return 'text-gray-700';
}

/**
 * Group schedules by date
 * Returns a Map where keys are date strings (YYYY-MM-DD) and values are arrays of schedules
 */
export function groupSchedulesByDate(schedules: Schedule[]): Map<string, Schedule[]> {
  const groups = new Map<string, Schedule[]>();

  // Sort schedules by date first
  const sortedSchedules = [...schedules].sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  sortedSchedules.forEach((schedule) => {
    const dateKey = schedule.date;
    const existing = groups.get(dateKey) || [];
    groups.set(dateKey, [...existing, schedule]);
  });

  // Sort schedules within each date by start_time (nulls last)
  groups.forEach((dateSchedules, dateKey) => {
    dateSchedules.sort((a, b) => {
      if (!a.start_time && !b.start_time) return 0;
      if (!a.start_time) return 1;
      if (!b.start_time) return -1;
      return a.start_time.localeCompare(b.start_time);
    });
    groups.set(dateKey, dateSchedules);
  });

  return groups;
}

/**
 * Parse date string (YYYY-MM-DD) to Date object
 */
export function parseDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/**
 * Format Date object to string (YYYY-MM-DD)
 */
export function formatDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Get start of day
 */
export function startOfDay(date: Date): Date {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
}

/**
 * Get end of day
 */
export function endOfDay(date: Date): Date {
  const result = new Date(date);
  result.setHours(23, 59, 59, 999);
  return result;
}

/**
 * Get start of week (Sunday)
 */
export function startOfWeek(date: Date): Date {
  const result = new Date(date);
  const day = result.getDay();
  result.setDate(result.getDate() - day);
  result.setHours(0, 0, 0, 0);
  return result;
}

/**
 * Get end of week (Saturday)
 */
export function endOfWeek(date: Date): Date {
  const result = new Date(date);
  const day = result.getDay();
  result.setDate(result.getDate() + (6 - day));
  result.setHours(23, 59, 59, 999);
  return result;
}

/**
 * Get start of month
 */
export function startOfMonth(date: Date): Date {
  const result = new Date(date.getFullYear(), date.getMonth(), 1);
  result.setHours(0, 0, 0, 0);
  return result;
}

/**
 * Get end of month
 */
export function endOfMonth(date: Date): Date {
  const result = new Date(date.getFullYear(), date.getMonth() + 1, 0);
  result.setHours(23, 59, 59, 999);
  return result;
}

/**
 * Check if date is within range
 */
export function isDateInRange(
  date: Date,
  startDate: Date | null,
  endDate: Date | null
): boolean {
  if (!startDate && !endDate) return true;

  const dateTime = startOfDay(date).getTime();

  if (startDate && !endDate) {
    return dateTime >= startOfDay(startDate).getTime();
  }

  if (!startDate && endDate) {
    return dateTime <= endOfDay(endDate).getTime();
  }

  return (
    dateTime >= startOfDay(startDate!).getTime() &&
    dateTime <= endOfDay(endDate!).getTime()
  );
}

/**
 * Format time string (HH:MM:SS) to display format (HH:MM)
 */
export function formatTimeDisplay(timeStr: string | null): string {
  if (!timeStr) return '';
  return timeStr.substring(0, 5);
}

// ============================================
// Calendar utility functions
// ============================================

/**
 * Get the first day of month (0=Sunday, 6=Saturday)
 */
export function getFirstDayOfMonth(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

/**
 * Get the number of days in a month
 */
export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

/**
 * Calculate number of weeks needed to display a month
 * @param year - Full year (e.g., 2024)
 * @param month - Month (0-indexed, 0=January)
 * @returns Number of weeks (5 or 6)
 */
export function getWeeksInMonth(year: number, month: number): number {
  const firstDay = getFirstDayOfMonth(year, month);
  const daysInMonth = getDaysInMonth(year, month);
  const totalCells = firstDay + daysInMonth;
  return Math.ceil(totalCells / 7);
}

/**
 * Generate calendar grid for a month
 * Returns array of weeks, each week is array of 7 Date objects
 * Includes dates from previous/next month to fill the grid
 * @param year - Full year (e.g., 2024)
 * @param month - Month (0-indexed, 0=January)
 * @returns 2D array of Date objects representing the calendar grid
 */
export function getMonthCalendar(year: number, month: number): Date[][] {
  const weeks: Date[][] = [];
  const firstDayOfMonth = getFirstDayOfMonth(year, month);
  const daysInMonth = getDaysInMonth(year, month);
  const weeksNeeded = getWeeksInMonth(year, month);

  // Calculate starting date (might be from previous month)
  const startDate = new Date(year, month, 1 - firstDayOfMonth);

  let currentDate = new Date(startDate);

  for (let week = 0; week < weeksNeeded; week++) {
    const weekDates: Date[] = [];
    for (let day = 0; day < 7; day++) {
      weekDates.push(new Date(currentDate));
      currentDate.setDate(currentDate.getDate() + 1);
    }
    weeks.push(weekDates);
  }

  return weeks;
}

/**
 * Check if a date belongs to the specified month
 */
export function isCurrentMonth(date: Date, year: number, month: number): boolean {
  return date.getFullYear() === year && date.getMonth() === month;
}

/**
 * Format month as Korean string (e.g., "2024년 1월")
 */
export function formatMonthKorean(year: number, month: number): string {
  return `${year}년 ${month + 1}월`;
}

/**
 * Get previous month
 * @returns Object with year and month (0-indexed)
 */
export function getPreviousMonth(year: number, month: number): { year: number; month: number } {
  if (month === 0) {
    return { year: year - 1, month: 11 };
  }
  return { year, month: month - 1 };
}

/**
 * Get next month
 * @returns Object with year and month (0-indexed)
 */
export function getNextMonth(year: number, month: number): { year: number; month: number } {
  if (month === 11) {
    return { year: year + 1, month: 0 };
  }
  return { year, month: month + 1 };
}
