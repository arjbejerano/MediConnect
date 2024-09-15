import {
  addMinutes,
  format,
  isBefore,
  isSameDay,
  parse,
  startOfDay,
} from "date-fns";
import type { Appointment, Doctor, TimeSlot } from "./types";

const SLOT_MINUTES = 30;

/** Combine a date + "HH:mm" string into a Date in local time. */
function withTime(base: Date, hhmm: string): Date {
  return parse(hhmm, "HH:mm", startOfDay(base));
}

/**
 * Generate available 30-minute slots for a given doctor on a given date.
 *
 * Rules applied (in order):
 *  1. Doctor must work that weekday and the date is not marked Out of Office.
 *  2. Base window = [hours.start, hours.end).
 *  3. Remove any slot overlapping the doctor's lunch window.
 *  4. Remove slots already booked (non-cancelled).
 *  5. If the date is today, remove slots whose start is in the past.
 */
export function generateAvailableSlots(
  date: Date,
  doctor: Doctor,
  existingBookings: Appointment[],
  now: Date = new Date(),
): TimeSlot[] {
  const { hours } = doctor;
  const weekday = date.getDay();

  if (!hours.workingDays.includes(weekday)) return [];
  const dayKey = format(date, "yyyy-MM-dd");
  if (hours.outOfOffice.includes(dayKey)) return [];

  const dayStart = withTime(date, hours.start);
  const dayEnd = withTime(date, hours.end);
  const lunchStart = hours.lunchStart ? withTime(date, hours.lunchStart) : null;
  const lunchEnd = hours.lunchEnd ? withTime(date, hours.lunchEnd) : null;

  // Set of booked slot ISOs for this doctor on this day (excluding cancelled).
  const booked = new Set(
    existingBookings
      .filter(
        (a) =>
          a.doctorId === doctor.id &&
          a.status !== "Cancelled" &&
          isSameDay(new Date(a.startISO), date),
      )
      .map((a) => new Date(a.startISO).toISOString()),
  );

  const slots: TimeSlot[] = [];
  const isToday = isSameDay(date, now);

  for (
    let cursor = dayStart;
    isBefore(cursor, dayEnd);
    cursor = addMinutes(cursor, SLOT_MINUTES)
  ) {
    const slotEnd = addMinutes(cursor, SLOT_MINUTES);

    // Skip if overlapping lunch
    if (
      lunchStart &&
      lunchEnd &&
      isBefore(cursor, lunchEnd) &&
      isBefore(lunchStart, slotEnd)
    ) {
      continue;
    }
    // Skip if in the past for today
    if (isToday && isBefore(cursor, now)) continue;
    // Skip if already booked
    if (booked.has(cursor.toISOString())) continue;

    slots.push({
      startISO: cursor.toISOString(),
      label: format(cursor, "h:mm a"),
    });
  }

  return slots;
}
