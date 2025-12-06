import { Injectable } from '@angular/core';
import { Shift, User, ScheduleEntry, LeaveType, ScheduleCode } from '../models/planner.model';

@Injectable({
  providedIn: 'root',
})
export class MockDataService {
  getShifts(): Shift[] {
    return [
      { code: '1DAY', name: 'Normal Day', color: '#ffed4a', workingHours: '08:00 - 17:00' },
      { code: '8CRA', name: 'Crew A', color: '#e3342f', workingHours: 'Rotating' },
      { code: '8CRB', name: 'Crew B', color: '#3490dc', workingHours: 'Rotating' },
      { code: '8CRC', name: 'Crew C', color: '#38c172', workingHours: 'Rotating' },
      { code: '8CRD', name: 'Crew D', color: '#f6993f', workingHours: 'Rotating' },
    ];
  }

  getUsers(): User[] {
    return [
      {
        id: '1',
        name: 'Alex Smith',
        avatarUrl: 'https://i.pravatar.cc/150?u=1',
        shiftCode: '1DAY',
        jobTitle: 'Senior Dev',
      },
      {
        id: '2',
        name: 'Jon Smith',
        avatarUrl: 'https://i.pravatar.cc/150?u=2',
        shiftCode: '1DAY',
        jobTitle: 'Developer',
      },
      {
        id: '3',
        name: 'Sarah Jones',
        avatarUrl: 'https://i.pravatar.cc/150?u=3',
        shiftCode: '8CRA',
        jobTitle: 'QA Lead',
      },
      {
        id: '4',
        name: 'Mike Ross',
        avatarUrl: 'https://i.pravatar.cc/150?u=4',
        shiftCode: '8CRB',
        jobTitle: 'QA',
      },
      {
        id: '5',
        name: 'Rachel Zane',
        avatarUrl: 'https://i.pravatar.cc/150?u=5',
        shiftCode: '8CRC',
        jobTitle: 'Support',
      },
      {
        id: '6',
        name: 'Harvey Specter',
        avatarUrl: 'https://i.pravatar.cc/150?u=6',
        shiftCode: '8CRD',
        jobTitle: 'Manager',
      },
    ];
  }

  generateGroupSchedules(
    shifts: Shift[],
    year: number,
    month: number
  ): Map<string, Map<string, ScheduleCode>> {
    const schedules = new Map<string, Map<string, ScheduleCode>>();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    shifts.forEach((shift) => {
      const shiftSchedule = new Map<string, ScheduleCode>();

      for (let day = 1; day <= daysInMonth; day++) {
        const currentDate = new Date(year, month, day);
        const dayOfWeek = currentDate.getDay(); // 0 = Sun, 6 = Sat
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(
          2,
          '0'
        )}`;

        // Default code
        let code: ScheduleCode = 'OD';

        if (shift.code === '1DAY') {
          if (dayOfWeek === 0) code = 'RD'; // Sunday Rest
          else if (dayOfWeek === 6) code = 'OD'; // Saturday Off
          else code = 'CD'; // Weekday Working Day
        } else {
          // Rotating Shifts Mock Logic
          const dayOfYear = Math.floor(
            (currentDate.getTime() - new Date(year, 0, 0).getTime()) / 86400000
          );
          const blockIndex = Math.floor(dayOfYear / 14);
          const isNightBlock = blockIndex % 2 === 1;

          // Deterministic pattern for group based on shift code char code
          const seed = shift.code.charCodeAt(3) + day; // Use last char of code (A, B, C, D)
          const isWorkDay = seed % 7 < 4;

          if (isWorkDay) {
            code = isNightBlock ? 'CN' : 'CD';
          } else {
            // Randomly assign Rest vs Off for non-work days
            code = seed % 2 === 0 ? 'RD' : 'OD'; // Simplified
            if (isNightBlock) {
              code = seed % 2 === 0 ? 'RN' : 'ON';
            }
          }
        }
        shiftSchedule.set(dateStr, code);
      }
      schedules.set(shift.code, shiftSchedule);
    });

    return schedules;
  }

  generateRandomEntries(
    users: User[],
    year: number,
    month: number,
    schedules: Map<string, Map<string, ScheduleCode>>
  ): ScheduleEntry[] {
    const entries: ScheduleEntry[] = [];
    const types: LeaveType[] = ['AL', 'MC', 'OT', 'PRESENT'];
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    users.forEach((user) => {
      const groupSchedule = schedules.get(user.shiftCode || '1DAY');

      for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(
          2,
          '0'
        )}`;

        const scheduleCode = groupSchedule?.get(dateStr);
        // Determine Shift Type from Schedule Code
        const isNight = scheduleCode === 'CN';
        const isWorking = scheduleCode === 'CD' || scheduleCode === 'CN';

        // Only generate entries if working or randomly leave/OT
        if (Math.random() > 0.7) {
          let type: LeaveType = 'PRESENT';
          if (!isWorking) {
            // If not working day, can only be OT
            if (Math.random() > 0.8) type = 'OT';
            else continue; // Skip if off day and no OT
          } else {
            // Working day: Present, or Leave
            const rand = Math.random();
            if (rand > 0.95) type = 'AL';
            else if (rand > 0.92) type = 'MC';
            else if (rand > 0.9) type = 'OT'; // OT on working day (extended hours)
          }

          let shiftType: 'DAY' | 'NIGHT' = isNight ? 'NIGHT' : 'DAY';
          // Half day logic
          let value = 1.0;
          if (type !== 'PRESENT' && Math.random() > 0.8) value = 0.5;

          entries.push({
            id: crypto.randomUUID(),
            userId: user.id,
            date: dateStr,
            type: type,
            value: value,
            shiftType: shiftType,
            comment: type === 'AL' ? 'Vacation' : undefined,
            jobAssignment: type === 'PRESENT' ? 'Plant' : undefined,
          });
        }
      }
    });
    return entries;
  }
}
