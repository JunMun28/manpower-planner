import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { BsModalService } from 'ngx-bootstrap/modal';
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
  imports: [CommonModule, FormsModule, NgSelectModule],
  templateUrl: './planner-grid.html',
  styleUrl: './planner-grid.scss',
})
export class PlannerGrid {
  store = inject(PlannerStore);
  modalService = inject(BsModalService);

  // Filter State
  selectedShifts = signal<string[]>([]); // Changed to array

  // Shift Options
  shiftOptions = computed(() => {
    const users = this.store.users();
    const shifts = new Set(users.map((u) => u.shiftCode || 'Unassigned'));
    return Array.from(shifts)
      .sort()
      .map((code) => ({ label: code, value: code }));
  });

  // Date Range Configuration
  // Custom Date Range: 21st of Previous Month to 20th of Current Month
  dateColumns = computed(() => {
    const currentDate = new Date(this.store.currentDate());
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const start = new Date(year, month - 1, 21);
    const end = new Date(year, month, 20);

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
        return 'bg-danger-subtle text-danger';
      case 'MC':
        return 'bg-warning-subtle text-warning-emphasis';
      case 'OT':
        return 'bg-success-subtle text-success';
      case 'OFF':
        return 'bg-secondary-subtle text-secondary';
      case 'COMP':
        return 'bg-info-subtle text-info';
      case 'PRESENT':
        return 'present-icon'; // Handled via icon in template
      default:
        return 'bg-light text-dark';
    }
  }

  onCellClick(user: User, dateStr: string, entry?: ScheduleEntry) {
    const initialState = {
      user,
      date: dateStr,
      entry: entry ? { ...entry } : undefined,
    };
    this.modalService.show(CellEditorModal, { initialState, class: 'modal-dialog-centered' });
  }

  getOtMultiplier(isWeekend: boolean): string {
    return isWeekend ? '2.0x' : '1.5x';
  }
}
