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
  employeeNumber?: string;
}

export type LeaveType = 'AL' | 'MC' | 'OT' | 'COMP' | 'PRESENT' | 'B' | 'X' | 'BD' | 'BN' | 'XD' | 'XN' | 'UPH' | 'OFF';

export type ScheduleCode = 'CD' | 'CN' | 'OD' | 'ON' | 'RD' | 'RN';

export interface ScheduleEntry {
  id: string;
  userId: string;
  date: string; // ISO Date string YYYY-MM-DD
  type: LeaveType;
  value?: number; // Duration or multiplier (e.g. 0.5 for half day, 1.5 for OT)
  shiftType?: 'DAY' | 'NIGHT'; // Added to distinguish between day and night shifts for coloring
  jobAssignment?: string;
  comment?: string;
  color?: string;
  status?: 'PLANNED' | 'SUBMITTED' | 'APPROVED'; // Workflow status
}

export interface PlannerState {
  users: User[];
  shifts: Shift[];
  entries: ScheduleEntry[];
  shiftGroupSchedules: Map<string, Map<string, ScheduleCode>>; // shiftCode -> dateStr -> ScheduleCode
  currentDate: string; // The selected date/month context or Start Date
  dateRange: { start: string; end: string } | null; // Optional custom range
  viewMode: 'month' | 'custom'; // For now we focus on Month view mostly
  loading: boolean;
}


