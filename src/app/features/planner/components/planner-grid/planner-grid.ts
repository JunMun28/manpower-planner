import { Component, computed, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { BsModalService } from 'ngx-bootstrap/modal';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { PlannerStore } from '../../../../core/store/planner.store';
import { CellEditorModal } from '../cell-editor-modal/cell-editor-modal';
import type { User, ScheduleEntry } from '../../../../core/models/planner.model';

interface DateColumn {
  date: Date;
  dateStr: string; // YYYY-MM-DD
  dayName: string; // Mon, Tue
  dayNumber: string; // 01, 02
  isWeekend: boolean;
  isToday: boolean; // Add isToday flag
  isWeekStart: boolean; // First day of the CW/WW
  weekStr: string; // W1, W2
  monthStr: string; // January 2024
}

interface MonthHeader {
  label: string;
  colspan: number;
}

interface WeekHeader {
  label: string;
  colspan: number;
}

@Component({
  selector: 'app-planner-grid',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    NgSelectModule,
    BsDatepickerModule,
    BsDropdownModule,
    TooltipModule,
  ],
  templateUrl: './planner-grid.html',
  styleUrl: './planner-grid.scss',
})
export class PlannerGrid {
  store = inject(PlannerStore);
  modalService = inject(BsModalService);

  // Filter State
  selectedShifts = signal<string[]>([]);
  selectedUserIds = signal<string[]>([]);
  weekType = signal<'CW' | 'WW'>('CW');

  // Date Picker State
  dateRangeValue = signal<Date[]>([]);

  isRangeDifferent = computed(() => {
    const range = this.store.dateRange();
    if (!range) return false;

    const currentDateStr = this.store.currentDate();
    const [y, m, d] = currentDateStr.split('-').map(Number);
    const currentDate = new Date(y, m - 1, d);
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const start = new Date(year, month - 1, 21);
    const end = new Date(year, month, 20);

    const getLocalISO = (d: Date) => {
      const offset = d.getTimezoneOffset() * 60000;
      return new Date(d.getTime() - offset).toISOString().split('T')[0];
    };

    const defaultStart = getLocalISO(start);
    const defaultEnd = getLocalISO(end);

    return range.start !== defaultStart || range.end !== defaultEnd;
  });

  constructor() {
    // Reactively update date picker value when store state changes
    effect(
      () => {
        const range = this.store.dateRange();
        const currentDateStr = this.store.currentDate();

        if (range) {
          // Parse strings explicitly to avoid timezone issues
          const [sy, sm, sd] = range.start.split('-').map(Number);
          const [ey, em, ed] = range.end.split('-').map(Number);
          this.dateRangeValue.set([new Date(sy, sm - 1, sd), new Date(ey, em - 1, ed)]);
        } else {
          // Parse current date explicitly
          const [y, m, d] = currentDateStr.split('-').map(Number);
          const currentDate = new Date(y, m - 1, d);
          const year = currentDate.getFullYear();
          const month = currentDate.getMonth();
          // Default: 21st prev month to 20th current month
          this.dateRangeValue.set([new Date(year, month - 1, 21), new Date(year, month, 20)]);
        }
      },
      { allowSignalWrites: true }
    );
  }

  onDateRangeChange(dates: (Date | undefined)[] | undefined) {
    if (dates && dates.length === 2 && dates[0] && dates[1]) {
      // Convert selected local dates to YYYY-MM-DD strings
      const getLocalISO = (d: Date) => {
        const offset = d.getTimezoneOffset() * 60000;
        return new Date(d.getTime() - offset).toISOString().split('T')[0];
      };

      const start = getLocalISO(dates[0]);
      const end = getLocalISO(dates[1]);

      // Only update if changed
      const currentRange = this.store.dateRange();
      if (!currentRange || currentRange.start !== start || currentRange.end !== end) {
        this.store.setDateRange(start, end);
      }
    }
  }

  resetDate() {
    this.store.setDate(this.store.currentDate());
  }

  toggleShift(shift: string, event: Event) {
    event.stopPropagation();
    event.preventDefault();
    const current = this.selectedShifts();
    if (current.includes(shift)) {
      this.selectedShifts.set(current.filter((s) => s !== shift));
    } else {
      this.selectedShifts.set([...current, shift]);
    }
  }

  clearShifts(event?: Event) {
    if (event) {
      event.stopPropagation();
      event.preventDefault();
    }
    this.selectedShifts.set([]);
  }

  setWeekType(type: 'CW' | 'WW') {
    this.weekType.set(type);
  }

  // Shift Options
  shiftOptions = computed(() => {
    const users = this.store.users();
    const shifts = new Set(users.map((u) => u.shiftCode || 'Unassigned'));
    return Array.from(shifts)
      .sort()
      .map((code) => ({ label: code, value: code }));
  });

  // User Options for Filter
  userOptions = computed(() => {
    return this.store.users().map((u) => ({
      id: u.id,
      name: u.name,
      shift: u.shiftCode || 'Unassigned',
      avatarUrl: u.avatarUrl,
    }));
  });

  // Date Range Configuration
  dateColumns = computed(() => {
    let start: Date, end: Date;

    const customRange = this.store.dateRange();
    if (customRange) {
      start = new Date(customRange.start);
      end = new Date(customRange.end);
    } else {
      // Fallback to default month logic
      const currentDate = new Date(this.store.currentDate());
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth();
      start = new Date(year, month - 1, 21);
      end = new Date(year, month, 20);
    }

    const cols: DateColumn[] = [];
    const iter = new Date(start);
    const type = this.weekType();
    const todayStr = new Date().toISOString().split('T')[0]; // Get today's date YYYY-MM-DD

    while (iter <= end) {
      const d = new Date(iter);
      const dateStr = d.toISOString().split('T')[0];
      const dayOfWeek = d.getDay(); // 0 (Sun) - 6 (Sat)

      // Determine if this is the start of a week based on type
      let isWeekStart = false;
      if (type === 'CW') {
        // CW starts on Sunday (0)
        isWeekStart = dayOfWeek === 0;
      } else {
        // WW starts on Friday (5)
        isWeekStart = dayOfWeek === 5;
      }

      cols.push({
        date: d,
        dateStr: dateStr,
        dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
        dayNumber: String(d.getDate()),
        isWeekend: d.getDay() === 0 || d.getDay() === 6,
        isToday: dateStr === todayStr, // Check if column date is today
        isWeekStart: isWeekStart,
        weekStr: `${type}${this.getWeek(d, type)}`,
        monthStr: d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      });
      iter.setDate(iter.getDate() + 1);
    }
    return cols;
  });

  // Group Headers Calculation
  monthHeaders = computed(() => {
    const cols = this.dateColumns();
    const headers: MonthHeader[] = [];
    let currentMonth = '';
    let count = 0;

    cols.forEach((col, index) => {
      if (col.monthStr !== currentMonth) {
        if (currentMonth) {
          headers.push({ label: currentMonth, colspan: count });
        }
        currentMonth = col.monthStr;
        count = 1;
      } else {
        count++;
      }

      // Push last one
      if (index === cols.length - 1) {
        headers.push({ label: currentMonth, colspan: count });
      }
    });

    return headers;
  });

  weekHeaders = computed(() => {
    const cols = this.dateColumns();
    const headers: WeekHeader[] = [];
    let currentWeek = '';
    let count = 0;

    cols.forEach((col, index) => {
      if (col.weekStr !== currentWeek) {
        if (currentWeek) {
          headers.push({ label: currentWeek, colspan: count });
        }
        currentWeek = col.weekStr;
        count = 1;
      } else {
        count++;
      }

      // Push last one
      if (index === cols.length - 1) {
        headers.push({ label: currentWeek, colspan: count });
      }
    });

    return headers;
  });

  // Group Users by Shift
  groupedUsers = computed(() => {
    const users = this.store.users();
    const groups = new Map<string, User[]>();
    const shiftFilter = this.selectedShifts();
    const userFilter = this.selectedUserIds();

    users.forEach((user) => {
      const shift = user.shiftCode || 'Unassigned';

      // Filter by shift
      if (shiftFilter.length > 0 && !shiftFilter.includes(shift)) {
        return;
      }

      // Filter by user
      if (userFilter.length > 0 && !userFilter.includes(user.id)) {
        return;
      }

      if (!groups.has(shift)) {
        groups.set(shift, []);
      }
      const group = groups.get(shift);
      if (group) {
        group.push(user);
      }
    });

    // Convert to array and sort
    return Array.from(groups.entries())
      .map(([shiftCode, users]) => ({ shiftCode, users }))
      .sort((a, b) => a.shiftCode.localeCompare(b.shiftCode));
  });

  // Helpers
  getWeek(d: Date, type: 'CW' | 'WW') {
    const targetDate = new Date(d);

    // Adjust to align week starts:
    // CW: Sunday to Saturday (Sunday start)
    // WW: Friday to Thursday (Friday start)

    if (type === 'WW') {
      // Shift +1: Friday becomes Saturday (which is our base "start" logic apparently)
      targetDate.setDate(targetDate.getDate() + 1);
    } else {
      // Shift -1: Sunday becomes Saturday
      targetDate.setDate(targetDate.getDate() - 1);
    }

    const onejan = new Date(targetDate.getFullYear(), 0, 1);
    const millis = targetDate.getTime() - onejan.getTime();
    return Math.ceil((millis / 86400000 + onejan.getDay() + 1) / 7);
  }

  getEntry(userId: string, dateStr: string): ScheduleEntry | undefined {
    return this.store.entriesMap().get(`${userId}_${dateStr}`);
  }

  getEntryClass(entry: ScheduleEntry | undefined): string {
    if (!entry) return '';

    let baseClass = '';
    switch (entry.type) {
      case 'AL':
        baseClass = 'grad-al'; // Green for AL
        break;
      case 'MC':
        baseClass = 'grad-mc'; // Pink for MC
        break;
      case 'OT':
        if (entry.shiftType === 'NIGHT') {
          baseClass = 'grad-ot-night'; // Darker blue for Night OT
        } else {
          baseClass = 'grad-ot-day'; // Darker yellow for Day OT
        }
        break;
      case 'COMP':
        baseClass = 'grad-comp';
        break;
      case 'OFF':
        baseClass = 'grad-off';
        break;
      case 'UPH':
        baseClass = 'grad-uph';
        break;
      case 'B':
      case 'X':
      case 'BD':
      case 'BN':
      case 'XD':
      case 'XN':
        baseClass = 'grad-block';
        break;
      case 'PRESENT':
        // PRESENT cells are now transparent/empty by default to show underlying status color
        return '';
      default:
        baseClass = 'bg-light text-dark';
    }

    // Append status-based class
    // Skip status for B and X related codes as they are not submitted to Workday
    if (['B', 'X', 'BD', 'BN', 'XD', 'XN'].includes(entry.type)) {
      return baseClass;
    }

    if (entry.status === 'SUBMITTED') {
      baseClass += ' status-submitted';
    } else if (entry.status === 'APPROVED') {
      baseClass += ' status-approved';
    } else {
      baseClass += ' status-planned';
    }

    return baseClass;
  }

  // Get background color for the cell based on the schedule
  // This will apply to the TD element
  getCellClass(user: User, dateStr: string): string {
    // Determine the user's shift schedule for this date
    // We can use the group schedule logic since it applies to the user's shift code
    return this.getGroupScheduleClass(user.shiftCode, dateStr);
  }

  onCellClick(user: User, dateStr: string, entry?: ScheduleEntry) {
    const initialState = {
      user,
      date: dateStr,
      entry: entry ? { ...entry } : undefined,
    };
    this.modalService.show(CellEditorModal, { initialState, class: 'modal-dialog-centered' });
  }

  getGroupSchedule(shiftCode: string, dateStr: string): string {
    const schedules = this.store.shiftGroupSchedules();
    const shiftSchedule = schedules.get(shiftCode);
    const code = shiftSchedule?.get(dateStr);

    if (!code) return '';

    // Logic:
    // CD/CN: No multiplier shown (Working days)
    // OD/ON: 1.5X (Off Day)
    // RD/RN: 2X (Rest Day) - No decimal

    let mult = '';
    if (code === 'OD' || code === 'ON') {
      mult = '1.5X';
    } else if (code === 'RD' || code === 'RN') {
      mult = '2X';
    }

    if (mult) {
      return `<div class="d-flex flex-column align-items-center h-100" style="line-height: 1.1;">
        <span class="mt-1">${code}</span>
        <span class="text-secondary small" style="font-size: 0.7em; display: block;">${mult}</span>
      </div>`;
    }

    return `<div class="d-flex flex-column align-items-center h-100" style="line-height: 1.1;">
      <span class="mt-1">${code}</span>
    </div>`;
  }

  getGroupScheduleClass(shiftCode: string, dateStr: string): string {
    const schedules = this.store.shiftGroupSchedules();
    const code = schedules.get(shiftCode)?.get(dateStr);

    switch (code) {
      case 'CD':
        return 'grad-work-day'; // Working Day
      case 'CN':
        return 'grad-work-night'; // Working Night
      case 'OD':
      case 'ON':
        return 'bg-light text-secondary'; // Off
      case 'RD':
      case 'RN':
        return 'bg-secondary-subtle text-dark'; // Rest (Darker Grey)
      default:
        return '';
    }
  }

  getEntryValueDisplay(entry: ScheduleEntry): string | null {
    if (entry.value === undefined || entry.value === null) return null;

    if (entry.type === 'OT' || entry.type === 'UPH') {
      // If it's a full day (value is 1) AND it's OT, hide the duration
      if (entry.type === 'OT' && entry.value === 1) {
        return null;
      }
      return `${entry.value}H`;
    }

    // For absences (AL, MC, COMP, B, X, OFF), show if < 1
    // Blocks (B, X, BD, BN, XD, XN) are always full day, so no need to show 0.5D
    if (['AL', 'MC', 'COMP', 'OFF'].includes(entry.type) && entry.value < 1 && entry.value > 0) {
      return `${entry.value}D`;
    }

    return null;
  }

  getStatusBadgeClass(status?: string): string {
    const s = status || 'PLANNED';
    switch (s) {
      case 'SUBMITTED':
        return 'bg-warning text-dark border-warning';
      case 'APPROVED':
        return 'bg-success text-white border-success';
      default: // PLANNED
        return 'bg-secondary text-white border-secondary';
    }
  }
}
