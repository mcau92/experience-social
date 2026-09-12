import { differenceInCalendarDays, addDays, formatISO } from "date-fns";

export function getExperienceDayCount(startDate: string, endDate: string) {
  return differenceInCalendarDays(new Date(endDate), new Date(startDate)) + 1;
}

export function getExperienceDayDate(startDate: string, dayNumber: number) {
  return formatISO(addDays(new Date(startDate), dayNumber - 1), { representation: "date" });
}

export function isDayNumberInRange(dayNumber: number, startDate: string, endDate: string) {
  return dayNumber >= 1 && dayNumber <= getExperienceDayCount(startDate, endDate);
}
