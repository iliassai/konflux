import { create } from 'zustand';

export type WeeklyBusyBlock = {
  id: string;
  memberId: string;
  dayOfWeek: number;
  startMinute: number;
  endMinute: number;
};

type AvailabilityStore = {
  weeklyBusyBlocks: WeeklyBusyBlock[];
};

function at(hour: number, minute = 0) {
  return hour * 60 + minute;
}

function busy(memberId: string, dayOfWeek: number, startHour: number, endHour: number, startMinute = 0, endMinute = 0): WeeklyBusyBlock {
  return {
    id: `${memberId}-${dayOfWeek}-${startHour}-${startMinute}`,
    memberId,
    dayOfWeek,
    startMinute: at(startHour, startMinute),
    endMinute: at(endHour, endMinute),
  };
}

export const useAvailabilityStore = create<AvailabilityStore>(() => ({
  weeklyBusyBlocks: [
    busy('current-user', 1, 9, 17), busy('current-user', 2, 9, 17),
    busy('current-user', 3, 9, 17), busy('current-user', 4, 9, 17),
    busy('current-user', 5, 9, 16), busy('current-user', 6, 10, 13),

    busy('sam', 1, 9, 12), busy('sam', 2, 17, 20), busy('sam', 4, 15, 18),
    busy('sam', 5, 18, 21), busy('sam', 6, 13, 16),
    busy('omar', 2, 10, 13), busy('omar', 3, 17, 20), busy('omar', 4, 16, 19),
    busy('omar', 5, 19, 22), busy('omar', 6, 15, 18), busy('omar', 0, 11, 14),
    busy('hana', 1, 9, 11), busy('hana', 3, 14, 17), busy('hana', 4, 14, 17),
    busy('hana', 5, 17, 19), busy('hana', 6, 14, 17),
    busy('ilyas', 2, 9, 12), busy('ilyas', 3, 9, 11), busy('ilyas', 4, 15, 18),
    busy('ilyas', 5, 18, 22), busy('ilyas', 6, 12, 15),

    busy('yasmine', 1, 10, 14), busy('yasmine', 2, 15, 18), busy('yasmine', 4, 9, 12),
    busy('lina', 2, 9, 12), busy('lina', 4, 17, 20), busy('lina', 6, 10, 13),
    busy('mehdi', 3, 12, 16), busy('mehdi', 5, 16, 19), busy('mehdi', 0, 9, 12),
    busy('adam', 1, 15, 18), busy('adam', 4, 10, 13), busy('adam', 6, 14, 17),
    busy('nora', 2, 14, 17), busy('nora', 5, 9, 12), busy('nora', 0, 16, 19),

    busy('mona', 0, 11, 15), busy('mona', 3, 10, 13),
    busy('daoud', 2, 16, 19), busy('daoud', 6, 9, 12),
    busy('nada', 1, 14, 17), busy('nada', 4, 11, 14),
    busy('ali', 5, 17, 21), busy('ali', 6, 16, 19),
    busy('sara', 0, 12, 16), busy('sara', 3, 15, 18),

    busy('reem', 1, 18, 20), busy('reem', 4, 17, 19),
    busy('karim', 2, 18, 21), busy('karim', 6, 10, 13),
    busy('salma', 3, 17, 20), busy('salma', 5, 14, 17),
    busy('nabil', 2, 17, 20), busy('nabil', 6, 8, 12),
    busy('sara-b', 4, 17, 20), busy('sara-b', 0, 10, 13),
    busy('amina', 1, 17, 20), busy('amina', 5, 9, 12),
  ],
}));
