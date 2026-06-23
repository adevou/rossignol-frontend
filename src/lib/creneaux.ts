import { addDays, addHours, endOfDay, format, setHours, setMinutes, startOfDay } from "date-fns";
import { floatToTime } from "@/lib/utils";
import type { CreneauOccupe } from "@/types";

export const CRENEAUX_POLL_INTERVAL = 60_000;
export const CRENEAUX_POLL_FAST_INTERVAL = 15_000;

export function odooDayOfWeek(date: Date): number {
  return (date.getDay() + 6) % 7;
}

export function buildHourSlots(
  horaires: Record<number, { heure_ouverture: number; heure_fermeture: number }>,
  date: Date
): string[] {
  const plage = horaires[odooDayOfWeek(date)];
  if (!plage) return [];

  const slots: string[] = [];
  for (let h = Math.ceil(plage.heure_ouverture); h + 1 <= plage.heure_fermeture; h++) {
    if (h >= plage.heure_ouverture) {
      slots.push(floatToTime(h));
    }
  }
  return slots;
}

function timeStrToDate(date: Date, timeStr: string): Date {
  const [hours, minutes] = timeStr.split(":").map(Number);
  return setMinutes(setHours(date, hours), minutes);
}

function overlaps(aStart: Date, aEnd: Date, bStart: Date, bEnd: Date): boolean {
  return aStart < bEnd && aEnd > bStart;
}

export function getCreneauxForDate(
  occupes: CreneauOccupe[],
  date: Date
): { start: Date; end: Date }[] {
  const dayStart = startOfDay(date);
  const dayEnd = endOfDay(date);

  return occupes
    .map((c) => ({
      start: new Date(c.date_debut),
      end: new Date(c.date_fin),
    }))
    .filter((c) => c.start < dayEnd && c.end > dayStart);
}

export function isSlotFree(
  date: Date,
  heureDebut: string,
  dureeHeures: number,
  occupes: CreneauOccupe[],
  horaires?: Record<number, { heure_ouverture: number; heure_fermeture: number }>
): boolean {
  const start = timeStrToDate(date, heureDebut);
  const end = addHours(start, dureeHeures);

  if (horaires) {
    const plage = horaires[odooDayOfWeek(date)];
    if (!plage) return false;

    const startMinutes = start.getHours() * 60 + start.getMinutes();
    const endMinutes = end.getHours() * 60 + end.getMinutes();
    const openMinutes = plage.heure_ouverture * 60;
    const closeMinutes = plage.heure_fermeture * 60;

    if (startMinutes < openMinutes || endMinutes > closeMinutes) {
      return false;
    }
  }

  const dayOccupes = getCreneauxForDate(occupes, date);
  return !dayOccupes.some((o) => overlaps(start, end, o.start, o.end));
}

export function getDisabledHours(
  date: Date,
  occupes: CreneauOccupe[],
  horaires: Record<number, { heure_ouverture: number; heure_fermeture: number }>,
  allHours: string[],
  durees: string[]
): string[] {
  return allHours.filter(
    (hour) => !durees.some((d) => isSlotFree(date, hour, parseInt(d), occupes, horaires))
  );
}

export function getDisabledDurations(
  date: Date,
  heureDebut: string,
  durees: string[],
  occupes: CreneauOccupe[],
  horaires: Record<number, { heure_ouverture: number; heure_fermeture: number }>
): string[] {
  return durees.filter((d) => !isSlotFree(date, heureDebut, parseInt(d), occupes, horaires));
}

export function dateHasAvailableSlots(
  date: Date,
  occupes: CreneauOccupe[],
  horaires: Record<number, { heure_ouverture: number; heure_fermeture: number }>,
  durees: string[]
): boolean {
  const hours = buildHourSlots(horaires, date);
  if (hours.length === 0) return false;
  return hours.some((hour) =>
    durees.some((d) => isSlotFree(date, hour, parseInt(d), occupes, horaires))
  );
}

export function getUnavailableDates(
  startDate: Date,
  endDate: Date,
  occupes: CreneauOccupe[],
  horaires: Record<number, { heure_ouverture: number; heure_fermeture: number }>,
  durees: string[]
): Set<string> {
  const unavailable = new Set<string>();
  let current = startOfDay(startDate);
  const end = startOfDay(endDate);

  while (current <= end) {
    if (!dateHasAvailableSlots(current, occupes, horaires, durees)) {
      unavailable.add(format(current, "yyyy-MM-dd"));
    }
    current = addDays(current, 1);
  }

  return unavailable;
}