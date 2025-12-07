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
        employeeNumber: '1177291',
      },
      {
        id: '2',
        name: 'Jon Smith',
        avatarUrl: 'https://i.pravatar.cc/150?u=2',
        shiftCode: '1DAY',
        jobTitle: 'Developer',
        employeeNumber: '1177292',
      },
      {
        id: '3',
        name: 'Sarah Jones',
        avatarUrl: 'https://i.pravatar.cc/150?u=3',
        shiftCode: '8CRA',
        jobTitle: 'QA Lead',
        employeeNumber: '1177293',
      },
      {
        id: '4',
        name: 'Mike Ross',
        avatarUrl: 'https://i.pravatar.cc/150?u=4',
        shiftCode: '8CRB',
        jobTitle: 'QA',
        employeeNumber: '1177294',
      },
      {
        id: '5',
        name: 'Rachel Zane',
        avatarUrl: 'https://i.pravatar.cc/150?u=5',
        shiftCode: '8CRC',
        jobTitle: 'Support',
        employeeNumber: '1177295',
      },
      {
        id: '6',
        name: 'Harvey Specter',
        avatarUrl: 'https://i.pravatar.cc/150?u=6',
        shiftCode: '8CRD',
        jobTitle: 'Manager',
        employeeNumber: '1177296',
      },
      {
        id: '7',
        name: 'Louis Litt',
        avatarUrl: 'https://i.pravatar.cc/150?u=7',
        shiftCode: '1DAY',
        jobTitle: 'Partner',
        employeeNumber: '1177297',
      },
      {
        id: '8',
        name: 'Donna Paulsen',
        avatarUrl: 'https://i.pravatar.cc/150?u=8',
        shiftCode: '8CRA',
        jobTitle: 'COO',
        employeeNumber: '1177298',
      },
      {
        id: '9',
        name: 'Jessica Pearson',
        avatarUrl: 'https://i.pravatar.cc/150?u=9',
        shiftCode: '8CRB',
        jobTitle: 'Managing Partner',
        employeeNumber: '1177299',
      },
      {
        id: '10',
        name: 'Katrina Bennett',
        avatarUrl: 'https://i.pravatar.cc/150?u=10',
        shiftCode: '8CRC',
        jobTitle: 'Senior Associate',
        employeeNumber: '1177300',
      },
      {
        id: '11',
        name: 'Robert Zane',
        avatarUrl: 'https://i.pravatar.cc/150?u=11',
        shiftCode: '8CRD',
        jobTitle: 'Partner',
        employeeNumber: '1177301',
      },
      {
        id: '12',
        name: 'Sheila Sazs',
        avatarUrl: 'https://i.pravatar.cc/150?u=12',
        shiftCode: '1DAY',
        jobTitle: 'Head of Admissions',
        employeeNumber: '1177302',
      },
      {
        id: '13',
        name: 'Sean Cahill',
        avatarUrl: 'https://i.pravatar.cc/150?u=13',
        shiftCode: '1DAY',
        jobTitle: 'Prosecutor',
        employeeNumber: '1177303',
      },
      {
        id: '14',
        name: 'Harold Gunderson',
        avatarUrl: 'https://i.pravatar.cc/150?u=14',
        shiftCode: '8CRA',
        jobTitle: 'Associate',
        employeeNumber: '1177304',
      },
      {
        id: '15',
        name: 'Travis Tanner',
        avatarUrl: 'https://i.pravatar.cc/150?u=15',
        shiftCode: '8CRB',
        jobTitle: 'Partner',
        employeeNumber: '1177305',
      },
      {
        id: '16',
        name: 'Dana Scott',
        avatarUrl: 'https://i.pravatar.cc/150?u=15',
        shiftCode: '8CRC',
        jobTitle: 'Senior Partner',
        employeeNumber: '1177306',
      },
      {
        id: '17',
        name: 'Jeff Malone',
        avatarUrl: 'https://i.pravatar.cc/150?u=16',
        shiftCode: '8CRD',
        jobTitle: 'Senior Partner',
        employeeNumber: '1177307',
      },
      {
        id: '18',
        name: 'Gretchen Bodinski',
        avatarUrl: 'https://i.pravatar.cc/150?u=18',
        shiftCode: '8CRA',
        jobTitle: 'Legal Secretary',
        employeeNumber: '1177308',
      },
      {
        id: '19',
        name: 'Daniel Hardman',
        avatarUrl: 'https://i.pravatar.cc/150?u=19',
        shiftCode: '8CRB',
        jobTitle: 'Co-Founder',
        employeeNumber: '1177309',
      },
      {
        id: '20',
        name: 'Charles Forstman',
        avatarUrl: 'https://i.pravatar.cc/150?u=20',
        shiftCode: '8CRC',
        jobTitle: 'Investor',
        employeeNumber: '1177310',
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
            if (rand > 0.96) type = 'AL';
            else if (rand > 0.94) type = 'MC';
            else if (rand > 0.92) type = 'OT'; // OT on working day (extended hours)
            else if (rand > 0.90) type = 'B';
            else if (rand > 0.88) type = 'X';
            else if (rand > 0.87) type = 'BD';
            else if (rand > 0.86) type = 'BN';
            else if (rand > 0.85) type = 'XD';
            else if (rand > 0.84) type = 'XN';
          }

          let shiftType: 'DAY' | 'NIGHT' = isNight ? 'NIGHT' : 'DAY';
          // Half day logic
          let value = 1.0;
          if (type !== 'PRESENT' && Math.random() > 0.8) value = 0.5;

          // Workflow status logic
          const statuses: ('PLANNED' | 'SUBMITTED' | 'APPROVED')[] = ['PLANNED', 'SUBMITTED', 'APPROVED'];
          let status: 'PLANNED' | 'SUBMITTED' | 'APPROVED' | undefined = statuses[Math.floor(Math.random() * statuses.length)];

          // B and X do not have status
          if (['B', 'X', 'BD', 'BN', 'XD', 'XN'].includes(type)) {
            status = undefined;
          }

          entries.push({
            id: crypto.randomUUID(),
            userId: user.id,
            date: dateStr,
            type: type,
            value: value,
            shiftType: shiftType,
            status: status,
            comment:
              type === 'AL'
                ? 'Vacation'
                : ['B', 'BD', 'BN'].includes(type)
                ? 'Supervisor Block'
                : ['X', 'XD', 'XN'].includes(type)
                ? 'Not Available'
                : undefined,
            jobAssignment: type === 'PRESENT' ? 'Plant' : undefined,
          });
        }
      }
    });
    return entries;
  }
}
