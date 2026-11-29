import type { CalendarEvent } from '@/lib/event-store';
import type { WeeklyBusyBlock } from '@/lib/availability-store';
import type { Plan, PlanSlot } from '@/lib/plan-store';
import { toCalendarDateKey } from '@/lib/calendar-dates';

export type AvailablePlanSlot = PlanSlot & {
  availableMemberIds: string[];
  totalMembers: number;
};

type FindAvailableSlotsInput = {
  groupId: string;
  memberIds: string[];
  fromDate: Date;
  toDate: Date;
  durationMinutes: number;
  weeklyBusyBlocks: WeeklyBusyBlock[];
  events: CalendarEvent[];
  plans: Plan[];
  now?: Date;
};

function overlaps(start: number, end: number, busyStart: number, busyEnd: number) {
  return start < busyEnd && end > busyStart;
}

function localDateWithMinutes(date: Date, minutes: number) {
  const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  result.setMinutes(minutes);
  return result;
}

function eventInterval(event: CalendarEvent) {
  const [year, month, day] = event.date.split('-').map(Number);
  const [hour, minute] = event.time.split(':').map(Number);
  const startsAt = new Date(year, month - 1, day, hour, minute);
  const endsAt = new Date(startsAt.getTime() + event.durationMinutes * 60_000);
  return { startsAt, endsAt };
}

export function findAvailablePlanSlots({
  groupId,
  memberIds,
  fromDate,
  toDate,
  durationMinutes,
  weeklyBusyBlocks,
  events,
  plans,
  now = new Date(),
}: FindAvailableSlotsInput): AvailablePlanSlot[] {
  const uniqueMemberIds = [...new Set(memberIds)];
  if (!uniqueMemberIds.length || durationMinutes <= 0 || fromDate > toDate) return [];

  const confirmedPlanIntervals = plans
    .filter((plan) => plan.groupId === groupId && plan.status === 'confirmed')
    .flatMap((plan) => plan.slots.filter((slot) => !plan.confirmedSlotId || slot.id === plan.confirmedSlotId));
  const candidates: AvailablePlanSlot[] = [];
  const firstDay = new Date(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate());
  const lastDay = new Date(toDate.getFullYear(), toDate.getMonth(), toDate.getDate());
  const currentDayKey = toCalendarDateKey(now);
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  for (const date = firstDay; date <= lastDay; date.setDate(date.getDate() + 1)) {
    const dayKey = toCalendarDateKey(date);
    if (date < todayStart) continue;
    const nowMinute = now.getHours() * 60 + now.getMinutes();
    const firstStartMinute = dayKey === currentDayKey
      ? Math.max(9 * 60, Math.ceil(nowMinute / 60) * 60)
      : 9 * 60;

    for (let startMinute = firstStartMinute; startMinute + durationMinutes <= 22 * 60; startMinute += 60) {
      const startsAt = localDateWithMinutes(date, startMinute);
      const endsAt = new Date(startsAt.getTime() + durationMinutes * 60_000);
      const availableMemberIds = uniqueMemberIds.filter((memberId) => {
        const hasWeeklyConflict = weeklyBusyBlocks.some((block) =>
          block.memberId === memberId &&
          block.dayOfWeek === date.getDay() &&
          overlaps(startMinute, startMinute + durationMinutes, block.startMinute, block.endMinute)
        );
        if (hasWeeklyConflict) return false;

        const hasEventConflict = events.some((event) => {
          if (event.date !== dayKey || (memberId !== 'current-user')) return false;
          const interval = eventInterval(event);
          return startsAt < interval.endsAt && endsAt > interval.startsAt;
        });
        if (hasEventConflict) return false;

        return !confirmedPlanIntervals.some((slot) => {
          const slotStart = new Date(slot.startsAt);
          const slotEnd = new Date(slot.endsAt);
          return startsAt < slotEnd && endsAt > slotStart;
        });
      });

      if (availableMemberIds.length > 0) {
        candidates.push({
          id: `slot-${startsAt.getTime()}`,
          startsAt: startsAt.toISOString(),
          endsAt: endsAt.toISOString(),
          availableMemberIds,
          totalMembers: uniqueMemberIds.length,
        });
      }
    }
  }

  candidates.sort((a, b) =>
    b.availableMemberIds.length - a.availableMemberIds.length ||
    a.startsAt.localeCompare(b.startsAt)
  );

  const dailyCounts = new Map<string, number>();
  const shortlist: AvailablePlanSlot[] = [];
  for (const candidate of candidates) {
    const dayKey = toCalendarDateKey(new Date(candidate.startsAt));
    const count = dailyCounts.get(dayKey) ?? 0;
    if (count >= 3) continue;
    shortlist.push(candidate);
    dailyCounts.set(dayKey, count + 1);
    if (shortlist.length === 10) break;
  }

  return shortlist;
}
