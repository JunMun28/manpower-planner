import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { BsModalService } from 'ngx-bootstrap/modal';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown';
import { PlannerStore } from '../../../../core/store/planner.store';
import { CellEditorModal } from '../cell-editor-modal/cell-editor-modal';
import { User, ScheduleEntry } from '../../../../core/models/planner.model';

interface DateColumn {
  date: Date;
  dateStr: string; // YYYY-MM-DD
  dayName: string; // Mon, Tue
  dayNumber: string; // 01, 02
  isWeekend: boolean;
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
  imports: [CommonModule, FormsModule, NgSelectModule, BsDatepickerModule, BsDropdownModule],
  templateUrl: './planner-grid.html',
  styleUrl: './planner-grid.scss',
})
export class PlannerGrid {
  store = inject(PlannerStore);
  modalService = inject(BsModalService);

  // Filter State
  selectedShifts = signal<string[]>([]);

  // Date Picker State
  dateRangeValue = signal<Date[]>([]);

  constructor() {
    // Initialize date picker with current store date range if any, or default month
    const range = this.store.dateRange();
    if (range) {
      this.dateRangeValue.set([new Date(range.start), new Date(range.end)]);
    } else {
      const currentDate = new Date(this.store.currentDate());
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth();
      // Default: 21st prev month to 20th current month
      this.dateRangeValue.set([new Date(year, month - 1, 21), new Date(year, month, 20)]);
    }
  }

  onDateRangeChange(dates: (Date | undefined)[] | undefined) {
    if (dates && dates.length === 2 && dates[0] && dates[1]) {
      const start = dates[0].toISOString().split('T')[0];
      const end = dates[1].toISOString().split('T')[0];
      this.store.setDateRange(start, end);
    }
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

  // Shift Options
  shiftOptions = computed(() => {
    const users = this.store.users();
    const shifts = new Set(users.map((u) => u.shiftCode || 'Unassigned'));
    return Array.from(shifts)
      .sort()
      .map((code) => ({ label: code, value: code }));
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

    while (iter <= end) {
      const d = new Date(iter);
      cols.push({
        date: d,
        dateStr: d.toISOString().split('T')[0],
        dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
        dayNumber: String(d.getDate()),
        isWeekend: d.getDay() === 0 || d.getDay() === 6,
        weekStr: `W${this.getWeek(d)}`,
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
    const filter = this.selectedShifts();

    users.forEach((user) => {
      const shift = user.shiftCode || 'Unassigned';

      // Filter logic: if filter is empty, show all. If not, check if shift is in the selected list.
      if (filter.length > 0 && !filter.includes(shift)) {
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
  getWeek(d: Date) {
    const onejan = new Date(d.getFullYear(), 0, 1);
    const millis = d.getTime() - onejan.getTime();
    return Math.ceil((millis / 86400000 + onejan.getDay() + 1) / 7);
  }

  getEntry(userId: string, dateStr: string): ScheduleEntry | undefined {
    return this.store.entriesMap().get(`${userId}_${dateStr}`);
  }

  getEntryClass(entry: ScheduleEntry | undefined): string {
    if (!entry) return '';
    switch (entry.type) {
      case 'AL':
        return 'bg-secondary-subtle text-secondary'; // Grey for AL
      case 'MC':
        return 'bg-pink text-pink-emphasis'; // Pink for MC
      case 'OT':
        if (entry.shiftType === 'NIGHT') {
          return 'bg-blue-dark text-white'; // Darker blue for Night OT
        }
        return 'bg-warning-dark text-dark'; // Darker yellow for Day OT
      case 'COMP':
        return 'bg-info-subtle text-info';
      case 'PRESENT':
        // PRESENT cells are now transparent/empty by default to show underlying status color
        return '';
      default:
        return 'bg-light text-dark';
    }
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
        return 'bg-warning-light text-warning-emphasis'; // Working Day
      case 'CN':
        return 'bg-blue-light text-blue-emphasis'; // Working Night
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
}
