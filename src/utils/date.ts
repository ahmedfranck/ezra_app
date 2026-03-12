const MS_PER_DAY = 1000 * 60 * 60 * 24;

const splitDateKey = (dateKey: string): [number, number, number] => {
  const [year, month, day] = dateKey.split("-").map(Number);
  return [year, month, day];
};

const dateKeyToUtc = (dateKey: string): number => {
  const [year, month, day] = splitDateKey(dateKey);
  return Date.UTC(year, month - 1, day);
};

export const dateKeyFromDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const nowDateKey = (): string => dateKeyFromDate(new Date());

export const daysBetweenDateKeys = (fromDateKey: string, toDateKey: string): number => {
  const diff = dateKeyToUtc(toDateKey) - dateKeyToUtc(fromDateKey);
  return Math.floor(diff / MS_PER_DAY);
};

export const shiftDateKey = (dateKey: string, offsetDays: number): string => {
  const [year, month, day] = splitDateKey(dateKey);
  const shifted = new Date(year, month - 1, day + offsetDays);
  return dateKeyFromDate(shifted);
};

export const getLastNDates = (n: number, todayKey: string): string[] => {
  const result: string[] = [];
  for (let offset = n - 1; offset >= 0; offset -= 1) {
    result.push(shiftDateKey(todayKey, -offset));
  }
  return result;
};

export const isSameDateKey = (left: string | null, right: string): boolean => left === right;

export const formatDayLabel = (dateKey: string): string => {
  const [year, month, day] = splitDateKey(dateKey);
  const value = new Date(year, month - 1, day);
  return value.toLocaleDateString("fr-FR", { weekday: "short" }).replace(".", "");
};

export const formatDateLabel = (dateKey: string): string => {
  const [year, month, day] = splitDateKey(dateKey);
  const value = new Date(year, month - 1, day);
  return value.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" });
};
