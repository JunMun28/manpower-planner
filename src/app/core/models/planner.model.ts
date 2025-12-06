export interface Shift {
  code: string;
  name: string;
  color: string;
  workingHours: string;
}

export interface User {
  id: string;
  name: string;
  avatarUrl: string;
  shiftCode: string; // Links to Shift
  jobTitle?: string;
}

export type LeaveType = 'AL' | 'MC' | 'OT' | 'OFF' | 'COMP' | 'PRESENT';

export interface ScheduleEntry {
  id: string;
  userId: string;
  date: string; // ISO Date string YYYY-MM-DD
  type: LeaveType;
  value?: number; // Duration or multiplier (e.g. 0.5 for half day, 1.5 for OT)
  jobAssignment?: string;
  comment?: string;
}

export interface PlannerState {
  users: User[];
  shifts: Shift[];
  entries: ScheduleEntry[];
  currentDate: string; // The selected date/month context
  viewMode: 'month' | 'custom'; // For now we focus on Month view mostly
  loading: boolean;
}


