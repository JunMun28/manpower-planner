import { Injectable } from '@angular/core';
import { Shift, User, ScheduleEntry, LeaveType } from '../models/planner.model';

@Injectable({
  providedIn: 'root'
})
export class MockDataService {

  getShifts(): Shift[] {
    return [
      { code: 'AM', name: 'Morning Shift', color: '#ffed4a', workingHours: '08:00 - 16:00' },
      { code: 'PM', name: 'Afternoon Shift', color: '#e3342f', workingHours: '16:00 - 00:00' },
      { code: 'NIGHT', name: 'Night Shift', color: '#3490dc', workingHours: '00:00 - 08:00' }
    ];
  }

  getUsers(): User[] {
    return [
      { id: '1', name: 'Alex Smith', avatarUrl: 'https://i.pravatar.cc/150?u=1', shiftCode: 'AM', jobTitle: 'Senior Dev' },
      { id: '2', name: 'Jon Smith', avatarUrl: 'https://i.pravatar.cc/150?u=2', shiftCode: 'AM', jobTitle: 'Developer' },
      { id: '3', name: 'Sarah Jones', avatarUrl: 'https://i.pravatar.cc/150?u=3', shiftCode: 'PM', jobTitle: 'QA Lead' },
      { id: '4', name: 'Mike Ross', avatarUrl: 'https://i.pravatar.cc/150?u=4', shiftCode: 'PM', jobTitle: 'QA' },
      { id: '5', name: 'Rachel Zane', avatarUrl: 'https://i.pravatar.cc/150?u=5', shiftCode: 'NIGHT', jobTitle: 'Support' },
      { id: '6', name: 'Harvey Specter', avatarUrl: 'https://i.pravatar.cc/150?u=6', shiftCode: 'NIGHT', jobTitle: 'Manager' },
    ];
  }

  generateRandomEntries(users: User[], year: number, month: number): ScheduleEntry[] {
    const entries: ScheduleEntry[] = [];
    const types: LeaveType[] = ['AL', 'MC', 'OT', 'OFF', 'PRESENT'];
    
    // Generate for the whole month
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    users.forEach(user => {
      for (let day = 1; day <= daysInMonth; day++) {
        // Randomly assign status with some probability
        if (Math.random() > 0.7) { 
          const type = types[Math.floor(Math.random() * types.length)];
          const date = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          
          entries.push({
            id: crypto.randomUUID(),
            userId: user.id,
            date: date,
            type: type,
            comment: type === 'AL' ? 'Vacation' : undefined,
            jobAssignment: type === 'PRESENT' ? 'Station 1' : undefined
          });
        }
      }
    });
    return entries;
  }
}


