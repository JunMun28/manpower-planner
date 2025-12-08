import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { NgSelectModule } from '@ng-select/ng-select';
import type { LeaveType, ScheduleEntry, User } from '../../../../core/models/planner.model';
import { PlannerStore } from '../../../../core/store/planner.store';

@Component({
  selector: 'app-cell-editor-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, NgSelectModule],
  templateUrl: './cell-editor-modal.html',
  styleUrl: './cell-editor-modal.scss',
})
export class CellEditorModal {
  bsModalRef = inject(BsModalRef);
  store = inject(PlannerStore);

  // Data passed from caller
  user!: User;
  date!: string;
  entry: ScheduleEntry | undefined;

  // Form State
  selectedType: LeaveType = 'PRESENT';
  duration: number | null = null;
  jobAssignment = '';
  comment = '';
  selectedColor = '#ec4899';

  jobs = ['Station A', 'Front Desk', 'Back Office', 'Patrol', 'Gate 1', 'Control Room', 'Roving'];

  colors = [
    '#ec4899',
    '#ef4444',
    '#f97316',
    '#facc15',
    '#22c55e',
    '#06b6d4',
    '#3b82f6',
    '#a855f7',
    '#64748b',
  ];

  leaveTypes = [
    { value: 'AL', label: 'Annual Leave' },
    { value: 'MC', label: 'Medical Leave' },
    { value: 'OT', label: 'Overtime' },
    { value: 'OFF', label: 'Off Day' },
    { value: 'UPH', label: 'Unpaid Leave - Hours' },
    { value: 'COMP', label: 'Compassionate Leave' },
    { value: 'B', label: 'Supervisor Block (Full)' },
    { value: 'BD', label: 'Supervisor Block (Day)' },
    { value: 'BN', label: 'Supervisor Block (Night)' },
    { value: 'X', label: 'Member Block (Full)' },
    { value: 'XD', label: 'Member Block (Day)' },
    { value: 'XN', label: 'Member Block (Night)' },
    { value: 'PRESENT', label: 'Present / Working' },
  ];

  ngOnInit() {
    if (this.entry) {
      this.selectedType = this.entry.type;
      this.duration = this.entry.value || null;
      this.jobAssignment = this.entry.jobAssignment || '';
      this.comment = this.entry.comment || '';
      this.selectedColor = this.entry.color || '#ec4899';
    }
  }

  selectColor(color: string) {
    this.selectedColor = color;
  }

  adjustTextareaHeight(event: Event) {
    const textarea = event.target as HTMLTextAreaElement;
    textarea.style.height = 'auto';
    textarea.style.height = textarea.scrollHeight + 'px';
  }

  save() {
    const newEntry: ScheduleEntry = {
      id: this.entry?.id || crypto.randomUUID(),
      userId: this.user.id,
      date: this.date,
      type: this.selectedType,
      value: this.duration || undefined,
      jobAssignment: this.jobAssignment,
      comment: this.comment,
      color: this.selectedColor,
    };

    this.store.updateEntry(newEntry);
    this.bsModalRef.hide();
  }

  delete() {
    if (this.entry?.id) {
      this.store.deleteEntry(this.entry.id);
    }
    this.bsModalRef.hide();
  }
}
