import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { PlannerStore } from '../../../../core/store/planner.store';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, FormsModule, BsDatepickerModule],
  templateUrl: './header.html',
  styleUrl: './header.scss'
})
export class HeaderComponent {
  store = inject(PlannerStore);
  
  bsValue: Date = new Date();

  constructor() {
    // Sync local date with store
    const storeDate = new Date(this.store.currentDate());
    this.bsValue = storeDate;
  }

  onDateChange(value: Date) {
    if (value) {
      const dateStr = value.toISOString().split('T')[0];
      this.store.setDate(dateStr);
    }
  }

  prevMonth() {
    const current = new Date(this.store.currentDate());
    current.setMonth(current.getMonth() - 1);
    this.bsValue = current;
    this.onDateChange(current);
  }

  nextMonth() {
    const current = new Date(this.store.currentDate());
    current.setMonth(current.getMonth() + 1);
    this.bsValue = current;
    this.onDateChange(current);
  }
}
